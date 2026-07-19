import React from 'react';
import { Button } from '@/components/ui/button';
import clsx from 'clsx';
import { useInteraction } from '@/hooks/useInteraction';

export interface CanvasButtonProps {
  children: React.ReactNode;
  styles: {
    backgroundColor: string;
    color: string;
    fontSize: string;
    fontWeight: string;
    textAlign: string;
    padding: string;
    margin: string;
    borderRadius: string;
    width: string;
    height: string;
    position: 'absolute' | 'relative' | 'fixed';
    top: string;
    left: string;
    zIndex: number;
    opacity: number;
    boxShadow: string;
    backdropFilter: string;
    background: string;
  };
  interactions?: Array<{
    trigger: string;
    binding: string;
    target: string;
  }>;
}

export const CanvasButton: React.FC<CanvasButtonProps> = ({
  children,
  styles,
  interactions = []
}) => {
  const { executeInteraction } = useInteraction();

  const handleClick = () => {
    const clickInteraction = interactions.find(i => i.trigger === 'onClick');
    if (clickInteraction) {
      executeInteraction(clickInteraction.binding, clickInteraction.target);
    }
  };

  return (
    <Button
      variant="ghost"
      className={clsx(
        'glass-effect',
        styles.position === 'absolute' && 'absolute',
        styles.position === 'fixed' && 'fixed'
      )}
      style={{
        backgroundColor: styles.backgroundColor,
        color: styles.color,
        fontSize: styles.fontSize,
        fontWeight: styles.fontWeight,
        textAlign: styles.textAlign as any,
        padding: styles.padding,
        margin: styles.margin,
        borderRadius: styles.borderRadius,
        width: styles.width,
        height: styles.height,
        position: styles.position,
        top: styles.top,
        left: styles.left,
        zIndex: styles.zIndex,
        opacity: styles.opacity,
        boxShadow: styles.boxShadow,
        backdropFilter: styles.backdropFilter,
        background: styles.background
      }}
      onClick={handleClick}
    >
      {children}
    </Button>
  );
};
