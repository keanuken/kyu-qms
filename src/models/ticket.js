const crypto = require('node:crypto')
const { DataTypes, Model, Op } = require('sequelize')
const { sequelize, writeTransaction } = require('../config/database')
const { AppError } = require('../errors')
const clock = require('../services/clock')
const Service = require('./service')
const ServicePoint = require('./servicePoint')
const QueueSequence = require('./queueSequence')
const QueueReset = require('./queueReset')
const TicketEvent = require('./ticketEvent')

const TICKET_STATUSES = ['waiting', 'called', 'serving', 'done', 'skipped', 'transferred']
const TICKET_SOURCES = ['staff', 'card', 'qr', 'kiosk', 'api']
const MAX_RECALL = 3

class Ticket extends Model {
  static findDetailed(id) {
    return Ticket.findByPk(id, { include: ['service', 'servicePoint'] })
  }

  static async take({ serviceId, source, customerName, customerPhone, attributes, number }) {
    const ticketId = await writeTransaction(async (transaction) => {
      const service = await Service.findByPk(serviceId, { transaction })
      if (!service || !service.isActive) {
        throw new AppError(404, 'Layanan tidak ditemukan', 'SERVICE_NOT_FOUND')
      }
      if (!service.isOpenNow()) {
        throw new AppError(409, 'Layanan sedang tutup', 'SERVICE_CLOSED')
      }

      const queueDate = clock.today()
      if (service.dailyQuota) {
        const taken = await Ticket.count({
          where: { serviceId, queueDate, transferredFromId: null },
          transaction,
        })
        if (taken >= service.dailyQuota) {
          throw new AppError(409, 'Kuota layanan hari ini sudah habis', 'QUOTA_EXCEEDED')
        }
      }

      const ticketNumber = source === 'card' ? number : await QueueSequence.next(serviceId, queueDate, transaction)
      // Setelah reset, kode mulai lagi dari 001 walau nomor internal tetap naik (lihat QueueReset).
      const reset = source === 'card' ? null : await QueueReset.latest(serviceId, queueDate, transaction)
      const shownNumber = ticketNumber - (reset?.afterNumber ?? 0)
      const ticket = await Ticket.create(
        {
          serviceId,
          queueDate,
          number: ticketNumber,
          code: `${service.prefix}-${String(shownNumber).padStart(3, '0')}`,
          source,
          customerName,
          customerPhone,
          attributes: service.parseAttributes(attributes),
        },
        { transaction },
      )
      await TicketEvent.create({ ticketId: ticket.id, type: 'ticket.created' }, { transaction })
      return ticket.id
    })

    return Ticket.findDetailed(ticketId)
  }

  // Loket harus aktif, punya layanan, dan sedang kosong sebelum boleh memanggil. Mengembalikan id layanannya.
  static async freeServicePoint(servicePointId, transaction) {
    const servicePoint = await ServicePoint.findByPk(servicePointId, { include: ['services'], transaction })
    if (!servicePoint || !servicePoint.isActive) {
      throw new AppError(404, 'Titik layanan tidak ditemukan', 'SERVICE_POINT_NOT_FOUND')
    }

    const serviceIds = servicePoint.services.map((service) => service.id)
    if (serviceIds.length === 0) {
      throw new AppError(422, 'Titik layanan belum dihubungkan ke layanan apa pun', 'NO_SERVICE_ASSIGNED')
    }

    const ongoing = await Ticket.findOne({
      where: { servicePointId, status: ['called', 'serving'] },
      transaction,
    })
    if (ongoing) {
      throw new AppError(409, `Selesaikan tiket ${ongoing.code} terlebih dahulu`, 'TICKET_IN_PROGRESS')
    }
    return serviceIds
  }

  static async callNext({ servicePointId, userId }) {
    const ticketId = await writeTransaction(async (transaction) => {
      const serviceIds = await Ticket.freeServicePoint(servicePointId, transaction)

      const candidates = await Ticket.findAll({
        where: { serviceId: serviceIds, queueDate: clock.today(), status: 'waiting' },
        order: [['id', 'ASC']],
        limit: 5,
        transaction,
      })

      // UPDATE bersyarat sebagai pengaman: kalau tiket sudah diambil loket lain, lanjut ke kandidat berikutnya.
      for (const candidate of candidates) {
        const [affected] = await Ticket.update(
          { status: 'called', servicePointId, servedBy: userId, calledAt: new Date() },
          { where: { id: candidate.id, status: 'waiting' }, transaction },
        )
        if (affected === 1) {
          await TicketEvent.create(
            { ticketId: candidate.id, type: 'ticket.called', servicePointId, userId },
            { transaction },
          )
          return candidate.id
        }
      }
      return null
    })

    return ticketId ? Ticket.findDetailed(ticketId) : null
  }

  // Mulai antrian baru untuk satu layanan, misalnya saat ganti shift. Nomor yang masih menunggu
  // ditutup sebagai dilewati, dan nomor berikutnya kembali dari 001. Ditolak selama masih ada
  // nomor layanan ini di loket, supaya tidak ada dua kode sama yang aktif bersamaan.
  static async resetQueue({ serviceId, userId }) {
    const { service, reset, closedIds } = await writeTransaction(async (transaction) => {
      const service = await Service.findByPk(serviceId, { transaction })
      if (!service) throw new AppError(404, 'Layanan tidak ditemukan', 'SERVICE_NOT_FOUND')

      const queueDate = clock.today()
      const ongoing = await Ticket.findOne({
        where: { serviceId, queueDate, status: ['called', 'serving'] },
        include: ['servicePoint'],
        transaction,
      })
      if (ongoing) {
        const where = ongoing.servicePoint ? ` di ${ongoing.servicePoint.name}` : ''
        throw new AppError(409, `Selesaikan atau lewati ${ongoing.code}${where} dulu`, 'QUEUE_BUSY')
      }

      const waiting = await Ticket.findAll({ where: { serviceId, queueDate, status: 'waiting' }, transaction })
      const finishedAt = new Date()
      for (const ticket of waiting) {
        await Ticket.update({ status: 'skipped', finishedAt }, { where: { id: ticket.id, status: 'waiting' }, transaction })
        await TicketEvent.create({ ticketId: ticket.id, type: 'ticket.skipped', userId }, { transaction })
      }

      const sequence = await QueueSequence.findOne({ where: { serviceId, queueDate }, transaction })
      const reset = await QueueReset.create(
        {
          serviceId,
          queueDate,
          afterNumber: sequence?.lastNumber ?? 0,
          afterTicketId: (await Ticket.max('id', { transaction })) ?? 0,
          userId,
        },
        { transaction },
      )
      return { service, reset, closedIds: waiting.map((ticket) => ticket.id) }
    })

    const closed = await Ticket.findAll({ where: { id: closedIds }, include: ['service', 'servicePoint'] })
    return { service, reset, closed }
  }

  static async board() {
    const queueDate = clock.today()
    const [servicePoints, services, activeTickets, waitingCounts, recentCalls, recentDone, boundaries] = await Promise.all([
      ServicePoint.findAll({ where: { isActive: true }, order: [['id', 'ASC']] }),
      Service.findAll({ where: { isActive: true }, order: [['prefix', 'ASC']] }),
      Ticket.findAll({ where: { queueDate, status: ['called', 'serving'] }, include: ['service'] }),
      Ticket.count({ where: { queueDate, status: 'waiting' }, group: ['serviceId'] }),
      Ticket.findAll({
        where: { queueDate, calledAt: { [Op.ne]: null } },
        include: ['servicePoint'],
        order: [['calledAt', 'DESC']],
        limit: 40,
      }),
      // Cukup banyak untuk mengisi sisa kolom TV; yang tidak muat disembunyikan layar.
      Ticket.findAll({
        where: { queueDate, status: 'done' },
        order: [['finishedAt', 'DESC']],
        limit: 60,
      }),
      QueueReset.boundaries(queueDate),
    ])
    // Kode bisa berulang setelah reset, jadi riwayat dari antrian sebelumnya tidak ikut ditampilkan.
    const current = (ticket) => QueueReset.inCurrentQueue(ticket, boundaries)

    const waitingByService = new Map(waitingCounts.map((row) => [row.serviceId, row.count]))

    return {
      date: queueDate,
      servicePoints: servicePoints.map((point) => {
        const ticket = activeTickets.find((item) => item.servicePointId === point.id)
        return {
          id: point.id,
          name: point.name,
          type: point.type,
          ticket: ticket ? { code: ticket.code, status: ticket.status, serviceName: ticket.service.name } : null,
        }
      }),
      services: services.map((service) => ({
        id: service.id,
        prefix: service.prefix,
        name: service.name,
        waiting: waitingByService.get(service.id) ?? 0,
      })),
      recentCalls: recentCalls.filter(current).slice(0, 6).map((ticket) => ({
        code: ticket.code,
        servicePoint: ticket.servicePoint?.name ?? null,
        calledAt: ticket.calledAt,
      })),
      recentDone: recentDone
        .filter(current)
        .slice(0, 30)
        .map((ticket) => ({ code: ticket.code, finishedAt: ticket.finishedAt })),
    }
  }

  async position() {
    if (this.status !== 'waiting') return 0
    const ahead = await Ticket.count({
      where: { serviceId: this.serviceId, queueDate: this.queueDate, status: 'waiting', id: { [Op.lt]: this.id } },
    })
    return ahead + 1
  }

  async changeStatus({ from, to, eventType, userId, changes = {}, guard = {} }) {
    if (!from.includes(this.status)) {
      throw new AppError(409, `Tiket berstatus "${this.status}" tidak bisa diubah ke "${to}"`, 'INVALID_STATUS')
    }

    await writeTransaction(async (transaction) => {
      const [affected] = await Ticket.update(
        { status: to, ...changes },
        { where: { id: this.id, status: this.status, ...guard }, transaction },
      )
      if (affected === 0) {
        throw new AppError(409, 'Tiket sudah diubah petugas lain, muat ulang data', 'TICKET_CHANGED')
      }
      await TicketEvent.create(
        { ticketId: this.id, type: eventType, servicePointId: this.servicePointId, userId },
        { transaction },
      )
    })

    return Ticket.findDetailed(this.id)
  }

  // repeated = true kalau permintaan ini kalah cepat dari panggil ulang lain yang datang bersamaan
  // (dua tab, dua petugas). Hasilnya dianggap sama, jadi tidak dihitung dan tidak diumumkan dua kali.
  async recall(userId) {
    if (this.recallCount >= MAX_RECALL) {
      throw new AppError(409, `Tiket sudah dipanggil ulang ${MAX_RECALL}x, silakan lewati`, 'RECALL_LIMIT')
    }
    try {
      const ticket = await this.changeStatus({
        from: ['called'],
        to: 'called',
        eventType: 'ticket.recalled',
        userId,
        changes: { recallCount: this.recallCount + 1, calledAt: new Date() },
        guard: { recallCount: this.recallCount },
      })
      return { ticket, repeated: false }
    } catch (error) {
      if (error.code !== 'TICKET_CHANGED') throw error
      const current = await Ticket.findDetailed(this.id)
      if (current?.status !== 'called' || current.recallCount <= this.recallCount) throw error
      return { ticket: current, repeated: true }
    }
  }

  // Petugas memilih nomor sendiri: mendahulukan nomor tertentu, atau memanggil lagi nomor yang tadi
  // dilewati karena pelanggan belum datang (ke toilet, tidak menyahut).
  async callAt({ servicePointId, userId }) {
    if (!['waiting', 'skipped'].includes(this.status)) {
      throw new AppError(409, `Tiket berstatus "${this.status}" tidak bisa dipanggil`, 'INVALID_STATUS')
    }
    if (this.queueDate !== clock.today()) {
      throw new AppError(409, 'Tiket ini bukan antrian hari ini', 'TICKET_EXPIRED')
    }
    if (!QueueReset.inCurrentQueue(this, await QueueReset.boundaries(this.queueDate))) {
      throw new AppError(409, 'Tiket ini dari antrian sebelum direset', 'TICKET_EXPIRED')
    }

    await writeTransaction(async (transaction) => {
      const serviceIds = await Ticket.freeServicePoint(servicePointId, transaction)
      if (!serviceIds.includes(this.serviceId)) {
        throw new AppError(422, 'Loket ini tidak melayani layanan tiket tersebut', 'SERVICE_NOT_SERVED')
      }

      const [affected] = await Ticket.update(
        { status: 'called', servicePointId, servedBy: userId, calledAt: new Date(), recallCount: 0, finishedAt: null },
        { where: { id: this.id, status: this.status }, transaction },
      )
      if (affected === 0) {
        throw new AppError(409, 'Tiket sudah dipanggil petugas lain, muat ulang data', 'TICKET_CHANGED')
      }
      await TicketEvent.create({ ticketId: this.id, type: 'ticket.called', servicePointId, userId }, { transaction })
    })

    return Ticket.findDetailed(this.id)
  }

  serve(userId) {
    return this.changeStatus({
      from: ['called'],
      to: 'serving',
      eventType: 'ticket.serving',
      userId,
      changes: { servingAt: new Date() },
    })
  }

  finish(userId) {
    return this.changeStatus({
      from: ['serving'],
      to: 'done',
      eventType: 'ticket.done',
      userId,
      changes: { finishedAt: new Date() },
    })
  }

  skip(userId) {
    return this.changeStatus({
      from: ['called'],
      to: 'skipped',
      eventType: 'ticket.skipped',
      userId,
      changes: { finishedAt: new Date() },
    })
  }

  // Tiket lama ditutup, lalu dibuat tiket baru di layanan tujuan dengan kode yang sama
  // supaya pelanggan tidak bingung karena nomornya berganti.
  async transfer({ serviceId, userId }) {
    if (!['called', 'serving'].includes(this.status)) {
      throw new AppError(409, `Tiket berstatus "${this.status}" tidak bisa ditransfer`, 'INVALID_STATUS')
    }
    if (serviceId === this.serviceId) {
      throw new AppError(422, 'Layanan tujuan sama dengan layanan sekarang', 'SAME_SERVICE')
    }

    const newTicketId = await writeTransaction(async (transaction) => {
      const target = await Service.findByPk(serviceId, { transaction })
      if (!target || !target.isActive) {
        throw new AppError(404, 'Layanan tujuan tidak ditemukan', 'SERVICE_NOT_FOUND')
      }

      const [affected] = await Ticket.update(
        { status: 'transferred', finishedAt: new Date() },
        { where: { id: this.id, status: this.status }, transaction },
      )
      if (affected === 0) {
        throw new AppError(409, 'Tiket sudah diubah petugas lain, muat ulang data', 'TICKET_CHANGED')
      }
      await TicketEvent.create(
        { ticketId: this.id, type: 'ticket.transferred', servicePointId: this.servicePointId, userId },
        { transaction },
      )

      const next = await Ticket.create(
        {
          serviceId,
          queueDate: this.queueDate,
          number: null,
          code: this.code,
          source: this.source,
          customerName: this.customerName,
          customerPhone: this.customerPhone,
          attributes: this.attributes,
          transferredFromId: this.id,
        },
        { transaction },
      )
      await TicketEvent.create({ ticketId: next.id, type: 'ticket.created', userId }, { transaction })
      return next.id
    })

    const [from, to] = await Promise.all([Ticket.findDetailed(this.id), Ticket.findDetailed(newTicketId)])
    return { from, to }
  }
}

Ticket.init(
  {
    publicId: {
      type: DataTypes.UUID,
      allowNull: false,
      unique: true,
      defaultValue: () => crypto.randomUUID(),
    },
    serviceId: { type: DataTypes.INTEGER, allowNull: false },
    queueDate: { type: DataTypes.DATEONLY, allowNull: false },
    // Null untuk tiket hasil transfer: kodenya ikut tiket asal, jadi tidak memakai nomor baru.
    number: { type: DataTypes.INTEGER },
    code: { type: DataTypes.STRING, allowNull: false },
    status: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'waiting',
      validate: { isIn: [TICKET_STATUSES] },
    },
    source: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'staff',
      validate: { isIn: [TICKET_SOURCES] },
    },
    customerName: { type: DataTypes.STRING },
    customerPhone: { type: DataTypes.STRING },
    attributes: { type: DataTypes.JSON, allowNull: false, defaultValue: {} },
    servicePointId: { type: DataTypes.INTEGER },
    servedBy: { type: DataTypes.INTEGER },
    transferredFromId: { type: DataTypes.INTEGER },
    recallCount: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    calledAt: { type: DataTypes.DATE },
    servingAt: { type: DataTypes.DATE },
    finishedAt: { type: DataTypes.DATE },
  },
  {
    sequelize,
    tableName: 'tickets',
    underscored: true,
    indexes: [
      { unique: true, fields: ['service_id', 'queue_date', 'number'] },
      { fields: ['queue_date', 'status'] },
    ],
  },
)

module.exports = Ticket
module.exports.TICKET_STATUSES = TICKET_STATUSES
module.exports.TICKET_SOURCES = TICKET_SOURCES
