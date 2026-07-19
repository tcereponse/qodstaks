import React, { useState } from 'react';

type AvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
type AvatarStatus = 'online' | 'offline' | 'busy' | 'away';

interface AvatarProps {
    src?: string;
    alt?: string;
    name?: string;
    size?: AvatarSize;
    status?: AvatarStatus;
    bordered?: boolean;
    squared?: boolean;
}

export const Avatar: React.FC<AvatarProps> = ({
    src,
    alt = 'Avatar',
    name,
    size = 'md',
    status,
    bordered = false,
    squared = false,
}) => {
    const [imgError, setImgError] = useState(false);

    const sizes: Record<AvatarSize, { container: string; text: string; status: string }> = {
        xs: { container: 'w-6 h-6', text: 'text-xs', status: 'w-2 h-2' },
        sm: { container: 'w-8 h-8', text: 'text-sm', status: 'w-2.5 h-2.5' },
        md: { container: 'w-10 h-10', text: 'text-base', status: 'w-3 h-3' },
        lg: { container: 'w-12 h-12', text: 'text-lg', status: 'w-3.5 h-3.5' },
        xl: { container: 'w-16 h-16', text: 'text-xl', status: 'w-4 h-4' },
        '2xl': { container: 'w-20 h-20', text: 'text-2xl', status: 'w-5 h-5' },
    };

    const statusColors: Record<AvatarStatus, string> = {
        online: 'bg-green-500',
        offline: 'bg-gray-400',
        busy: 'bg-red-500',
        away: 'bg-yellow-500',
    };

    const getInitials = (name: string) => {
        return name
            .split(' ')
            .map(word => word[0])
            .join('')
            .toUpperCase()
            .slice(0, 2);
    };

    const bgColors = [
        'bg-blue-500', 'bg-green-500', 'bg-yellow-500', 'bg-red-500',
        'bg-purple-500', 'bg-pink-500', 'bg-indigo-500', 'bg-teal-500'
    ];

    const getBgColor = (name?: string) => {
        if (!name) return bgColors[0];
        const index = name.charCodeAt(0) % bgColors.length;
        return bgColors[index];
    };

    return (
        <div className="relative inline-block">
            <div className={`
        ${sizes[size].container}
        ${squared ? 'rounded-lg' : 'rounded-full'}
        ${bordered ? 'ring-2 ring-white ring-offset-2' : ''}
        overflow-hidden flex items-center justify-center
        ${(!src || imgError) ? getBgColor(name) : 'bg-gray-200'}
      `}>
                {src && !imgError ? (
                    <img
                        src={src}
                        alt={alt}
                        className="w-full h-full object-cover"
                        onError={() => setImgError(true)}
                    />
                ) : name ? (
                    <span className={`font-medium text-white ${sizes[size].text}`}>
                        {getInitials(name)}
                    </span>
                ) : (
                    <svg className="w-3/4 h-3/4 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                    </svg>
                )}
            </div>
            {status && (
                <span className={`
          absolute bottom-0 right-0
          ${sizes[size].status}
          ${statusColors[status]}
          rounded-full ring-2 ring-white
        `} />
            )}
        </div>
    );
};
