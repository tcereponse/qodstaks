import io from 'socket.io-client';

export function connectWebSocket(url: string, token: string) {
  return io(url, { auth: { token } });
}
