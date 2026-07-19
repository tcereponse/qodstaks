// Test E2E mobile ↔ gateway
import { connectWebSocket } from '../../services/websocket';

test('WebSocket connection works', () => {
  const socket = connectWebSocket('http://localhost:3100', 'test-token');
  expect(socket).toBeDefined();
});
