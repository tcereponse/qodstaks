export function logEvent(event: string, details?: object) {
  console.log(`[Qodstaks] ${event}`, details || '');
}
