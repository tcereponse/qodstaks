// @v5canvas/core - Core component factory
import { CanvasParser } from '@v5canvas/parser';

/**
 * Component Factory - Singleton pattern
 * Creates HTML elements from canvas specifications
 */
class ComponentFactory {
  static instance = null;
  
  constructor() {
    if (ComponentFactory.instance) {
      return ComponentFactory.instance;
    }
    this.componentMap = this.initializeComponentMap();
    ComponentFactory.instance = this;
  }
  
  initializeComponentMap() {
    return {
      'Button': {
        element: 'button',
        defaultProps: { type: 'button' }
      },
      'Container': {
        element: 'div',
        defaultProps: {}
      },
      'Text': {
        element: 'span',
        defaultProps: {}
      },
      'Input': {
        element: 'input',
        defaultProps: { type: 'text' }
      }
    };
  }
  
  createComponents(canvasData) {
    if (!canvasData?.components) {
      throw new Error('Invalid canvas data: missing components');
    }
    
    return canvasData.components.map((componentSpec, index) => {
      return this.createComponent(componentSpec, `comp-${index}`);
    });
  }
  
  createComponent(spec, id) {
    const componentType = this.componentMap[spec.type] || this.componentMap['Container'];
    const element = document.createElement(componentType.element);
    
    // Set element ID
    element.id = id;
    
    // Apply default props
    Object.entries(componentType.defaultProps).forEach(([key, value]) => {
      element.setAttribute(key, value);
    });
    
    // Apply custom props
    if (spec.props) {
      Object.entries(spec.props).forEach(([key, value]) => {
        if (key !== 'children') {
          element.setAttribute(key, value);
        }
      });
    }
    
    // Handle children (text content or nested elements)
    if (spec.props?.children) {
      if (typeof spec.props.children === 'string') {
        element.textContent = spec.props.children;
      }
    }
    
    return {
      id,
      element,
      spec,
      styles: spec.styles || {},
      interactions: spec.interactions || []
    };
  }
}

export { ComponentFactory };