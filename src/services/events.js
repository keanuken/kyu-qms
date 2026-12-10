const realtime = require('./realtime')
const webhook = require('./webhook')

// Socket.IO bisa didengar siapa saja (layar TV, HP pelanggan), jadi data pribadi
// seperti nama dan nomor HP tidak ikut dikirim ke sana.
function publicView(ticket) {
  return {
    id: ticket.id,
    publicId: ticket.publicId,
    code: ticket.code,
    status: ticket.status,
    serviceId: ticket.serviceId,
    serviceName: ticket.service?.name ?? null,
    servicePointId: ticket.servicePointId,
    servicePointName: ticket.servicePoint?.name ?? null,
    recallCount: ticket.recallCount,
  }
}

// Satu pintu untuk menyebarkan perubahan tiket ke layar (Socket.IO) dan sistem lain (webhook).
// Webhook tidak ditunggu supaya response API tetap cepat.
function publish(eventType, ticket) {
  realtime.emit(eventType, { ticket: publicView(ticket) })
  sendWebhook(eventType, { ticket: ticket.toJSON() })
}

// Reset antrean tidak membawa data pribadi, jadi layar dan webhook menerima payload yang sama.
function publishQueueReset({ service, reset, closed }) {
  const data = {
    service: { id: service.id, prefix: service.prefix, name: service.name },
    queueDate: reset.queueDate,
    afterNumber: reset.afterNumber,
    nextCode: `${service.prefix}-001`,
    closedTickets: closed.map((ticket) => ({ id: ticket.id, publicId: ticket.publicId, code: ticket.code })),
    userId: reset.userId,
    resetAt: reset.createdAt,
  }
  realtime.emit('queue.reset', data)
  sendWebhook('queue.reset', data)
}

function sendWebhook(eventType, data) {
  webhook.dispatch(eventType, data).catch((error) => {
    console.error(`Gagal mengirim webhook ${eventType}:`, error.message)
  })
}

module.exports = { publish, publishQueueReset }
