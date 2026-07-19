// Level 5: EndUser - Main rendering component
import { CanvasButton } from './CanvasButton.js';
import { GlassCard } from './GlassCard.js';

export class CanvasRenderer {
  constructor({ interactionManager, canvasStore, themeConfig }) {
    this.interactionManager = interactionManager;
    this.canvasStore = canvasStore;
    this.themeConfig = themeConfig;
    this.components = new Map();
  }

  async mount(container) {
    if (!container) {
      throw new Error('Container element is required');
    }

    // Clear loading state
    container.innerHTML = '';

    // Get canvas definition
    const canvas = this.canvasStore.getCurrentCanvas();
    if (!canvas) {
      throw new Error('No canvas definition found');
    }

    // Create main container
    const mainContainer = document.createElement('div');
    mainContainer.className = 'canvas-container';
    mainContainer.style.cssText = `
      min-height: 100vh;
      padding: var(--spacing-xl);
      max-width: 1440px;
      margin: 0 auto;
    `;