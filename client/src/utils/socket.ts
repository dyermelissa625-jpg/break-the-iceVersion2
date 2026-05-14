import { io, Socket } from 'socket.io-client';

const SERVER_URL = 'https://endearing-abundance-production-590a.up.railway.app';

let socket: Socket | null = null;

export const connectSocket = (token: string): Socket => {
  if (socket && socket.connected) {
    return socket;
  }

  socket = io(SERVER_URL, {
    transports: ['websocket'],
  });

  socket.on('connect', () => {
    console.log('Socket connected:', socket?.id);
    // immediately authenticate after connecting
    socket?.emit('authenticate', token);
  });

  socket.on('authenticated', (data: { success: boolean }) => {
    if (data.success) {
      console.log('Socket authenticated successfully');
    } else {
      console.log('Socket authentication failed');
      socket?.disconnect();
    }
  });

  socket.on('disconnect', () => {
    console.log('Socket disconnected');
  });

  return socket;
};

export const getSocket = (): Socket | null => socket;

export const disconnectSocket = (): void => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};