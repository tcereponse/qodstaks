// Simulation de latence réseau
import { getLocalIP } from '../src/utils/network';

test('simulate network latency', done => {
  setTimeout(() => {
    const ip = getLocalIP();
    expect(ip).toBeTruthy();
    done();
  }, 500);
});
