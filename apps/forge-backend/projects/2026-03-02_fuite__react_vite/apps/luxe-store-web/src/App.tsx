import { Routes, Route } from 'react-router-dom';
import { HeroUIProvider } from '@heroui/react';
import { SnackbarProvider } from 'notistack';
import WebSocketProvider from './app/providers/WebSocketProvider.tsx';
import { InteractionEngine } from './engine/bindings/InteractionEngine.tsx';
import HomePage from './app/pages/HomePage.tsx';
import ProductPage from './app/pages/ProductPage.tsx';
import CartPage from './app/pages/CartPage.tsx';
import CheckoutPage from './app/pages/CheckoutPage.tsx';
import DashboardPage from './app/pages/DashboardPage.tsx';
import NotFoundPage from './app/pages/NotFoundPage.tsx';
import Navbar from './app/components/shared/Navbar.tsx';
import Footer from './app/components/shared/Footer.tsx';

export default function App() {
  return (
    <HeroUIProvider>
      <SnackbarProvider maxSnack={3}>
        <WebSocketProvider>
          <InteractionEngine>
            <div className="min-h-screen flex flex-col">
              <Navbar />
              <main className="flex-1">
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/products/:id" element={<ProductPage />} />
                  <Route path="/cart" element={<CartPage />} />
                  <Route path="/checkout" element={<CheckoutPage />} />
                  <Route path="/dashboard" element={<DashboardPage />} />
                  <Route path="*" element={<NotFoundPage />} />
                </Routes>
              </main>
              <Footer />
            </div>
          </InteractionEngine>
        </WebSocketProvider>
      </SnackbarProvider>
    </HeroUIProvider>
  );
}