const { Server } = require('socket.io')

let io = null

function attach(httpServer) {
  io = new Server(httpServer, { cors: { origin: '*' } })
  return io
}

function emit(eventType, payload) {
  if (io) io.emit(eventType, payload)
}

module.exports = { attach, emit }
