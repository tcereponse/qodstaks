import React from 'react';

interface EcommerceLayoutProps {
    children: React.ReactNode;
    header: React.ReactNode;
    sidebar?: React.ReactNode;
    footer: React.ReactNode;
}

export const EcommerceLayout: React.FC<EcommerceLayoutProps> = ({
    children,
    header,
    sidebar,
    footer,
}) => {
    return (
        <div className="min-h-screen bg-gray-50 flex flex-col">
            {/* Header */}
            <header className="sticky top-0 z-50 bg-white shadow-sm">
                {header}
            </header>

            {/* Main Content Area */}
            <div className="flex-1 flex">
                {/* Sidebar (Filters) */}
                {sidebar && (
                    <aside className="hidden lg:block w-64 bg-white border-r border-gray-200 p-6">
                        {sidebar}
                    </aside>
                )}

                {/* Main Content */}
                <main className="flex-1">
                    {children}
                </main>
            </div>

            {/* Footer */}
            <footer className="bg-gray-900 text-white">
                {footer}
            </footer>
        </div>
    );
};
