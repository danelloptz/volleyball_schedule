// server/src/socket/index.js
import { Server } from 'socket.io';
import { setIO } from '../services/realtimeService.js';

export function initSocket(server, clientUrl) {
  const io = new Server(server, {
    cors: {
      origin: clientUrl || '*',
      methods: ['GET', 'POST'],
      credentials: true,
    },
  });

  setIO(io);

  io.on('connection', (socket) => {
    console.log(`🔌 Новое подключение Socket.IO: ${socket.id}`);

    socket.on('disconnect', () => {
      console.log(`❌ Отключение Socket.IO: ${socket.id}`);
    });
  });

  return io;
}