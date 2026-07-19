import modelRegistry from './index';

describe('ModelRegistry', () => {
  it('should register and retrieve a model', () => {
    modelRegistry.registerModel('testModel', { version: 1 });
    const model = modelRegistry.getModel('testModel');
    expect(model.version).toBe(1);
  });

  it('should list models', () => {
    expect(modelRegistry.listModels()).toContain('testModel');
  });
});
