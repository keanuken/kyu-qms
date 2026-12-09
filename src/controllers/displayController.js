const { Ticket, Setting } = require('../models')

async function show(_req, res) {
  const [board, settings] = await Promise.all([Ticket.board(), Setting.getAll()])
  res.json({ data: { ...board, businessName: settings.businessName, ttsTemplate: settings.ttsTemplate } })
}

module.exports = { show }
