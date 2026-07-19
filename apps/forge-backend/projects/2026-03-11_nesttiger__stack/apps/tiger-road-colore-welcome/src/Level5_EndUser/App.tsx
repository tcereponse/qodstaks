import { Card, Button } from '@heroui/react';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { InteractionProvider } from './engine/bindings/InteractionProvider.tsx';
import WelcomeCanvas from './components/WelcomeCanvas.tsx';

export default function App() {
  return (
    <InteractionProvider>
      <div className="min-h-screen bg-background text-foreground p-4 md:p-8">
        <div className="max-w-6xl mx-auto">
          <header className="flex justify-between items-center mb-12">
            <div className="text-2xl font-bold tracking-tight">
              Tiger Road <span className="text-primary">Colore</span>
            </div>
            <nav className="flex gap-6">
              <Button variant="light" className="text-foreground/80">Home</Button>
              <Button variant="light" className="text-foreground/80">About</Button>
              <Button variant="light" className="text-foreground/80">Contact</Button>
            </nav>
          </header>

          <main className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8">
              <motion.h1 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="text-5xl md:text-7xl font-bold leading-tight"
              >
                Welcome to the
                <span className="block bg-gradient-to-r from-primary via-yellow-500 to-orange-400 bg-clip-text text-transparent">
                  Tiger Road Colore
                </span>
                Experience
              </motion.h1>
              
              <motion.p 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="text-xl text-foreground/70"
              >
                A premium, canvas-powered interface with fluid animations and zero-latency interactions.
                Built with HeroUI and custom engine bindings for unparalleled performance.
              </motion.p>

              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.4 }}
                className="flex flex-wrap gap-4"
              >
                <Button 
                  color="primary" 
                  variant="shadow" 
                  size="lg"
                  className="px-8"
                  onPress={() => console.log('Primary action')}
                >
                  <Sparkles className="mr-2" />
                  Get Started
                </Button>
                <Button 
                  variant="bordered" 
                  size="lg"
                  className="px-8"
                  onPress={() => console.log('Secondary action')}
                >
                  Learn More
                </Button>
              </motion.div>
            </div>

            <Card isBlurred className="backdrop-blur-md bg-card-bg border-card-border border-1 p-0 overflow-hidden">
              <WelcomeCanvas />
            </Card>
          </main>

          <footer className="mt-20 text-center text-foreground/50 text-sm">
            <p>© 2024 Tiger Road Colore. All rights reserved.</p>
          </footer>
        </div>
      </div>
    </InteractionProvider>
  );
}
