import React from 'react';

interface PricingFeature {
    text: string;
    included: boolean;
}

interface PricingCardProps {
    name: string;
    description?: string;
    price: number | string;
    period?: string;
    features: PricingFeature[];
    highlighted?: boolean;
    badge?: string;
    buttonText?: string;
    onSelect?: () => void;
}

export const PricingCard: React.FC<PricingCardProps> = ({
    name,
    description,
    price,
    period = '/month',
    features,
    highlighted = false,
    badge,
    buttonText = 'Get Started',
    onSelect,
}) => {
    return (
        <div className={`
      relative rounded-2xl p-8 
      ${highlighted
                ? 'bg-gradient-to-br from-blue-600 to-indigo-700 text-white shadow-2xl scale-105 z-10'
                : 'bg-white border border-gray-200 shadow-lg'
            }
    `}>
            {/* Badge */}
            {badge && (
                <div className={`
          absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full text-sm font-semibold
          ${highlighted ? 'bg-yellow-400 text-yellow-900' : 'bg-blue-100 text-blue-700'}
        `}>
                    {badge}
                </div>
            )}

            {/* Header */}
            <div className="text-center mb-8">
                <h3 className={`text-xl font-bold mb-2 ${highlighted ? 'text-white' : 'text-gray-900'}`}>
                    {name}
                </h3>
                {description && (
                    <p className={`text-sm ${highlighted ? 'text-blue-100' : 'text-gray-500'}`}>
                        {description}
                    </p>
                )}
            </div>

            {/* Price */}
            <div className="text-center mb-8">
                <div className="flex items-baseline justify-center">
                    <span className={`text-5xl font-extrabold ${highlighted ? 'text-white' : 'text-gray-900'}`}>
                        {typeof price === 'number' ? `$${price}` : price}
                    </span>
                    {typeof price === 'number' && (
                        <span className={`ml-2 ${highlighted ? 'text-blue-200' : 'text-gray-500'}`}>
                            {period}
                        </span>
                    )}
                </div>
            </div>

            {/* Features */}
            <ul className="space-y-4 mb-8">
                {features.map((feature, index) => (
                    <li key={index} className="flex items-start gap-3">
                        {feature.included ? (
                            <svg className={`w-5 h-5 flex-shrink-0 ${highlighted ? 'text-green-300' : 'text-green-500'}`} fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                            </svg>
                        ) : (
                            <svg className={`w-5 h-5 flex-shrink-0 ${highlighted ? 'text-blue-300' : 'text-gray-300'}`} fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                            </svg>
                        )}
                        <span className={`text-sm ${highlighted
                                ? (feature.included ? 'text-white' : 'text-blue-200')
                                : (feature.included ? 'text-gray-700' : 'text-gray-400')
                            }`}>
                            {feature.text}
                        </span>
                    </li>
                ))}
            </ul>

            {/* CTA Button */}
            <button
                onClick={onSelect}
                className={`
          w-full py-3 px-6 rounded-xl font-semibold transition-all duration-200
          ${highlighted
                        ? 'bg-white text-blue-600 hover:bg-gray-100'
                        : 'bg-blue-600 text-white hover:bg-blue-700'
                    }
        `}
            >
                {buttonText}
            </button>
        </div>
    );
};
