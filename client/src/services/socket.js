import { io } from 'socket.io-client';

const socket = io(window.location.origin.replace(':5173', ':3000'), {
  withCredentials: true,
  autoConnect: true,
  reconnection: true,
  reconnectionAttempts: Infinity,
  reconnectionDelay: 1000,
});

export default socket;