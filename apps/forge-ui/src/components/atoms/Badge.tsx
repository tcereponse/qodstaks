import React from 'react';

type BadgeVariant = 'solid' | 'subtle' | 'outline';
type BadgeColor = 'gray' | 'blue' | 'green' | 'red' | 'yellow' | 'purple' | 'pink';
type BadgeSize = 'sm' | 'md' | 'lg';

interface BadgeProps {
    children: React.ReactNode;
    variant?: BadgeVariant;
    color?: BadgeColor;
    size?: BadgeSize;
    dot?: boolean;
    removable?: boolean;
    onRemove?: () => void;
}

export const Badge: React.FC<BadgeProps> = ({
    children,
    variant = 'subtle',
    color = 'gray',
    size = 'md',
    dot = false,
    removable = false,
    onRemove,
}) => {
    const colors: Record<BadgeColor, Record<BadgeVariant, string>> = {
        gray: {
            solid: 'bg-gray-600 text-white',
            subtle: 'bg-gray-100 text-gray-800',
            outline: 'border border-gray-600 text-gray-600',
        },
        blue: {
            solid: 'bg-blue-600 text-white',
            subtle: 'bg-blue-100 text-blue-800',
            outline: 'border border-blue-600 text-blue-600',
        },
        green: {
            solid: 'bg-green-600 text-white',
            subtle: 'bg-green-100 text-green-800',
            outline: 'border border-green-600 text-green-600',
        },
        red: {
            solid: 'bg-red-600 text-white',
            subtle: 'bg-red-100 text-red-800',
            outline: 'border border-red-600 text-red-600',
        },
        yellow: {
            solid: 'bg-yellow-500 text-white',
            subtle: 'bg-yellow-100 text-yellow-800',
            outline: 'border border-yellow-500 text-yellow-600',
        },
        purple: {
            solid: 'bg-purple-600 text-white',
            subtle: 'bg-purple-100 text-purple-800',
            outline: 'border border-purple-600 text-purple-600',
        },
        pink: {
            solid: 'bg-pink-600 text-white',
            subtle: 'bg-pink-100 text-pink-800',
            outline: 'border border-pink-600 text-pink-600',
        },
    };

    const sizes: Record<BadgeSize, string> = {
        sm: 'px-2 py-0.5 text-xs',
        md: 'px-2.5 py-1 text-sm',
        lg: 'px-3 py-1.5 text-base',
    };

    const dotColors: Record<BadgeColor, string> = {
        gray: 'bg-gray-500',
        blue: 'bg-blue-500',
        green: 'bg-green-500',
        red: 'bg-red-500',
        yellow: 'bg-yellow-500',
        purple: 'bg-purple-500',
        pink: 'bg-pink-500',
    };

    return (
        <span className={`
      inline-flex items-center font-medium rounded-full
      ${colors[color][variant]}
      ${sizes[size]}
    `}>
            {dot && <span className={`w-2 h-2 rounded-full mr-1.5 ${dotColors[color]}`} />}
            {children}
            {removable && (
                <button onClick={onRemove} className="ml-1.5 hover:opacity-70 transition-opacity">
                    <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                    </svg>
                </button>
            )}
        </span>
    );
};
