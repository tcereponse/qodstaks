import React, { forwardRef } from 'react';

type InputSize = 'sm' | 'md' | 'lg';
type InputVariant = 'default' | 'filled' | 'flushed';

interface InputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {
    label?: string;
    error?: string;
    hint?: string;
    size?: InputSize;
    variant?: InputVariant;
    leftElement?: React.ReactNode;
    rightElement?: React.ReactNode;
    isRequired?: boolean;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(({
    label,
    error,
    hint,
    size = 'md',
    variant = 'default',
    leftElement,
    rightElement,
    isRequired = false,
    className = '',
    id,
    ...props
}, ref) => {
    const inputId = id || `input-${Math.random().toString(36).substr(2, 9)}`;

    const sizes: Record<InputSize, string> = {
        sm: 'px-3 py-1.5 text-sm',
        md: 'px-4 py-2.5 text-base',
        lg: 'px-5 py-3 text-lg',
    };

    const variants: Record<InputVariant, string> = {
        default: 'border border-gray-300 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200',
        filled: 'bg-gray-100 border-transparent rounded-lg focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-200',
        flushed: 'border-b-2 border-gray-300 rounded-none focus:border-blue-500 px-0',
    };

    return (
        <div className="w-full">
            {label && (
                <label htmlFor={inputId} className="block text-sm font-medium text-gray-700 mb-1.5">
                    {label}
                    {isRequired && <span className="text-red-500 ml-1">*</span>}
                </label>
            )}
            <div className="relative">
                {leftElement && (
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-500">
                        {leftElement}
                    </div>
                )}
                <input
                    ref={ref}
                    id={inputId}
                    className={`
            w-full transition-all duration-200 outline-none
            ${sizes[size]}
            ${variants[variant]}
            ${leftElement ? 'pl-10' : ''}
            ${rightElement ? 'pr-10' : ''}
            ${error ? 'border-red-500 focus:border-red-500 focus:ring-red-200' : ''}
            ${className}
          `}
                    {...props}
                />
                {rightElement && (
                    <div className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-500">
                        {rightElement}
                    </div>
                )}
            </div>
            {error && <p className="mt-1.5 text-sm text-red-600">{error}</p>}
            {hint && !error && <p className="mt-1.5 text-sm text-gray-500">{hint}</p>}
        </div>
    );
});

Input.displayName = 'Input';
