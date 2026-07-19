import { CanvasParser } from '@v5canvas/parser';
import { ComponentFactory } from '@v5canvas/core';
import { StyleEngine } from '@v5canvas/engine';
import { InteractionRouter } from '@v5canvas/ui';

// Initialize v5canvas modules
const canvasParser = new CanvasParser();
const componentFactory = new ComponentFactory();
const styleEngine = new StyleEngine();
const interactionRouter = new InteractionRouter();

// DOM Elements
const fileInput = document.getElementById('canvasFileInput');
const previewContainer = document.getElementById('canvasPreview');

// Event Listeners
fileInput.addEventListener('change', handleFileUpload);

/**
 * Handle JSON Canvas file upload
 */
async function handleFileUpload(event) {
  const file = event.target.files[0];
  if (!file) return;

  try {
    const text = await file.text();
    const canvasData = JSON.parse(text);
    
    // Process canvas through v5canvas pipeline
    const parsedCanvas = canvasParser.parse(canvasData);
    const components = componentFactory.createComponents(parsedCanvas);
    
    // Clear preview and render generated components
    previewContainer.innerHTML = '';
    components.forEach(component => {
      styleEngine.applyStyles(component);
      interactionRouter.bindInteractions(component);
      previewContainer.appendChild(component.element);
    });
    
    console.log('Canvas processed successfully:', components.length, 'components generated');
  } catch (error) {
    console.error('Error processing canvas file:', error);
    previewContainer.innerHTML = `<p style="color: #dc2626;">Error: ${error.message}</p>`;
  }
}

// Export for potential module usage
export { handleFileUpload };