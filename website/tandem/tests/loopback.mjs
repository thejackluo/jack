import { createSocket } from 'node:dgram'
// Local STUN binding fixture. The test does not need internet access.
export async function loopback() {
  const socket = createSocket('udp4')
  socket.on('message', (msg, src) => {
    if (
      src.address !== '127.0.0.1' ||
      msg.length < 20 ||
      msg.readUInt16BE() !== 1 ||
      msg.readUInt32BE(4) !== 0x2112a442
    )
      return
    const answer = Buffer.alloc(32)
    msg.copy(answer, 4, 4, 20)
    answer.writeUInt16BE(0x101, 0)
    answer.writeUInt16BE(12, 2)
    answer.writeUInt16BE(0x20, 20)
    answer.writeUInt16BE(8, 22)
    answer[25] = 1
    answer.writeUInt16BE(src.port ^ 0x2112, 26)
    answer.writeUInt32BE(0x7f000001 ^ 0x2112a442, 28)
    socket.send(answer, src.port, src.address)
  })
  await new Promise((resolve) => socket.bind(0, '127.0.0.1', resolve))
  return socket
}
