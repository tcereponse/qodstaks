export function checkServerStatus() {
  return { status: 'ok', timestamp: Date.now() };
}
export function checkTunnelStatus() {
  return { tunnel: process.env.NGROK_URL || 'none' };
}
