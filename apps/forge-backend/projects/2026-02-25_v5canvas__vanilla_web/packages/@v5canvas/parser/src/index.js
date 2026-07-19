// @v5canvas/parser - Canvas JSON parser

/**
 * Canvas Parser - Singleton pattern
 * Validates and parses JSON Canvas files
 */
class CanvasParser {
  static instance = null;
  
  constructor() {
    if (CanvasParser.instance) {
      return CanvasParser.instance;
    }
    this.validationRules = this.initializeValidationRules();
    CanvasParser.instance = this;
  }
  
  initializeValidationRules() {
    return {
      maxComponents: parseInt(process.env.CANVAS_MAX_COMPONENTS) || 1000,
      allowedComponentTypes: ['Button', 'Container', 'Text', 'Input', 'Image', 'Form'],
      allowedTriggers: ['onClick', 'onMount', 'onHover', 'onSubmit', 'onChange'],
      allowedBindings: ['openUrl', 'navigate', 'updateStore', 'showNotification', 'openModal']
    };
  }
  
  parse(canvasJson) {
    // Validate basic structure
    if (!canvasJson || typeof canvasJson !== 'object') {
      throw new Error('Invalid canvas: must be a JSON object');
    }
    
    // Validate components array exists
    if (!Array.isArray(canvasJson.components)) {
      throw new Error('Invalid canvas: missing components array');
    }
    
    // Validate component count
    if (canvasJson.components.length > this.validationRules.maxComponents) {
      throw new Error(`Canvas exceeds maximum component limit of ${this.validationRules.maxComponents}`);
    }
    
    // Validate each component
    canvasJson.components.forEach((component, index) => {
      this.validateComponent(component, index);
    });
    
    // Return validated and enriched canvas data
    return {
      ...canvasJson,
      metadata: {
        parsedAt: new Date().toISOString(),
        componentCount: canvasJson.components.length,
        version: 'v5canvas-1.0'
      }
    };
  }
  
  validateComponent(component, index) {
    // Validate component type
    if (!component.type || !this.validationRules.allowedComponentTypes.includes(component.type)) {
      throw new Error(`Component ${index}: Invalid type '${component.type}'`);
    }
    
    // Validate styles object
    if (component.styles && typeof component.styles !== 'object') {
      throw new Error(`Component ${index}: Styles must be an object`);
    }
    
    // Validate interactions array
    if (component.interactions) {
      if (!Array.isArray(component.interactions)) {
        throw new Error(`Component ${index}: Interactions must be an array`);
      }
      
      component.interactions.forEach((interaction, i) => {
        this.validateInteraction(interaction, index, i);
      });
    }
  }
  
  validateInteraction(interaction, componentIndex, interactionIndex) {
    if (!this.validationRules.allowedTriggers.includes(interaction.trigger)) {
      throw new Error(`Component ${componentIndex}, Interaction ${interactionIndex}: Invalid trigger '${interaction.trigger}'`);
    }
    
    if (!this.validationRules.allowedBindings.includes(interaction.binding)) {
      throw new Error(`Component ${componentIndex}, Interaction ${interactionIndex}: Invalid binding '${interaction.binding}'`);
    }
    
    if (!interaction.target) {
      throw new Error(`Component ${componentIndex}, Interaction ${interactionIndex}: Missing target`);
    }
  }
}

export { CanvasParser };