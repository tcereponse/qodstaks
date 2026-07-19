import { useInteraction } from '../../Level5_EndUser/engine/bindings/InteractionProvider.tsx';

type CanvasInteraction = {
  action: 'openUrl' | 'navigate' | 'showNotification';
  payload: string;
};

export const useInteractionEngine = () => {
  const { openUrl, navigate, showNotification } = useInteraction();

  const handleInteraction = (interaction: CanvasInteraction) => {
    switch (interaction.action) {
      case 'openUrl':
        openUrl(interaction.payload);
        break;
      case 'navigate':
        navigate(interaction.payload);
        break;
      case 'showNotification':
        showNotification(interaction.payload);
        break;
      default:
        console.warn(`Unknown interaction action: ${interaction.action}`);
    }
  };

  return { handleInteraction };
};