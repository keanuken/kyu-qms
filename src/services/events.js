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
  webhook.dispatch(eventType, { ticket: ticket.toJSON() }).catch((error) => {
    console.error(`Gagal mengirim webhook ${eventType}:`, error.message)
  })
}

module.exports = { publish }
