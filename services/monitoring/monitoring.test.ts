import monitoringService from './index';

describe('MonitoringService', () => {
  it('should log a metric', () => {
    expect(() => monitoringService.logMetric('test', 123)).not.toThrow();
  });
});
