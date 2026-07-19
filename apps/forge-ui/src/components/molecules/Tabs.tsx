import React, { useState, createContext, useContext } from 'react';

type TabsVariant = 'line' | 'enclosed' | 'pills' | 'soft-rounded';

interface TabsContextType {
    activeTab: string;
    setActiveTab: (id: string) => void;
    variant: TabsVariant;
}

const TabsContext = createContext<TabsContextType | undefined>(undefined);

interface TabsProps {
    children: React.ReactNode;
    defaultTab?: string;
    variant?: TabsVariant;
    onChange?: (tabId: string) => void;
}

interface TabListProps {
    children: React.ReactNode;
}

interface TabProps {
    children: React.ReactNode;
    id: string;
    disabled?: boolean;
    icon?: React.ReactNode;
}

interface TabPanelProps {
    children: React.ReactNode;
    id: string;
}

export const Tabs: React.FC<TabsProps> & {
    List: React.FC<TabListProps>;
    Tab: React.FC<TabProps>;
    Panel: React.FC<TabPanelProps>;
} = ({ children, defaultTab = '', variant = 'line', onChange }) => {
    const [activeTab, setActiveTab] = useState(defaultTab);

    const handleTabChange = (id: string) => {
        setActiveTab(id);
        onChange?.(id);
    };

    return (
        <TabsContext.Provider value={{ activeTab, setActiveTab: handleTabChange, variant }}>
            <div className="w-full">
                {React.Children.count(children) === 0 ? (
                    <div className="p-4 border-2 border-dashed border-gray-300 rounded-lg text-center text-gray-500">
                        {variant} Tabs (Ajoutez des sous-composants TabList et TabPanel)
                    </div>
                ) : (
                    children
                )}
            </div>
        </TabsContext.Provider>
    );
};

Tabs.List = ({ children }) => {
    const context = useContext(TabsContext);
    if (!context) throw new Error('Tabs.List must be used within Tabs');

    const listStyles: Record<TabsVariant, string> = {
        line: 'border-b border-gray-200',
        enclosed: 'border-b border-gray-200',
        pills: 'bg-gray-100 p-1 rounded-lg',
        'soft-rounded': 'gap-2',
    };

    return (
        <div className={`flex ${listStyles[context.variant]}`}>
            {children}
        </div>
    );
};

Tabs.Tab = ({ children, id, disabled = false, icon }) => {
    const context = useContext(TabsContext);
    if (!context) throw new Error('Tabs.Tab must be used within Tabs');

    const isActive = context.activeTab === id;

    const tabStyles: Record<TabsVariant, { base: string; active: string; inactive: string }> = {
        line: {
            base: 'px-4 py-2.5 font-medium text-sm border-b-2 -mb-px transition-colors',
            active: 'border-blue-500 text-blue-600',
            inactive: 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300',
        },
        enclosed: {
            base: 'px-4 py-2.5 font-medium text-sm border border-transparent rounded-t-lg -mb-px transition-colors',
            active: 'bg-white border-gray-200 border-b-white text-blue-600',
            inactive: 'text-gray-500 hover:text-gray-700',
        },
        pills: {
            base: 'px-4 py-2 font-medium text-sm rounded-md transition-colors',
            active: 'bg-white text-blue-600 shadow-sm',
            inactive: 'text-gray-500 hover:text-gray-700',
        },
        'soft-rounded': {
            base: 'px-4 py-2 font-medium text-sm rounded-full transition-colors',
            active: 'bg-blue-100 text-blue-600',
            inactive: 'text-gray-500 hover:bg-gray-100',
        },
    };

    const styles = tabStyles[context.variant];

    return (
        <button
            onClick={() => !disabled && context.setActiveTab(id)}
            disabled={disabled}
            className={`
        ${styles.base}
        ${isActive ? styles.active : styles.inactive}
        ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
        flex items-center gap-2
      `}
        >
            {icon}
            {children}
        </button>
    );
};

Tabs.Panel = ({ children, id }) => {
    const context = useContext(TabsContext);
    if (!context) throw new Error('Tabs.Panel must be used within Tabs');

    if (context.activeTab !== id) return null;

    return <div className="py-4">{children}</div>;
};
