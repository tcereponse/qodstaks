// Tiger AI Engine Test - Qodstaks
// Basic test for TigerAICore

import TigerAICore from '../engine/tiger-ai-core';

describe('TigerAICore', () => {
  it('should instantiate with config', () => {
    const tiger = new TigerAICore({ test: true });
    expect(tiger).toBeDefined();
    expect(tiger.config.test).toBe(true);
  });

  it('should return not implemented for infer', async () => {
    const tiger = new TigerAICore({});
    const result = await tiger.infer('test input');
    expect(result.result).toBe('Not yet implemented');
    expect(result.input).toBe('test input');
  });
});
