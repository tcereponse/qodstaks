# DEV_GUIDE.md - Guide d'Implémentation Technique Avancé

## 📋 Table des Matières
1. [Installation & Configuration](#installation--configuration)
2. [Standards de Code](#standards-de-code)
3. [Architecture Pentagon](#architecture-pentagon)
4. [Gestion des Skills](#gestion-des-skills)
5. [Déploiement & CI/CD](#déploiement--cicd)
6. [Bonnes Pratiques](#bonnes-pratiques)

---

## 1. Installation & Configuration

### Prérequis Système
```bash
# Vérification des prérequis
node --version  # >= 18.0.0
pnpm --version  # >= 8.0.0
git --version   # >= 2.30.0
```

### Installation Initiale
```bash
# Clone du repository
git clone <repository-url>
cd tiger-road-50

# Installation des dépendances
pnpm install

# Configuration de l'environnement
cp .env.example .env.local
# Éditer .env.local avec vos clés API

# Vérification de l'installation
pnpm type-check  # Validation TypeScript
pnpm lint        # Vérification ESLint
pnpm test        # Tests unitaires
```

### Scripts Disponibles
```json
{
  "scripts": {
    "dev": "next dev",                    // Développement local
    "build": "next build",                // Build de production
    "start": "next start",                // Production locale
    "type-check": "tsc --noEmit",         // Vérification TypeScript
    "lint": "eslint . --ext ts,tsx",      // Linting
    "lint:fix": "eslint . --ext ts,tsx --fix",
    "test": "jest",                       // Tests unitaires
    "test:watch": "jest --watch",
    "test:coverage": "jest --coverage",
    "storybook": "storybook dev -p 6006", // Composants UI
    "build-storybook": "storybook build"
  }
}
```

---

## 2. Standards de Code

### TypeScript Strict Mode
```typescript
// tsconfig.json - Configuration stricte
{
  "compilerOptions": {
    "strict": true,
    "noImplicitAny": true,
    "strictNullChecks": true,
    "strictFunctionTypes": true,
    "strictBindCallApply": true,
    "noImplicitThis": true,
    "alwaysStrict": true,
    "exactOptionalPropertyTypes": true,
    "noUncheckedIndexedAccess": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true
  }
}
```

### Conventions de Nommage

#### Fichiers & Répertoires
```
✅ CORRECT                          ❌ INCORRECT
src/Level1_CentralController/       src/level1/central-controller/
UserSession.ts                      user-session.ts
CTAPrimary.tsx                      cta-primary.tsx
useProgressTracking.ts              useProgressTrackingHook.ts
```

#### Variables & Fonctions
```typescript
// Interfaces/Types - PascalCase avec préfixe I/T
interface IUserSession {}
type TProgressState = {}

// Classes - PascalCase
class ConversionEngine {}

// Constantes - UPPER_SNAKE_CASE
const MAX_RETRY_ATTEMPTS = 3
const API_ENDPOINTS = { ... }

// Fonctions - camelCase
function calculateProgressPercentage() {}
const formatCurrencyValue = () => {}

// Variables - camelCase
let currentSessionId: string
const userPreferences = {}
```

#### Composants React
```typescript
// Composants principaux - PascalCase
export const WelcomeDashboard: React.FC<IWelcomeDashboardProps> = () => {}

// Composants enfants - préfixe avec parent
export const DashboardHeader = () => {}
export const DashboardProgressBar = () => {}

// Hooks personnalisés - usePascalCase
export const useProgressTracking = () => {}
export const usePlatformDetection = () => {}
```

### Structure des Fichiers
```typescript
// 1. Imports (groupés et triés)
import React from 'react'
import { useRouter } from 'next/router'

// Types externes
import type { IUserSession } from '@/types'

// Utilitaires
import { formatCurrency } from '@/utils'
import { useProgressTracking } from '@/hooks'

// Composants
import { ProgressBar } from '@/components'

// 2. Types/Interfaces locales
interface IComponentProps {
  sessionId: string
  onComplete?: () => void
}

// 3. Constantes
const DEFAULT_PROGRESS = 0
const ANIMATION_DURATION = 300

// 4. Composant principal
export const MyComponent: React.FC<IComponentProps> = ({
  sessionId,
  onComplete
}) => {
  // 5. Hooks (dans l'ordre)
  const router = useRouter()
  const { progress, updateProgress } = useProgressTracking(sessionId)
  
  // 6. Handlers
  const handleClick = useCallback(() => {
    updateProgress()
    onComplete?.()
  }, [updateProgress, onComplete])
  
  // 7. Effets
  useEffect(() => {
    // Initialisation
  }, [])
  
  // 8. Rendu
  return (
    <div>
      <ProgressBar value={progress} />
    </div>
  )
}

// 9. Props par défaut
MyComponent.defaultProps = {
  onComplete: () => {}
}

// 10. Export (si nécessaire)
export default MyComponent
```

---

## 3. Architecture Pentagon

### Principes Fondamentaux
1. **Unidirectionnalité** : Le flux de données descend toujours Central → EndUser
2. **Encapsulation** : Chaque niveau expose une API claire et limitée
3. **Responsabilité Unique** : Chaque module a un seul rôle bien défini
4. **Testabilité** : Toute logique métier doit être testable unitairement

### Level 1: Central (Gateway)

#### Création d'un nouveau Gateway
```typescript
// src/Level1_CentralController/NewGateway.ts
import { EventBus } from '@/Level2_TransmissionNetwork/EventBus'
import { SecurityLayer } from './SecurityLayer'

export class NewGateway {
  private securityLayer: SecurityLayer
  private eventBus: EventBus
  
  constructor() {
    this.securityLayer = new SecurityLayer()
    this.eventBus = EventBus.getInstance()
  }
  
  // Pattern: Méthode publique unique par responsabilité
  public async processRequest(request: IRequest): Promise<IResponse> {
    // 1. Validation de sécurité
    await this.securityLayer.validate(request)
    
    // 2. Transformation
    const processed = this.transformRequest(request)
    
    // 3. Publication d'événement
    this.eventBus.publish('gateway:request-processed', {
      requestId: request.id,
      timestamp: Date.now()
    })
    
    // 4. Retour de réponse
    return this.createResponse(processed)
  }
  
  // Pattern: Méthodes privées pour la logique interne
  private transformRequest(request: IRequest): IProcessedRequest {
    // Logique de transformation
  }
  
  private createResponse(data: IProcessedRequest): IResponse {
    // Construction de réponse
  }
}
```

### Level 2: Transmission (Events)

#### Ajout d'un nouvel Event Handler
```typescript
// src/Level2_TransmissionNetwork/NewEventHandler.ts
import { EventBus } from './EventBus'

export class NewEventHandler {
  private eventBus: EventBus
  
  constructor() {
    this.eventBus = EventBus.getInstance()
    this.registerHandlers()
  }
  
  private registerHandlers(): void {
    // Pattern: Un handler par événement
    this.eventBus.subscribe('user:progress-updated', this.handleProgressUpdate)
    this.eventBus.subscribe('system:error', this.handleSystemError)
  }
  
  // Pattern: Handler avec signature standard
  private handleProgressUpdate = async (payload: IProgressPayload): Promise<void> => {
    try {
      // 1. Validation
      this.validatePayload(payload)
      
      // 2. Traitement
      await this.processProgressUpdate(payload)
      
      // 3. Publication d'événement de succès
      this.eventBus.publish('handler:progress-processed', {
        sessionId: payload.sessionId,
        success: true
      })
    } catch (error) {
      // 4. Gestion d'erreur standardisée
      this.handleError(error, payload)
    }
  }
  
  private validatePayload(payload: IProgressPayload): void {
    // Validation avec Zod ou class-validator
  }
}
```

### Level 3: Substation (Logic)

#### Création d'un nouveau Service
```typescript
// src/Level3_Substation/NewService.ts
import { injectable, inject } from 'inversify'
import { IProgressState } from '@/types'
import { ValidationService } from './ValidationService'

@injectable()
export class NewService {
  constructor(
    @inject(ValidationService) private validationService: ValidationService
  ) {}
  
  // Pattern: Méthode publique avec validation et transformation
  public async executeBusinessLogic(
    input: IBusinessInput
  ): Promise<IBusinessOutput> {
    // 1. Validation d'entrée
    await this.validationService.validate(input)
    
    // 2. Exécution de la logique métier
    const result = await this.calculateBusinessLogic(input)
    
    // 3. Transformation de sortie
    return this.formatOutput(result)
  }
  
  // Pattern: Logique purement fonctionnelle
  private calculateBusinessLogic(input: IBusinessInput): IBusinessResult {
    // Sans effets de bord, testable unitairement
    return {
      value: input.amount * input.rate,
      timestamp: Date.now()
    }
  }
  
  // Pattern: Formatage de réponse
  private formatOutput(result: IBusinessResult): IBusinessOutput {
    return {
      success: true,
      data: result,
      metadata: {
        processedAt: new Date().toISOString(),
        version: '1.0.0'
      }
    }
  }
}
```

### Level 4: Microgrid (Data)

#### Création d'un nouvel Atom
```typescript
// src/Level4_Microgrid/NewAtom.ts
import { atom } from 'jotai'
import { atomWithStorage } from 'jotai/utils'

// Pattern: Atom de base avec validation
export const newAtom = atom<IAtomState>({
  value: 0,
  status: 'idle',
  lastUpdated: null
})

// Pattern: Atom dérivé (computed)
export const derivedAtom = atom(
  (get) => {
    const state = get(newAtom)
    return state.value * 100
  }
)

// Pattern: Atom avec persistence
export const persistentAtom = atomWithStorage<IAtomState>(
  'new-atom-key',
  { value: 0, status: 'idle', lastUpdated: null },
  {
    // Stratégie de sérialisation
    serialize: (state) => JSON.stringify(state),
    deserialize: (str) => JSON.parse(str),
    
    // Options de stockage
    storage: {
      getItem: (key) => localStorage.getItem(key),
      setItem: (key, value) => localStorage.setItem(key, value),
      removeItem: (key) => localStorage.removeItem(key)
    }
  }
)

// Pattern: Atom avec actions
export const newAtomWithActions = atom(
  (get) => get(newAtom),
  (get, set, action: IAtomAction) => {
    const current = get(newAtom)
    
    switch (action.type) {
      case 'INCREMENT':
        set(newAtom, {
          ...current,
          value: current.value + 1,
          lastUpdated: new Date()
        })
        break
        
      case 'RESET':
        set(newAtom, {
          value: 0,
          status: 'idle',
          lastUpdated: new Date()
        })
        break
    }
  }
)
```

### Level 5: EndUser (State)

#### Création d'un nouveau Composant
```typescript
// src/Level5_EndUser/NewComponent.tsx
import React, { memo, useCallback } from 'react'
import { useAtom } from 'jotai'
import { newAtomWithActions } from '@/Level4_Microgrid/NewAtom'

// Pattern: Props interface avec documentation
interface INewComponentProps {
  /** ID unique de la session utilisateur */
  sessionId: string
  
  /** Callback appelé lors de la complétion */
  onComplete?: (result: ICompletionResult) => void
  
  /** Mode d'affichage (light/dark) */
  mode?: 'light' | 'dark'
}

// Pattern: Composant mémoïsé avec props bien définies
export const NewComponent: React.FC<INewComponentProps> = memo(({
  sessionId,
  onComplete,
  mode = 'light'
}) => {
  // Pattern: Hooks en haut du composant
  const [state, dispatch] = useAtom(newAtomWithActions)
  const [isLoading, setIsLoading] = React.useState(false)
  
  // Pattern: Handlers mémoïsés
  const handleClick = useCallback(async () => {
    setIsLoading(true)
    
    try {
      // 1. Dispatch d'action
      dispatch({ type: 'INCREMENT' })
      
      // 2. Appel de callback
      onComplete?.({
        success: true,
        newValue: state.value + 1
      })
    } catch (error) {
      // 3. Gestion d'erreur
      console.error('Error in NewComponent:', error)
    } finally {
      // 4. Nettoyage
      setIsLoading(false)
    }
  }, [dispatch, onComplete, state.value])
  
  // Pattern: Rendu conditionnel structuré
  if (state.status === 'error') {
    return (
      <div className={`error-mode-${mode}`}>
        <ErrorMessage error={state.error} />
      </div>
    )
  }
  
  return (
    <div className={`new-component mode-${mode}`}>
      {/* Pattern: Structure sémantique */}
      <header className="component-header">
        <h2>New Component</h2>
      </header>
      
      <main className="component-content">
        <p>Current value: {state.value}</p>
        
        {/* Pattern: Bouton avec états */}
        <button
          onClick={handleClick}
          disabled={isLoading}
          aria-busy={isLoading}
          className="primary-button"
        >
          {isLoading ? 'Processing...' : 'Increment'}
        </button>
      </main>
      
      <footer className="component-footer">
        <small>Session: {sessionId}</small>
      </footer>
    </div>
  )
})

// Pattern: Display name pour le debug
NewComponent.displayName = 'NewComponent'

// Pattern: Props par défaut
NewComponent.defaultProps = {
  mode: 'light'
}
```

---

## 4. Gestion des Skills

### Structure des Skills
```
src/skills/
├── index.ts                    # Export central
├── types.ts                    # Interfaces communes
├── validation/                 # Skills de validation
│   ├── index.ts
│   ├── EmailValidator.ts
│   └── ProgressValidator.ts
├── calculation/                # Skills de calcul
│   ├── index.ts
│   ├── ProgressCalculator.ts
│   └── CurrencyConverter.ts
└── transformation/             # Skills de transformation
    ├── index.ts
    ├── DataFormatter.ts
    └── ResponseBuilder.ts
```

### Création d'un nouveau Skill
```typescript
// src/skills/validation/NewValidator.ts
import { ISkill, IValidationResult } from '../types'

// Pattern: Implémentation d'interface ISkill
export class NewValidator implements ISkill<IValidationInput, IValidationResult> {
  // Pattern: Propriétés de métadonnées
  public readonly name = 'NewValidator'
  public readonly version = '1.0.0'
  public readonly description = 'Validates new business rules'
  
  // Pattern: Méthode principale unique
  public async execute(input: IValidationInput): Promise<IValidationResult> {
    // 1. Validation de base
    this.validateInput(input)
    
    // 2. Exécution de la logique
    const isValid = await this.checkBusinessRules(input)
    
    // 3. Construction du résultat
    return this.buildResult(isValid, input)
  }
  
  // Pattern: Méthodes privées pour la logique interne
  private validateInput(input: IValidationInput): void {
    if (!input || typeof input !== 'object') {
      throw new Error('Invalid input format')
    }
  }
  
  private async checkBusinessRules(input: IValidationInput): Promise<boolean> {
    // Logique de validation asynchrone
    return Promise.resolve(true)
  }
  
  private buildResult(
    isValid: boolean,
    input: IValidationInput
  ): IValidationResult {
    return {
      isValid,
      timestamp: new Date().toISOString(),
      details: {
        input,
        rulesChecked: ['rule1', 'rule2']
      }
    }
  }
  
  // Pattern: Méthode utilitaire statique
  public static create(): NewValidator {
    return new NewValidator()
  }
}
```

### Utilisation d'un Skill
```typescript
// Dans un service Level 3
import { SkillRegistry } from '@/skills'

export class BusinessService {
  private skillRegistry: SkillRegistry
  
  constructor() {
    this.skillRegistry = SkillRegistry.getInstance()
  }
  
  public async processData(data: IBusinessData): Promise<IProcessedData> {
    // Pattern: Récupération dynamique du skill
    const validator = this.skillRegistry.getSkill<NewValidator>('NewValidator')
    
    // Pattern: Exécution avec gestion d'erreur
    const validationResult = await validator.execute({
      data,
      context: 'business-processing'
    })
    
    if (!validationResult.isValid) {
      throw new Error(`Validation failed: ${JSON.stringify(validationResult.details)}`)
    }
    
    // Suite du traitement...
  }
}
```

### Enregistrement d'un Skill
```