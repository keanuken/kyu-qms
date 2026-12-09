const config = require('../config')

const dateFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: config.timezone,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
})

const timeFormatter = new Intl.DateTimeFormat('en-GB', {
  timeZone: config.timezone,
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})

// Nomor antrian reset per hari lokal (bukan UTC), jadi tanggal selalu dihitung di zona waktu usaha.
function today(now = new Date()) {
  return dateFormatter.format(now)
}

function currentTime(now = new Date()) {
  return timeFormatter.format(now)
}

module.exports = { today, currentTime }
