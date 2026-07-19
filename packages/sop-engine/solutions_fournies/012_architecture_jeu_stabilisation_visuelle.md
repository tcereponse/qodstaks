# SOP 012 - Architecture de Jeu & Stabilisation Visuelle (Standard Senior)

## 🎯 Contexte
Lors du développement de projets graphiques (comme Solar Invader), la fragmentation des écrans et le cycle de vie des objets créent souvent des bugs de rendu ou de positionnement.

## 🛠️ Solutions Implémentées

### 1. Protocole de Positionnement Absolu
Ne jamais utiliser `display.contentHeight` seul. Toujours compenser par les origines système pour éviter les bandes noires (Letterbox).
```lua
-- Règle d'or :
local topY = display.screenOriginY + padding
local bottomY = display.contentHeight - display.screenOriginY - padding
```

### 2. Workflow de Rendu (Logic before View)
Pour éviter qu'une entité n'apparaisse pas à l'écran, le listener de création doit être activé AVANT la création des objets dans le système logique.
```lua
-- Ordre correct :
EventDispatcher:addEventListener("entity_created", onEntityCreated)
-- PUIS
EntityManager:add(player)
```

### 3. Architecture ECS (Entity Component System) Découplée
- **Substation** : Gère uniquement les tables de données (x, y, vitesse). Ne contient AUCUN objet `display`.
- **Gateway** : Gère les `displayObjects` et se synchronise via des événements.
- **Bénéfice** : Performance optimale et débogage facilité.
