// Level 2: Transmission - Centralized interaction handler

export class InteractionManager {
  constructor() {
    this.handlers = new Map();
    this.interactionLog = [];
    this.maxLogSize = 1000;
  }

  // Register component interaction handler
  registerComponent(id, handler) {
    if (typeof handler !== 'function') {
      throw new Error('Handler must be a function');
    }
    this.handlers.set(id, handler);
    console.log(`✅ Registered handler for component: ${id}`);
  }

  // Unregister component
  unregisterComponent(id) {
    this.handlers.delete(id);
    console.log(`🗑️ Unregistered handler for component: ${id}`);
  }

  // Handle interaction from any component
  handleInteraction(trigger, binding, target, payload = null) {
    const interactionId = `interaction_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    // Log interaction
    this.logInteraction({
      id: interactionId,
      trigger,
      binding,
      target,
      timestamp: new Date().toISOString(),
      userAgent: navigator.userAgent
    });

    // Route based on binding type
    switch (binding) {
      case 'openUrl':
        this.handleOpenUrl(target, payload);
        break;
      case 'showModal':
        this.handleShowModal(target, payload);
        break;
      case 'updateState':
        this.handleUpdateState(target, payload);
        break;
      case 'navigate':
        this.handleNavigate(target, payload);
        break;
      default:
        console.warn(`Unknown binding type: ${binding}`);
    }

    // Notify any registered handlers for this target
    if (this.handlers.has(target)) {
      try {
        this.handlers.get(target)({ trigger, binding, target, payload });
      } catch (error) {
        console.error(`Error in handler for ${target}:`, error);
      }
    }

    return interactionId;
  }

  // Handle URL opening
  handleOpenUrl(url, payload) {
    if (payload?.newTab) {
      window.open(url, '_blank', 'noopener,noreferrer');
    } else {
      window.location.href = url;
    }
  }

  // Handle modal display
  handleShowModal(modalType, payload) {
    const modalRoot = document.getElementById('modal-root');
    if (!modalRoot) {
      console.error('Modal root not found');
      return;
    }

    // Create modal element
    const modal = document.createElement('div');
    modal.className = 'modal-overlay glass-effect';
    modal.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 9999;
      padding: var(--spacing-md);
    `;

    const modalContent = document.createElement('div');
    modalContent.className = 'modal-content glass-card';
    modalContent.style.cssText = `
      padding: var(--spacing-xl);
      max-width: 500px;
      width: 100%;
      max-height: 80vh;
      overflow-y: auto;
    `;

    // Add content based on modal type
    modalContent.innerHTML = `
      <h3 style="margin-bottom: var(--spacing-md);">${modalType}</h3>
      <p style="margin-bottom: var(--spacing-lg); color: var(--color-text-secondary);">
        ${payload?.message || 'Modal content would appear here.'}
      </p>
      <button 
        id="close-modal" 
        class="nextui-button nextui-button-primary"
        style="margin-top: var(--spacing-md);"
      >
        Close
      </button>
    `;

    modal.appendChild(modalContent);
    modalRoot.appendChild(modal);

    // Add close handler
    modal.addEventListener('click', (e) => {
      if (e.target === modal || e.target.id === 'close-modal') {
        modalRoot.removeChild(modal);
      }
    });
  }

  // Handle state updates
  handleUpdateState(target, payload) {
    // This would typically update a state management system
    console.log(`Updating state for ${target}:`, payload);
    // Dispatch custom event for state updates
    const event = new CustomEvent('canvas:state-update', {
      detail: { target, payload }
    });
    window.dispatchEvent(event);
  }

  // Handle navigation
  handleNavigate(route, payload) {
    console.log(`Navigating to: ${route}`, payload);
    // In a SPA, this would update the router
    // For now, we'll just update the URL hash
    window.location.hash = route;
  }

  // Log interaction for analytics
  logInteraction(interaction) {
    this.interactionLog.push(interaction);
    
    // Trim log if it gets too large
    if (this.interactionLog.length > this.maxLogSize) {
      this.interactionLog = this.interactionLog.slice(-this.maxLogSize);
    }

    // Dispatch event for logging
    const event = new CustomEvent('canvas:interaction', {
      detail: interaction
    });
    window.dispatchEvent(event);
  }

  // Get interaction history
  getInteractionHistory(limit = 50) {
    return this.interactionLog.slice(-limit);
  }
}
