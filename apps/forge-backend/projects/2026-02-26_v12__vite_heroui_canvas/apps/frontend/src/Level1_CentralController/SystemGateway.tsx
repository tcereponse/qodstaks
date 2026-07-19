import React, { createContext, useContext, useEffect, ReactNode } from 'react';
import { AuthGateway } from './AuthGateway';
import { APIGateway } from './APIGateway';
import { ErrorHandler } from './ErrorHandler';

type SystemGatewayProps = {
  children: ReactNode;
};

const SystemContext = createContext<{
  isInitialized: boolean;
  error: Error | null;
}>({
  isInitialized: false,
  error: null,
});

export const useSystem = () => useContext(SystemContext);

export function Level1_CentralController({ children }: SystemGatewayProps) {
  const [isInitialized, setIsInitialized] = React.useState(false);
  const [error, setError] = React.useState<Error | null>(null);

  useEffect(() => {
    const init = async () => {
      try {
        await AuthGateway.initialize();
        APIGateway.configure();
        ErrorHandler.setupGlobalHandlers();
        setIsInitialized(true);
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Initialization failed'));
      }
    };
    init();
  }, []);

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-red-600">System Error: {error.message}</div>
      </div>
    );
  }

  if (!isInitialized) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <SystemContext.Provider value={{ isInitialized, error }}>
      {children}
    </SystemContext.Provider>
  );
}