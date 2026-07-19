import React from 'react';

type ProgressSize = 'xs' | 'sm' | 'md' | 'lg';
type ProgressColor = 'blue' | 'green' | 'red' | 'yellow' | 'purple' | 'gradient';

interface ProgressBarProps {
    value: number;
    max?: number;
    size?: ProgressSize;
    color?: ProgressColor;
    showLabel?: boolean;
    labelPosition?: 'inside' | 'outside' | 'top';
    animated?: boolean;
    striped?: boolean;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
    value,
    max = 100,
    size = 'md',
    color = 'blue',
    showLabel = false,
    labelPosition = 'outside',
    animated = false,
    striped = false,
}) => {
    const percentage = Math.min(Math.max((value / max) * 100, 0), 100);

    const sizes: Record<ProgressSize, string> = {
        xs: 'h-1',
        sm: 'h-2',
        md: 'h-3',
        lg: 'h-4',
    };

    const colors: Record<ProgressColor, string> = {
        blue: 'bg-blue-500',
        green: 'bg-green-500',
        red: 'bg-red-500',
        yellow: 'bg-yellow-500',
        purple: 'bg-purple-500',
        gradient: 'bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500',
    };

    const stripedStyle = striped ? `
    background-image: linear-gradient(
      45deg,
      rgba(255, 255, 255, 0.15) 25%,
      transparent 25%,
      transparent 50%,
      rgba(255, 255, 255, 0.15) 50%,
      rgba(255, 255, 255, 0.15) 75%,
      transparent 75%,
      transparent
    );
    background-size: 1rem 1rem;
  ` : '';

    return (
        <div className="w-full">
            {showLabel && labelPosition === 'top' && (
                <div className="flex justify-between mb-1">
                    <span className="text-sm text-gray-600">Progress</span>
                    <span className="text-sm font-medium text-gray-900">{Math.round(percentage)}%</span>
                </div>
            )}
            <div className="flex items-center gap-3">
                <div className={`flex-1 ${sizes[size]} bg-gray-200 rounded-full overflow-hidden`}>
                    <div
                        className={`
              ${sizes[size]} ${colors[color]} rounded-full transition-all duration-500
              ${animated ? 'animate-pulse' : ''}
              flex items-center justify-center
            `}
                        style={{
                            width: `${percentage}%`,
                            ...(striped && { backgroundImage: 'linear-gradient(45deg, rgba(255,255,255,.15) 25%, transparent 25%, transparent 50%, rgba(255,255,255,.15) 50%, rgba(255,255,255,.15) 75%, transparent 75%, transparent)', backgroundSize: '1rem 1rem' })
                        }}
                    >
                        {showLabel && labelPosition === 'inside' && size !== 'xs' && size !== 'sm' && (
                            <span className="text-xs text-white font-medium">{Math.round(percentage)}%</span>
                        )}
                    </div>
                </div>
                {showLabel && labelPosition === 'outside' && (
                    <span className="text-sm font-medium text-gray-700 min-w-[3rem]">
                        {Math.round(percentage)}%
                    </span>
                )}
            </div>
        </div>
    );
};
