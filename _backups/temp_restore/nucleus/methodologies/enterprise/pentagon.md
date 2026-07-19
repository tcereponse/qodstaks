# Méthodologie : Architecture Pentagone (Enterprise v2.0)

Cette architecture est conçue pour des systèmes distribués massifs, inspirée du modèle ScoutAI. Elle se compose de 5 niveaux de responsabilité stricte.

## 📐 Les 5 Niveaux du Pentagone

### Level 1 : Central Controller (Le Cerveau)
- **Rôle** : Orchestration globale, gestion de l'état système, point d'entrée unique des commandes.
- **Dossier** : `src/Level1_CentralController/`
- **Fichiers clés** : `CentralBrain.ts`, `SystemState.ts`

### Level 2 : Transmission Network (Les Artères)
- **Rôle** : Flux de données, routage, communication inter-services, API Gateway interne.
- **Dossier** : `src/Level2_TransmissionNetwork/`
- **Fichiers clés** : `Router.ts`, `EventBus.ts`

### Level 3 : Substation (Les Organes)
- **Rôle** : Logique métier lourde, services spécialisés, traitement de données.
- **Dossier** : `src/Level3_Substation/`
- **Fichiers clés** : `DataProcessor.ts`, `LogicEngine.ts`

### Level 4 : Microgrid (Les Cellules)
- **Rôle** : Unités atomiques, composants réutilisables, utilitaires de bas niveau.
- **Dossier** : `src/Level4_Microgrid/`
- **Fichiers clés** : `UnitHelper.ts`, `AtomicComponent.tsx`

### Level 5 : EndUser (La Peau)
- **Rôle** : Interface utilisateur, rendu final, interactions clients.
- **Dossier** : `src/Level5_EndUser/`
- **Fichiers clés** : `Dashboard.tsx`, `UserViewport.tsx`

## 🛡️ Règles de Communication
1. Un niveau ne peut communiquer qu'avec le niveau immédiatement supérieur ou inférieur (flux linéaire).
2. Le `Central Controller` est le seul à avoir une vision d'ensemble.
3. Les `Microgrids` sont totalement agnostiques du métier global.
