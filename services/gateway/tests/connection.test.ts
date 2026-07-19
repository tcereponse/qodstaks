// Test unitaire de connexion
import { getLocalIP } from '../src/utils/network';

test('getLocalIP returns a valid IP', () => {
  const ip = getLocalIP();
  expect(ip).toMatch(/^\d+\.\d+\.\d+\.\d+$/);
});
