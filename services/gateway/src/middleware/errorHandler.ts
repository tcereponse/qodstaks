import { logEvent } from '../utils/logger';

export function errorHandler(err, req, res, next) {
  logEvent('Error', { error: err.message });
  res.status(500).send('Internal server error');
}
