import React, { useState } from 'react';

interface ProductCardProps {
    id: string;
    name: string;
    price: number;
    originalPrice?: number;
    image: string;
    rating?: number;
    reviewCount?: number;
    badge?: 'new' | 'sale' | 'bestseller';
    inStock?: boolean;
    onAddToCart?: (id: string) => void;
    onAddToWishlist?: (id: string) => void;
    onQuickView?: (id: string) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
    id,
    name,
    price,
    originalPrice,
    image,
    rating = 0,
    reviewCount = 0,
    badge,
    inStock = true,
    onAddToCart,
    onAddToWishlist,
    onQuickView,
}) => {
    const [isHovered, setIsHovered] = useState(false);
    const [isWishlisted, setIsWishlisted] = useState(false);

    const discount = originalPrice ? Math.round((1 - price / originalPrice) * 100) : 0;

    const badges = {
        new: { bg: 'bg-green-500', text: 'NEW' },
        sale: { bg: 'bg-red-500', text: `${discount}% OFF` },
        bestseller: { bg: 'bg-yellow-500', text: 'BESTSELLER' },
    };

    return (
        <div
            className="group relative bg-white rounded-xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
        >
            {/* Image Container */}
            <div className="relative aspect-square overflow-hidden bg-gray-100">
                <img
                    src={image}
                    alt={name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                />

                {/* Badge */}
                {badge && (
                    <span className={`absolute top-3 left-3 px-3 py-1 text-xs font-bold text-white rounded-full ${badges[badge].bg}`}>
                        {badges[badge].text}
                    </span>
                )}

                {/* Wishlist Button */}
                <button
                    onClick={() => {
                        setIsWishlisted(!isWishlisted);
                        onAddToWishlist?.(id);
                    }}
                    className="absolute top-3 right-3 p-2 bg-white rounded-full shadow-md hover:scale-110 transition-transform"
                >
                    <svg
                        className={`w-5 h-5 ${isWishlisted ? 'text-red-500 fill-current' : 'text-gray-400'}`}
                        fill={isWishlisted ? 'currentColor' : 'none'}
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                    >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                    </svg>
                </button>

                {/* Quick Actions (visible on hover) */}
                <div className={`
          absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/60 to-transparent
          transform transition-all duration-300
          ${isHovered ? 'translate-y-0 opacity-100' : 'translate-y-full opacity-0'}
        `}>
                    <div className="flex gap-2">
                        <button
                            onClick={() => onQuickView?.(id)}
                            className="flex-1 py-2 bg-white text-gray-900 rounded-lg font-medium text-sm hover:bg-gray-100 transition-colors"
                        >
                            Quick View
                        </button>
                        <button
                            onClick={() => onAddToCart?.(id)}
                            disabled={!inStock}
                            className="flex-1 py-2 bg-blue-600 text-white rounded-lg font-medium text-sm hover:bg-blue-700 transition-colors disabled:opacity-50"
                        >
                            {inStock ? 'Add to Cart' : 'Out of Stock'}
                        </button>
                    </div>
                </div>
            </div>

            {/* Content */}
            <div className="p-4">
                {/* Rating */}
                {rating > 0 && (
                    <div className="flex items-center gap-1 mb-2">
                        {[...Array(5)].map((_, i) => (
                            <svg
                                key={i}
                                className={`w-4 h-4 ${i < Math.floor(rating) ? 'text-yellow-400' : 'text-gray-300'}`}
                                fill="currentColor"
                                viewBox="0 0 20 20"
                            >
                                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                            </svg>
                        ))}
                        <span className="text-xs text-gray-500 ml-1">({reviewCount})</span>
                    </div>
                )}

                {/* Name */}
                <h3 className="font-medium text-gray-900 mb-2 line-clamp-2 hover:text-blue-600 transition-colors cursor-pointer">
                    {name}
                </h3>

                {/* Price */}
                <div className="flex items-baseline gap-2">
                    <span className="text-lg font-bold text-gray-900">${price.toFixed(2)}</span>
                    {originalPrice && (
                        <span className="text-sm text-gray-500 line-through">${originalPrice.toFixed(2)}</span>
                    )}
                </div>
            </div>
        </div>
    );
};
