# Création de Composants

## Structure de Base d'un Composant

### Composant Simple
```typescript
import React from 'react';

interface ButtonProps {
  label: string;
  onClick: () => void;
  variant?: 'primary' | 'secondary' | 'danger';
  disabled?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  label,
  onClick,
  variant = 'primary',
  disabled = false
}) => {
  const baseClasses = "px-4 py-2 rounded font-medium focus:outline-none focus:ring-2 focus:ring-offset-2";
  
  const variantClasses = {
    primary: "bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500",
    secondary: "bg-gray-200 text-gray-800 hover:bg-gray-300 focus:ring-gray-500",
    danger: "bg-red-600 text-white hover:bg-red-700 focus:ring-red-500"
  };
  
  const classes = `${baseClasses} ${variantClasses[variant]} ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`;
  
  return (
    <button
      className={classes}
      onClick={onClick}
      disabled={disabled}
    >
      {label}
    </button>
  );
};
```

### Composant avec Enfants
```typescript
import React from 'react';

interface CardProps {
  title?: string;
  className?: string;
  children: React.ReactNode;
}

export const Card: React.FC<CardProps> = ({
  title,
  className = '',
  children
}) => {
  return (
    <div className={`bg-white rounded-lg shadow-md overflow-hidden ${className}`}>
      {title && (
        <div className="px-4 py-3 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">{title}</h3>
        </div>
      )}
      <div className="p-4">
        {children}
      </div>
    </div>
  );
};
```

## Composants Avancés

### Composant avec Forwarded Ref
```typescript
import React, { forwardRef } from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, className = '', ...props }, ref) => {
    return (
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-1">
          {label}
        </label>
        <input
          ref={ref}
          className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
            error ? 'border-red-500' : 'border-gray-300'
          } ${className}`}
          {...props}
        />
        {error && (
          <p className="mt-1 text-sm text-red-600">{error}</p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';
```

### Composant avec État Interne
```typescript
import React, { useState } from 'react';

interface ToggleProps {
  label: string;
  initialValue?: boolean;
  onChange?: (value: boolean) => void;
}

export const Toggle: React.FC<ToggleProps> = ({
  label,
  initialValue = false,
  onChange
}) => {
  const [isChecked, setIsChecked] = useState(initialValue);
  
  const handleToggle = () => {
    const newValue = !isChecked;
    setIsChecked(newValue);
    onChange?.(newValue);
  };
  
  return (
    <div className="flex items-center">
      <button
        type="button"
        className={`relative inline-flex h-6 w-11 items-center rounded-full ${
          isChecked ? 'bg-blue-600' : 'bg-gray-200'
        }`}
        onClick={handleToggle}
        aria-checked={isChecked}
        aria-label={label}
        role="switch"
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
            isChecked ? 'translate-x-6' : 'translate-x-1'
          }`}
        />
      </button>
      <span className="ml-3 text-sm">{label}</span>
    </div>
  );
};
```

## Patterns de Composition

### Compound Components
```typescript
import React, { createContext, useContext, useState } from 'react';

// Types
interface TabsContextType {
  activeTab: string;
  setActiveTab: (id: string) => void;
}

interface TabsProps {
  defaultTab?: string;
  children: React.ReactNode;
}

interface TabProps {
  id: string;
  label: string;
}

interface TabPanelProps {
  id: string;
  children: React.ReactNode;
}

// Context
const TabsContext = createContext<TabsContextType | undefined>(undefined);

// Hook
const useTabs = () => {
  const context = useContext(TabsContext);
  if (!context) {
    throw new Error('useTabs must be used within a Tabs component');
  }
  return context;
};

// Composant principal
export const Tabs: React.FC<TabsProps> & {
  Tab: React.FC<TabProps>;
  Panel: React.FC<TabPanelProps>;
} = ({ defaultTab, children }) => {
  const [activeTab, setActiveTab] = useState(defaultTab || '');
  
  return (
    <TabsContext.Provider value={{ activeTab, setActiveTab }}>
      <div className="tabs-container">
        {children}
      </div>
    </TabsContext.Provider>
  );
};

// Sous-composants
Tabs.Tab = ({ id, label }) => {
  const { activeTab, setActiveTab } = useTabs();
  
  return (
    <button
      className={`px-4 py-2 ${activeTab === id ? 'border-b-2 border-blue-500 text-blue-600' : 'text-gray-600'}`}
      onClick={() => setActiveTab(id)}
      aria-selected={activeTab === id}
      role="tab"
    >
      {label}
    </button>
  );
};

Tabs.Panel = ({ id, children }) => {
  const { activeTab } = useTabs();
  
  if (activeTab !== id) return null;
  
  return (
    <div role="tabpanel" className="p-4">
      {children}
    </div>
  );
};

// Utilisation
/*
<Tabs defaultTab="tab1">
  <div className="flex border-b">
    <Tabs.Tab id="tab1" label="Premier onglet" />
    <Tabs.Tab id="tab2" label="Deuxième onglet" />
  </div>
  <Tabs.Panel id="tab1">
    Contenu du premier onglet
  </Tabs.Panel>
  <Tabs.Panel id="tab2">
    Contenu du deuxième onglet
  </Tabs.Panel>
</Tabs>
*/
```

### Render Props
```typescript
import React, { useState } from 'react';

interface CounterProps {
  initialCount?: number;
  children: (props: {
    count: number;
    increment: () => void;
    decrement: () => void;
    reset: () => void;
  }) => React.ReactNode;
}

export const Counter: React.FC<CounterProps> = ({
  initialCount = 0,
  children
}) => {
  const [count, setCount] = useState(initialCount);
  
  const increment = () => setCount(c => c + 1);
  const decrement = () => setCount(c => c - 1);
  const reset = () => setCount(initialCount);
  
  return <>{children({ count, increment, decrement, reset })}</>;
};

// Utilisation
/*
<Counter>
  {({ count, increment, decrement, reset }) => (
    <div className="flex items-center space-x-4">
      <button onClick={decrement} className="px-3 py-1 bg-red-500 text-white rounded">-</button>
      <span className="text-xl">{count}</span>
      <button onClick={increment} className="px-3 py-1 bg-green-500 text-white rounded">+</button>
      <button onClick={reset} className="px-3 py-1 bg-gray-500 text-white rounded">Reset</button>
    </div>
  )}
</Counter>
*/
```
