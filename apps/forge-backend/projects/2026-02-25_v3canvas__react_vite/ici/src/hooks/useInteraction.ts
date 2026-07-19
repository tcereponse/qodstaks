import { InteractionEngine } from '@/lib/InteractionEngine';

export function useInteraction() {
  return {
    executeInteraction: (binding: string, target: string, payload?: any) => {
      InteractionEngine.execute(binding, target, payload);
    }
  };
}
