import React, { useState } from 'react';

interface SidebarItem {
    icon: React.ReactNode;
    label: string;
    href: string;
    badge?: string | number;
    children?: SidebarItem[];
}

interface DashboardLayoutProps {
    children: React.ReactNode;
    logo: React.ReactNode;
    sidebarItems: SidebarItem[];
    headerContent?: React.ReactNode;
    footerContent?: React.ReactNode;
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({
    children,
    logo,
    sidebarItems,
    headerContent,
    footerContent,
}) => {
    const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
    const [activePath, setActivePath] = useState('/');

    return (
        <div className="min-h-screen bg-gray-100 flex">
            {/* Sidebar */}
            <aside className={`
        ${sidebarCollapsed ? 'w-20' : 'w-64'}
        bg-white border-r border-gray-200 flex flex-col transition-all duration-300
      `}>
                {/* Logo */}
                <div className="h-16 flex items-center justify-center border-b border-gray-200 px-4">
                    {sidebarCollapsed ? (
                        <div className="w-10 h-10">{logo}</div>
                    ) : (
                        logo
                    )}
                </div>

                {/* Navigation */}
                <nav className="flex-1 py-4 overflow-y-auto">
                    {sidebarItems.map((item, index) => (
                        <a
                            key={index}
                            href={item.href}
                            onClick={(e) => {
                                e.preventDefault();
                                setActivePath(item.href);
                            }}
                            className={`
                flex items-center gap-3 px-4 py-3 mx-2 rounded-lg transition-colors
                ${activePath === item.href
                                    ? 'bg-blue-50 text-blue-600'
                                    : 'text-gray-600 hover:bg-gray-50'
                                }
              `}
                        >
                            <span className="w-5 h-5 flex-shrink-0">{item.icon}</span>
                            {!sidebarCollapsed && (
                                <>
                                    <span className="flex-1 font-medium">{item.label}</span>
                                    {item.badge && (
                                        <span className="px-2 py-0.5 text-xs rounded-full bg-blue-100 text-blue-600">
                                            {item.badge}
                                        </span>
                                    )}
                                </>
                            )}
                        </a>
                    ))}
                </nav>

                {/* Collapse Toggle */}
                <button
                    onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
                    className="p-4 border-t border-gray-200 text-gray-500 hover:text-gray-700"
                >
                    <svg className={`w-5 h-5 transition-transform ${sidebarCollapsed ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 19l-7-7 7-7m8 14l-7-7 7-7" />
                    </svg>
                </button>
            </aside>

            {/* Main Content */}
            <div className="flex-1 flex flex-col">
                {/* Header */}
                <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6">
                    <div className="flex items-center gap-4">
                        <h1 className="text-xl font-semibold text-gray-900">Dashboard</h1>
                    </div>
                    {headerContent}
                </header>

                {/* Page Content */}
                <main className="flex-1 p-6 overflow-y-auto">
                    {children}
                </main>

                {/* Footer */}
                {footerContent && (
                    <footer className="bg-white border-t border-gray-200 px-6 py-4">
                        {footerContent}
                    </footer>
                )}
            </div>
        </div>
    );
};
