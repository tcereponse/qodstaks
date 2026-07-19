// Model Registry Service - Qodstaks
// Centralized model metadata and discovery

export class ModelRegistry {
  private models: Record<string, any> = {};

  registerModel(name: string, meta: any) {
    this.models[name] = meta;
  }

  getModel(name: string) {
    return this.models[name];
  }

  listModels() {
    return Object.keys(this.models);
  }
}

export default new ModelRegistry();
