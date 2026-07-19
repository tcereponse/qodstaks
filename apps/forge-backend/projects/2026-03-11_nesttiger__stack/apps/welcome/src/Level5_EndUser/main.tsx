import React from 'react';
import ReactDOM from 'react-dom/client';
import { HeroUIProvider } from '@heroui/react';
import { BrowserRouter } from 'react-router-dom';
import { InteractionProvider } from './engine/bindings/InteractionProvider.tsx';
import App from './App.tsx';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <HeroUIProvider>
        <InteractionProvider>
          <App />
        </InteractionProvider>
      </HeroUIProvider>
    </BrowserRouter>
  </React.StrictMode>
);