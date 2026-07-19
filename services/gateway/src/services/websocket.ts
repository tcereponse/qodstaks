import { Server } from 'socket.io';
import { logEvent } from '../utils/logger';

export function setupWebSocket(server) {
  const io = new Server(server);
  io.on('connection', socket => {
    logEvent('User connected', { id: socket.id });
    // ...existing code...
  });
  return io;
}
