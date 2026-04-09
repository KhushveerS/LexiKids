import { Server as SocketServer } from 'socket.io';
import { Server as HttpServer } from 'http';

let io: SocketServer;

export function initSocket(httpServer: HttpServer, clientUrl: string) {
  io = new SocketServer(httpServer, {
    cors: { origin: clientUrl, credentials: true },
  });

  io.on('connection', (socket) => {
    // Client sends their userId to join a personal room
    socket.on('join', (userId: string) => {
      socket.join(userId);
    });
  });

  return io;
}

export function getIO(): SocketServer {
  if (!io) throw new Error('Socket.io not initialised');
  return io;
}
