import React, { useState } from 'react';

interface NavItem {
    label: string;
    href: string;
    icon?: React.ReactNode;
    children?: NavItem[];
}

interface NavbarProps {
    logo: React.ReactNode;
    items: NavItem[];
    actions?: React.ReactNode;
    sticky?: boolean;
    transparent?: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
    logo,
    items,
    actions,
    sticky = false,
    transparent = false,
}) => {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [activeDropdown, setActiveDropdown] = useState<string | null>(null);

    return (
        <nav className={`
      w-full z-50
      ${sticky ? 'sticky top-0' : ''}
      ${transparent ? 'bg-transparent' : 'bg-white shadow-sm'}
    `}>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    {/* Logo */}
                    <div className="flex-shrink-0">{logo}</div>

                    {/* Desktop Navigation */}
                    <div className="hidden md:flex items-center space-x-1">
                        {items.map((item) => (
                            <div key={item.label} className="relative">
                                {item.children ? (
                                    <div
                                        onMouseEnter={() => setActiveDropdown(item.label)}
                                        onMouseLeave={() => setActiveDropdown(null)}
                                    >
                                        <button className="px-4 py-2 text-gray-700 hover:text-blue-600 font-medium flex items-center gap-1">
                                            {item.icon}
                                            {item.label}
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                            </svg>
                                        </button>
                                        {activeDropdown === item.label && (
                                            <div className="absolute top-full left-0 mt-1 w-48 bg-white rounded-lg shadow-lg py-2 border">
                                                {item.children.map((child) => (
                                                    <a
                                                        key={child.label}
                                                        href={child.href}
                                                        className="block px-4 py-2 text-gray-700 hover:bg-gray-50 hover:text-blue-600"
                                                    >
                                                        {child.label}
                                                    </a>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                ) : (
                                    <a
                                        href={item.href}
                                        className="px-4 py-2 text-gray-700 hover:text-blue-600 font-medium flex items-center gap-1"
                                    >
                                        {item.icon}
                                        {item.label}
                                    </a>
                                )}
                            </div>
                        ))}
                    </div>

                    {/* Actions */}
                    <div className="hidden md:flex items-center space-x-4">
                        {actions}
                    </div>

                    {/* Mobile Menu Button */}
                    <button
                        className="md:hidden p-2 rounded-lg text-gray-700 hover:bg-gray-100"
                        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                    >
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            {mobileMenuOpen ? (
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            ) : (
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                            )}
                        </svg>
                    </button>
                </div>
            </div>

            {/* Mobile Menu */}
            {mobileMenuOpen && (
                <div className="md:hidden bg-white border-t">
                    <div className="px-4 py-3 space-y-1">
                        {items.map((item) => (
                            <a
                                key={item.label}
                                href={item.href}
                                className="block px-3 py-2 rounded-lg text-gray-700 hover:bg-gray-50"
                            >
                                {item.label}
                            </a>
                        ))}
                        <div className="pt-4 border-t mt-4">{actions}</div>
                    </div>
                </div>
            )}
        </nav>
    );
};
