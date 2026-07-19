import React from 'react';
import { Button as NextUIButton, ButtonProps as NextUIButtonProps } from "@nextui-org/react";

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'success';
export type ButtonSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

export interface ButtonProps extends Omit<NextUIButtonProps, 'variant' | 'color' | 'size'> {
    variant?: ButtonVariant;
    size?: ButtonSize;
    leftIcon?: React.ReactNode;
    rightIcon?: React.ReactNode;
    fullWidth?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
    children,
    variant = 'primary',
    size = 'md',
    isLoading = false,
    leftIcon,
    rightIcon,
    fullWidth = false,
    disabled,
    className = '',
    ...props
}) => {
    // Map custom size to NextUI size
    const sizeMap: Record<ButtonSize, "sm" | "md" | "lg"> = {
        xs: "sm",
        sm: "sm",
        md: "md",
        lg: "lg",
        xl: "lg",
    };

    // Map custom variant to NextUI color and variant
    const variantConfig: Record<ButtonVariant, { color: NextUIButtonProps["color"], variant: NextUIButtonProps["variant"] }> = {
        primary: { color: "primary", variant: "shadow" },
        secondary: { color: "secondary", variant: "flat" },
        outline: { color: "primary", variant: "bordered" },
        ghost: { color: "default", variant: "light" },
        danger: { color: "danger", variant: "shadow" },
        success: { color: "success", variant: "shadow" },
    };

    const conf = variantConfig[variant];

    return (
        <NextUIButton
            color={conf.color}
            variant={conf.variant}
            size={sizeMap[size]}
            isLoading={isLoading}
            isDisabled={disabled || isLoading}
            startContent={leftIcon}
            endContent={rightIcon}
            fullWidth={fullWidth}
            className={className || ''}
            {...props}
        >
            {children}
        </NextUIButton>
    );
};
