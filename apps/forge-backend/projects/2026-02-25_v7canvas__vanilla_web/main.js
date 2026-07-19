import { InteractionManager } from './src/events/InteractionManager.js';
import { CanvasRenderer } from './src/components/CanvasRenderer.js';
import { CanvasStore } from './src/data/CanvasStore.js';
import { ThemeConfig } from './src/data/ThemeConfig.js';

// Application bootstrap
class V7CanvasApp {
  constructor() {
    this.interactionManager = new InteractionManager();
    this.canvasStore = new CanvasStore();
    this.themeConfig = new ThemeConfig();
    this.canvasRenderer = null;
  }

  async init() {
    console.log('🚀 Initializing v7canvas...');
    
    try {
      // Initialize services
      await this.themeConfig.load();
      await this.canvasStore.loadDefaultCanvas();
      
      // Mount renderer
      this.canvasRenderer = new CanvasRenderer({
        interactionManager: this.interactionManager,
        canvasStore: this.canvasStore,
        themeConfig: this.themeConfig
      });
      
      const rootElement = document.getElementById('root');
      await this.canvasRenderer.mount(rootElement);
      
      console.log('✅ v7canvas initialized successfully');
    } catch (error) {
      console.error('❌ Failed to initialize v7canvas:', error);
      this.showErrorState(error);
    }
  }

  showErrorState(error) {
    const root = document.getElementById('root');
    root.innerHTML = `
      <div class="error-container glass-card" style="padding: var(--spacing-xl); text-align: center;">
        <h2 style="margin-bottom: var(--spacing-md); color: #ef4444;">Initialization Error</h2>
        <p style="margin-bottom: var(--spacing-lg); color: var(--color-text-secondary);">
          ${error.message}
        </p>
        <button 
          id="retry-btn" 
          class="nextui-button nextui-button-primary"
          style="padding: var(--spacing-sm) var(--spacing-lg);"
        >
          Retry
        </button>
      </div>
    `;
    
    document.getElementById('retry-btn').addEventListener('click', () => {
      window.location.reload();
    });
  }
}

// Start application when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    const app = new V7CanvasApp();
    app.init();
  });
} else {
  const app = new V7CanvasApp();
  app.init();
}
