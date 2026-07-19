import orchestrationService from './index';

describe('OrchestrationService', () => {
  it('should supervise a task', async () => {
    const result = await orchestrationService.superviseTask('demo');
    expect(result).toContain('Supervising task: demo');
  });
});
