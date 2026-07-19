import ragService from './index';

describe('RAGService', () => {
  it('should retrieve context', async () => {
    const ctx = await ragService.retrieveContext('test');
    expect(ctx[0]).toContain('Context for: test');
  });

  it('should generate answer', async () => {
    const answer = await ragService.generateAnswer('test');
    expect(answer).toContain('Answer for');
  });
});
