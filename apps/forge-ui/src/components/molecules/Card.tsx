import React from 'react';
import { Card as NextUICard, CardHeader as NextUICardHeader, CardBody as NextUICardBody, CardFooter as NextUICardFooter, Image } from "@nextui-org/react";

interface CardProps {
    children: React.ReactNode;
    variant?: 'elevated' | 'outlined' | 'filled';
    padding?: 'none' | 'sm' | 'md' | 'lg';
    hoverable?: boolean;
    clickable?: boolean;
    onClick?: () => void;
    className?: string;
    style?: React.CSSProperties;
}

interface CardHeaderProps {
    children: React.ReactNode;
    action?: React.ReactNode;
}

interface CardMediaProps {
    src: string;
    alt?: string;
    height?: string;
    overlay?: React.ReactNode;
}

interface CardBodyProps {
    children: React.ReactNode;
}

interface CardFooterProps {
    children: React.ReactNode;
    divider?: boolean;
}

export const Card: React.FC<CardProps> & {
    Header: React.FC<CardHeaderProps>;
    Media: React.FC<CardMediaProps>;
    Body: React.FC<CardBodyProps>;
    Footer: React.FC<CardFooterProps>;
} = ({
    children,
    variant = 'elevated',
    padding = 'md',
    hoverable = false,
    clickable = false,
    onClick,
    className = '',
    style,
}) => {
        const shadowMap = {
            elevated: "md",
            outlined: "none",
            filled: "sm"
        } as const;

        const paddingMap = {
            none: "p-0",
            sm: "p-2",
            md: "p-4",
            lg: "p-6"
        };

        return (
            <NextUICard
                isHoverable={hoverable}
                isPressable={clickable}
                onPress={clickable ? onClick as any : undefined}
                shadow={shadowMap[variant]}
                className={`${variant === 'outlined' ? 'border border-divider' : ''} ${paddingMap[padding]} ${className}`}
                style={style as any}
            >
                {children}
            </NextUICard>
        );
    };

Card.Header = ({ children, action }) => (
    <NextUICardHeader className="flex gap-3 justify-between">
        <div className="flex flex-col font-bold text-lg">{children}</div>
        {action && <div>{action}</div>}
    </NextUICardHeader>
);

Card.Media = ({ src, alt = '', height = 'h-48', overlay }) => (
    <div className={`relative ${height} w-full overflow-hidden`}>
        <Image
            removeWrapper
            alt={alt}
            className="z-0 w-full h-full object-cover"
            src={src}
        />
        {overlay && (
            <div className="absolute inset-0 bg-black/40 z-10 flex items-center justify-center">
                {overlay}
            </div>
        )}
    </div>
);

Card.Body = ({ children }) => (
    <NextUICardBody>
        {children}
    </NextUICardBody>
);

Card.Footer = ({ children, divider = true }) => (
    <NextUICardFooter className={divider ? "border-t border-divider text-small" : "text-small"}>
        {children}
    </NextUICardFooter>
);
