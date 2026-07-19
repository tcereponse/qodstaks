import React from 'react';
import { Button } from '@heroui/react';
import { motion } from 'framer-motion';
import { useInteractionEngine } from '../bindings/InteractionEngine.tsx';
import { CanvasNode } from '../../data/canvas.data.ts';

interface CanvasRendererProps {
  canvasData: CanvasNode[];
}

export const CanvasRenderer: React.FC<CanvasRendererProps> = ({ canvasData }) => {
  const { handleInteraction } = useInteractionEngine();

  const renderNode = (node: CanvasNode) => {
    const { id, type, content, style, className = '', children, interactions } = node;

    const baseClasses = 'animate-fade-in';
    const combinedClassName = `${baseClasses} ${className}`.trim();

    const handleClick = () => {
      if (interactions?.onClick) {
        handleInteraction(interactions.onClick);
      }
    };

    const commonProps = {
      key: id,
      style,
      className: combinedClassName,
      onClick: interactions?.onClick ? handleClick : undefined,
    };

    switch (type) {
      case 'container':
        return (
          <motion.div
            {...commonProps}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className={`${combinedClassName} rounded-2xl bg-background/80 backdrop-blur-xl border border-white/10 p-6`}
          >
            {children?.map(renderNode)}
          </motion.div>
        );

      case 'button':
        return (
          <Button
            {...commonProps}
            variant="shadow"
            color="primary"
            className={`${combinedClassName} backdrop-blur-md font-semibold`}
            onPress={handleClick}
          >
            {content}
          </Button>
        );

      case 'text':
        return (
          <motion.p
            {...commonProps}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.7 }}
            className={`${combinedClassName} text-foreground`}
          >
            {content}
          </motion.p>
        );

      case 'image':
        return (
          <motion.img
            {...commonProps}
            src={content}
            alt="Canvas image"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6 }}
            className={`${combinedClassName} rounded-lg`}
          />
        );

      default:
        console.warn(`Unknown node type: ${type}`);
        return null;
    }
  };

  return (
    <div className="container mx-auto px-4 py-12 max-w-6xl">
      {canvasData.map(renderNode)}
    </div>
  );
};