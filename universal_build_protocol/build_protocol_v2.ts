/**
 * v9canvas_ Build Protocol v2
 * 
 * Ce fichier définit les modules et étapes de construction pour le projet v9canvas_.
 * Il permet de découper le "Plan Nucléaire" en unités de travail gérables (LLM-friendly).
 */

export type BuildModule = 'foundation_infra' | 'canvas_engine' | 'apps_ui' | 'advanced_features';

export enum FoundationInfraStep {
  MonorepoSetup = 'M1.1_Monorepo_Setup',
  SharedPackages = 'M1.2_Shared_Packages',
  PentagonArchitecture = 'M1.3_Pentagon_Architecture',
  TigerLLMDocs = 'M1.4_Tiger_LLM_Docs',
  DatabaseMultiTenant = 'M1.5_Database_MultiTenant',
  AuthGateway = 'M1.6_Auth_Gateway',
  CacheStorage = 'M1.7_Cache_Storage'
}

export enum CanvasEngineStep {
  CanvasParser = 'M2.1_Canvas_Parser',
  ComponentGenerators = 'M2.2_Component_Generators',
  InteractionMapping = 'M2.3_Interaction_Mapping',
  InteractionRuntime = 'M2.4_Interaction_Runtime',
  TenantServices = 'M2.5_Tenant_Services'
}

export enum AppsUiStep {
  MobileFoundation = 'M3.1_Mobile_Foundation',
  MobileDashboard = 'M3.2_Mobile_Dashboard',
  MobileCanvasEditor = 'M3.3_Mobile_Canvas_Editor',
  MobileStateOffline = 'M3.4_Mobile_State_Offline',
  AdminDashboard = 'M3.5_Admin_Dashboard'
}

export enum AdvancedFeaturesStep {
  RealtimeWebSockets = 'M4.1_Realtime_WebSockets',
  PushNotifications = 'M4.2_Push_Notifications',
  StripePayments = 'M4.3_Stripe_Payments',
  MediaAIServices = 'M4.4_Media_AI_Services',
  WidgetSDK = 'M4.5_Widget_SDK'
}

export interface BuildJob {
  id: string;
  module: BuildModule;
  currentStep: string;
  status: 'pending' | 'in_progress' | 'completed' | 'failed';
  progress: number; // 0 to 100
  artifacts: string[]; // List of generated file paths
}

/**
 * Configuration du protocole de build pour Qodstaks
 */
export const BuildProtocolConfig = {
  maxTokensPerStep: 8192,
  concurrencyLimit: 1, // Une seule étape à la fois pour garantir la cohérence
  validationRequired: true,
  isolationLevel: 'strict'
};
