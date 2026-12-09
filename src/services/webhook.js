const crypto = require('node:crypto')
const { Webhook } = require('../models')

const RETRY_DELAYS_MS = [0, 2000, 10000]
const TIMEOUT_MS = 5000

function sign(secret, body) {
  return crypto.createHmac('sha256', secret).update(body).digest('hex')
}

async function sendOnce(webhook, eventType, body, deliveryId) {
  const response = await fetch(webhook.url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'User-Agent': 'Kyu-Webhook/1',
      'X-Kyu-Event': eventType,
      'X-Kyu-Delivery': deliveryId,
      'X-Kyu-Signature': `sha256=${sign(webhook.secret, body)}`,
    },
    body,
    signal: AbortSignal.timeout(TIMEOUT_MS),
  })
  return response.status
}

// Kirim dengan retry. Respons 2xx dianggap berhasil, selain itu dicoba lagi.
async function deliver(webhook, eventType, data) {
  const deliveryId = crypto.randomUUID()
  const body = JSON.stringify({ id: deliveryId, event: eventType, createdAt: new Date().toISOString(), data })
  let lastStatusCode = null
  let lastError = null

  for (const delay of RETRY_DELAYS_MS) {
    if (delay > 0) await new Promise((resolve) => setTimeout(resolve, delay))
    try {
      lastStatusCode = await sendOnce(webhook, eventType, body, deliveryId)
      lastError = null
      if (lastStatusCode >= 200 && lastStatusCode < 300) break
    } catch (error) {
      lastError = error.message
    }
  }

  await webhook.update({ lastStatusCode, lastError, lastDeliveredAt: new Date() })
  return { deliveryId, statusCode: lastStatusCode, error: lastError }
}

async function dispatch(eventType, data) {
  const webhooks = await Webhook.findAll({ where: { isActive: true } })
  const targets = webhooks.filter((webhook) => webhook.listensTo(eventType))
  await Promise.allSettled(targets.map((webhook) => deliver(webhook, eventType, data)))
}

module.exports = { deliver, dispatch, sign }
