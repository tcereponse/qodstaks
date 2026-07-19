/**
 * Qodstaks Generic Build Engine Configuration Protocol
 * 
 * Ce fichier définit un protocole générique pour la configuration du moteur de build Qodstaks.
 * Il permet de décrire les modules et les étapes de construction de manière abstraite,
 * puis de les mapper à des actions concrètes spécifiques à une stack technologique donnée.
 */

/**
 * Représente un module de build de haut niveau.
 * Ex: 'foundation_infra', 'canvas_engine', 'apps_ui', 'advanced_features'
 */
export type GenericBuildModule = string;

/**
 * Représente une étape granulaire au sein d'un module de build.
 * Chaque étape est conçue pour être LLM-friendly et exécutable de manière atomique.
 */
export type GenericBuildStep = string;

/**
 * Interface pour la définition d'une tâche de build générique.
 * Chaque tâche est associée à un module et une étape, et peut avoir des prérequis.
 */
export interface GenericBuildTask {
  id: string; // Identifiant unique de la tâche (ex: M1.1_Monorepo_Setup)
  module: GenericBuildModule;
  step: GenericBuildStep;
  description: string; // Description de l'objectif de l'étape
  prerequisites?: string[]; // IDs des tâches qui doivent être complétées avant celle-ci
  expectedArtifacts: string[]; // Exemples d'artefacts attendus (fichiers, dossiers, services)
}

/**
 * Définit la structure d'une configuration de stack spécifique.
 * C'est ici que les étapes génériques sont traduites en actions concrètes.
 */
export interface StackConfiguration {
  name: string; // Nom de la stack (ex: 'React Native/TypeScript', 'Python/Django', 'Rust/Actix-web')
  fileStructure: Record<string, string>; // Mapping de chemins génériques vers des chemins spécifiques à la stack
  dependencyManagement: {
    command: string; // Commande pour gérer les dépendances (ex: 'pnpm install', 'pip install', 'cargo add')
    configFile: string; // Fichier de configuration des dépendances (ex: 'package.json', 'requirements.txt', 'Cargo.toml')
    versionRequirements?: string; // Exigences de version spécifiques (ex: '>=9.0.0')
  };
  // Ajoutez d'autres mappings spécifiques à la stack si nécessaire
  databaseMigrationCommand?: string;
  authLibrary?: string;
  apiFramework?: string;
  uiFramework?: string;
}

/**
 * Interface principale pour le protocole de build générique.
 * Elle combine les tâches génériques avec la configuration de la stack cible.
 */
export interface GenericBuildProtocol {
  modules: GenericBuildModule[];
  tasks: GenericBuildTask[];
  stackMappings: Record<string, StackConfiguration>; // Clé: nom de la stack
}

/**
 * Exemple de configuration pour le projet v9canvas_ (React Native/TypeScript).
 * Ceci serait généré dynamiquement ou sélectionné par l'utilisateur.
 */
export const v9CanvasReactNativeStack: StackConfiguration = {
  name: 'React Native/TypeScript',
  fileStructure: {
    'root_package_json': 'package.json',
    'monorepo_config': 'turbo.json',
    'shared_types_dir': 'packages/shared/src/types/',
    'db_schema_file': 'packages/shared/prisma/schema.prisma',
    'mobile_app_dir': 'apps/mobile/',
    'api_gateway_entry': 'services/gateway/src/index.ts',
    'auth_middleware': 'packages/shared/src/auth/middleware.ts',
    'canvas_parser_dir': 'packages/canvas-parser/',
    'mobile_layout_file': 'apps/mobile/app/_layout.tsx',
    'realtime_server_file': 'services/realtime/src/socket-server.ts',
    'stripe_client_file': 'services/payment/src/stripe/client.ts',
    'widget_sdk_dir': 'packages/sdk/',
  },
  dependencyManagement: {
    command: 'pnpm install',
    configFile: 'pnpm-workspace.yaml',
    versionRequirements: '>=9.0.0',
  },
  databaseMigrationCommand: 'prisma migrate dev',
  authLibrary: 'Clerk',
  apiFramework: 'Hono',
  uiFramework: 'NextUI',
};

/**
 * Exemple de configuration pour une stack Python/Django.
 */
export const pythonDjangoStack: StackConfiguration = {
  name: 'Python/Django',
  fileStructure: {
    'root_package_json': 'pyproject.toml', // ou 'requirements.txt'
    'monorepo_config': 'Makefile', // ou scripts shell pour gérer les sous-projets Django
    'shared_types_dir': 'core_app/common/types.py',
    'db_schema_file': 'core_app/models.py', // Modèles Django
    'mobile_app_dir': 'frontend_app/', // Si un frontend JS est intégré
    'api_gateway_entry': 'myproject/urls.py', // Routes principales Django
    'auth_middleware': 'core_app/middleware.py', // Middleware Django
    'canvas_parser_dir': 'core_app/canvas_processor/', // Module Python
    'mobile_layout_file': 'frontend_app/templates/base.html', // Template de base Django
    'realtime_server_file': 'core_app/consumers.py', // Django Channels consumers
    'stripe_client_file': 'core_app/payment/stripe_client.py',
    'widget_sdk_dir': 'core_app/widget_sdk/',
  },
  dependencyManagement: {
    command: 'pip install -r requirements.txt',
    configFile: 'requirements.txt',
  },
  databaseMigrationCommand: 'python manage.py migrate',
  authLibrary: 'Django Auth System',
  apiFramework: 'Django REST Framework',
  uiFramework: 'Django Templates / HTMX / React (via frontend_app)',
};

/**
 * Liste des tâches génériques dérivées de la `demande manus .txt` et `implementation_plan.md`.
 * Ces tâches sont abstraites et seront mappées à la stack cible.
 */
export const genericV9CanvasTasks: GenericBuildTask[] = [
  // Module M0 – Environment Setup
  {
    id: 'M0.1_Project_Environment',
    module: 'foundation_infra',
    step: 'Root Environment',
    description: 'Initialisation des fichiers de configuration racine et variables d\'environnement.',
    expectedArtifacts: ['.env.local', '.prettierrc.json', 'tsconfig.base.json'],
  },

  // Module M1 – Foundation & Infra
  {
    id: 'M1.1_Monorepo_Setup',
    module: 'foundation_infra',
    step: 'Monorepo & Tooling',
    description: 'Initialisation du monorepo et configuration des outils de développement.',
    expectedArtifacts: ['root_package_json', 'pnpm-workspace.yaml', 'turbo.json', 'docker-compose.yml'],
  },
  {
    id: 'M1.2_Shared_Packages',
    module: 'foundation_infra',
    step: 'Shared Packages',
    description: 'Création des packages partagés pour les types, constantes et utilitaires.',
    prerequisites: ['M1.1_Monorepo_Setup'],
    expectedArtifacts: ['shared_types_dir', 'packages/shared/src/constants/index.ts', 'packages/shared/src/utils/index.ts'],
  },
  {
    id: 'M1.3_Pentagon_Architecture',
    module: 'foundation_infra',
    step: 'Pentagon Types',
    description: 'Typage complet des 5 niveaux d\'architecture (Level 1 à 5).',
    prerequisites: ['M1.2_Shared_Packages'],
    expectedArtifacts: [
      'packages/shared/src/architecture/Level1_CentralController/types.ts',
      'packages/shared/src/architecture/Level2_TransmissionNetwork/types.ts',
      'packages/shared/src/architecture/Level3_Substation/types.ts',
      'packages/shared/src/architecture/Level4_Microgrid/types.ts',
      'packages/shared/src/architecture/Level5_EndUser/types.ts',
    ],
  },
  {
    id: 'M1.4_Tiger_LLM_Docs',
    module: 'foundation_infra',
    step: 'LLM Docs Pillars',
    description: 'Documentation structurée pour guider les agents IA (Contrats, Schémas, UI).',
    prerequisites: ['M1.1_Monorepo_Setup'],
    expectedArtifacts: [
      '.tiger/LLMDOC/INTERFACE_CONTRACTS.md',
      '.tiger/LLMDOC/DATA_SCHEMA.md',
      '.tiger/LLMDOC/UI_ATOMIC_CATALOG.md',
      '.tiger/LLMDOC/DECISION_LOG.md',
      '.tiger/LLMDOC/VALIDATION_CHECKLIST.md',
    ],
  },
  {
    id: 'M1.5_Database_MultiTenant',
    module: 'foundation_infra',
    step: 'DB Multi-tenant',
    description: 'Schéma de base de données valide avec isolation RLS (Row Level Security).',
    prerequisites: ['M1.3_Pentagon_Architecture'],
    expectedArtifacts: ['db_schema_file', 'tables tenants, canvasprojects, interactions, policies RLS'],
  },
  {
    id: 'M1.6_Auth_Gateway',
    module: 'foundation_infra',
    step: 'Auth & API Gateway',
    description: 'Authentification intégrée et Gateway API sécurisée.',
    prerequisites: ['M1.5_Database_MultiTenant'],
    expectedArtifacts: ['services/gateway/package.json', 'api_gateway_entry', 'auth_middleware', 'services/gateway/src/routes/canvas.ts', 'services/gateway/src/routes/tenant.ts', 'services/gateway/src/routes/user.ts'],
  },
  {
    id: 'M1.7_Cache_Storage',
    module: 'foundation_infra',
    step: 'Cache & Storage',
    description: 'Clients Cache (Redis) et Storage (R2/S3) configurés.',
    prerequisites: ['M1.6_Auth_Gateway'],
    expectedArtifacts: ['services/media/package.json', 'packages/shared/src/cache/redis.ts', 'services/media/src/storage/r2.ts'],
  },

  // Module M2 – Canvas Engine & Interaction
  {
    id: 'M2.1_Canvas_Parser',
    module: 'canvas_engine',
    step: 'Canvas Parser',
    description: 'Conversion de la spécification JSON en arbre de composants.',
    prerequisites: ['M1.7_Cache_Storage'],
    expectedArtifacts: ['packages/canvas-parser/package.json', 'canvas_parser_dir', 'packages/canvas-parser/src/parser/index.ts', 'packages/canvas-parser/src/types/canvas-spec.ts'],
  },
  {
    id: 'M2.2_Component_Generators',
    module: 'canvas_engine',
    step: 'Generators',
    description: 'Générateurs de composants pour React Native et Web.',
    prerequisites: ['M2.1_Canvas_Parser'],
    expectedArtifacts: ['packages/canvas-parser/src/generators/react-native.tsx', 'packages/canvas-parser/src/generators/web.tsx'],
  },
  {
    id: 'M2.3_Interaction_Mapping',
    module: 'canvas_engine',
    step: 'Interaction Mapping',
    description: 'Mapping des bindings (navigate, openUrl, notification, etc.).',
    prerequisites: ['M2.2_Component_Generators'],
    expectedArtifacts: ['packages/interaction-engine/src/mapper/index.ts', 'packages/interaction-engine/src/bindings/navigation.ts'],
  },
  {
    id: 'M2.4_Interaction_Runtime',
    module: 'canvas_engine',
    step: 'Interaction Runtime',
    description: 'Moteur d\'exécution des interactions avec gestion des conditions.',
    prerequisites: ['M2.3_Interaction_Mapping'],
    expectedArtifacts: ['packages/interaction-engine/src/runtime/executor.ts', 'packages/interaction-engine/src/runtime/conditions.ts'],
  },
  {
    id: 'M2.5_Tenant_Services',
    module: 'canvas_engine',
    step: 'Multi-tenant Services',
    description: 'Gestionnaire de tenants, quotas et monitoring d\'usage.',
    prerequisites: ['M2.4_Interaction_Runtime'],
    expectedArtifacts: ['services/gateway/src/services/tenant-manager.ts', 'services/gateway/src/middleware/tenant-guard.ts'],
  },

  // Module M3 – Product Apps (Mobile & Admin)
  {
    id: 'M3.1_Mobile_Foundation',
    module: 'apps_ui',
    step: 'Mobile Layout & Theme',
    description: 'App mobile Expo fonctionnelle avec Thème NextUI (Glassmorphism).',
    prerequisites: ['M2.5_Tenant_Services'],
    expectedArtifacts: ['apps/mobile/package.json', 'mobile_layout_file', 'apps/mobile/app/(tabs)/_layout.tsx', 'apps/mobile/providers/ThemeProvider.tsx'],
  },
  {
    id: 'M3.2_Mobile_Dashboard',
    module: 'apps_ui',
    step: 'Dashboard Mobile',
    description: 'Interface de gestion des projets et actions rapides.',
    prerequisites: ['M3.1_Mobile_Foundation'],
    expectedArtifacts: ['apps/mobile/app/(tabs)/dashboard/index.tsx', 'apps/mobile/components/dashboard/ProjectGrid.tsx'],
  },
  {
    id: 'M3.3_Mobile_Canvas_Editor',
    module: 'apps_ui',
    step: 'Canvas Editor Mobile',
    description: 'Éditeur visuel intégrant le CanvasRenderer et la Toolbar.',
    prerequisites: ['M3.2_Mobile_Dashboard'],
    expectedArtifacts: ['apps/mobile/app/(tabs)/canvas/[id].tsx', 'apps/mobile/components/canvas/CanvasRenderer.tsx'],
  },
  {
    id: 'M3.4_Mobile_State_Offline',
    module: 'apps_ui',
    step: 'Mobile State & Offline',
    description: 'Gestion du state avec Zustand et file d\'attente de synchro offline.',
    prerequisites: ['M3.3_Mobile_Canvas_Editor'],
    expectedArtifacts: ['apps/mobile/store/canvas.store.ts', 'services/offline/queue.ts'],
  },
  {
    id: 'M3.5_Admin_Dashboard',
    module: 'apps_ui',
    step: 'Admin Interface',
    description: 'Dashboard d\'administration pour la gestion globale (Tenants, Users).',
    prerequisites: ['M3.4_Mobile_State_Offline'],
    expectedArtifacts: ['apps/admin/package.json', 'apps/admin/app/_layout.tsx', 'apps/admin/app/dashboard.tsx'],
  },

  // Module M4 – Advanced Features & SDK
  {
    id: 'M4.1_Realtime_WebSockets',
    module: 'advanced_features',
    step: 'WebSocket Core',
    description: 'Serveur WebSockets pour la collaboration en direct (Curseurs, Sync).',
    prerequisites: ['M3.5_Admin_Dashboard'],
    expectedArtifacts: ['services/realtime/package.json', 'realtime_server_file', 'services/realtime/src/channels/canvas.ts'],
  },
  {
    id: 'M4.2_Push_Notifications',
    module: 'advanced_features',
    step: 'Push Notifications',
    description: 'Système de notifications multi-canal (Expo, Email, Discord).',
    prerequisites: ['M4.1_Realtime_WebSockets'],
    expectedArtifacts: ['apps/mobile/services/notifications/expo.ts', 'services/notification/src/dispatchers/push.ts'],
  },
  {
    id: 'M4.3_Stripe_Payments',
    module: 'advanced_features',
    step: 'Stripe Payments',
    description: 'Intégration complète des paiements et abonnements.',
    prerequisites: ['M4.2_Push_Notifications'],
    expectedArtifacts: ['stripe_client_file', 'services/payment/src/stripe/webhooks.ts', 'apps/mobile/app/(tabs)/profile/billing.tsx'],
  },
  {
    id: 'M4.4_Media_AI_Services',
    module: 'advanced_features',
    step: 'Media Services',
    description: 'Services de transcription (Whisper) et d\'optimisation media.',
    prerequisites: ['M4.3_Stripe_Payments'],
    expectedArtifacts: ['services/media/src/transcription/whisper.ts', 'services/media/src/optimizer/image.ts'],
  },
  {
    id: 'M4.5_Widget_SDK',
    module: 'advanced_features',
    step: 'Widget SDK',
    description: 'Package permettant d\'intégrer le Canvas dans des sites tiers.',
    prerequisites: ['M4.4_Media_AI_Services'],
    expectedArtifacts: ['widget_sdk_dir', 'packages/sdk/src/CanvasEmbed.tsx'],
  },
];

// Le protocole complet pour v9canvas_ avec la stack React Native/TypeScript
export const v9CanvasBuildProtocol: GenericBuildProtocol = {
  modules: ['foundation_infra', 'canvas_engine', 'apps_ui', 'advanced_features'],
  tasks: genericV9CanvasTasks,
  stackMappings: {
    'react-native-typescript': v9CanvasReactNativeStack,
    'python-django': pythonDjangoStack,
    // D'autres stacks (Rust/Actix-web, Go/Gin) seraient ajoutées ici
  },
};
