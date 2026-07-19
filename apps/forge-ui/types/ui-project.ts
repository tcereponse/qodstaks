// Types pour l'espace UI/UX (Retrofit)

export interface UiProject {
  id: string;
  retrofitProjectId: string;
  name: string;
  stack?: string; // Ajouté pour la sélection de stack
  pages: UiPage[];
  assets: UiAsset[];
  stylePalette?: StylePalette;
  createdAt: string;
  updatedAt: string;
}

export interface StylePalette {
  colors: Record<string, string>; // ex: { primary: '#3182ce', bg: '#fff' }
  fonts: Record<string, string>; // ex: { heading: 'Inter', body: 'Arial' }
  borderRadius?: number;
  [key: string]: any;
}

export interface ComponentNode {
  id: string;
  name?: string;
  type: string;
  props: Record<string, any>;
  styles?: Record<string, any>; // ex: { color: 'primary', fontSize: 18 }
  interactions?: ComponentInteraction[]; // Actions Bubble-like
  children?: ComponentNode[];
}

export type Trigger =
  | 'onClick'
  | 'onPress'
  | 'onSubmit'
  | 'onChange'
  | 'onInput'
  | 'onFocus'
  | 'onBlur'
  | 'onHover'
  | 'onMount'
  | 'onUnmount'
  | 'onVisible'
  | 'onRowClick'
  | 'onRowAction'
  | 'onTabChange'
  | 'onSelect'
  | 'onDrop'
  | 'onResize'
  | 'onLoad';

export type LogicBindingType =
  | 'navigate'        // route interne / page
  | 'openUrl'         // URL externe
  | 'openModal'
  | 'openDrawer'
  | 'openDropdown'
  | 'openLightbox'
  | 'callAction'      // appel métier backend / fonction
  | 'submitForm'
  | 'validateForm'
  | 'resetForm'
  | 'fetchData'
  | 'mutateData'
  | 'download'
  | 'upload'
  | 'toggleState'
  | 'updateStore'
  | 'setFilter'
  | 'setSort'
  | 'setPagination'
  | 'showNotification'
  | 'copyToClipboard'
  | 'share'
  | 'playMedia'
  | 'pauseMedia'
  | 'scrollTo'
  | 'animate'
  | 'authLogin'
  | 'authLogout'
  | 'authSignup'
  | 'authForgotPassword';

export interface ComponentInteraction {
  trigger: Trigger;
  binding: LogicBindingType;
  target?: string;
  config?: Record<string, any>;
}

export interface UiPage {
  id: string;
  name: string;
  routePath: string;
  rootNodes: ComponentNode[];
  meta?: Record<string, any>; // prompt, docs, etc.
}

export interface UiAsset {
  id: string;
  type: 'image' | 'video' | 'doc';
  name: string;
  url: string;
  meta?: Record<string, any>;
}
