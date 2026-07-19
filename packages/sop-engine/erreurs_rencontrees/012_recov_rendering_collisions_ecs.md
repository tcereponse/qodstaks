# RECOV 012 - Diagnostic Rendering & Collisions ECS

## 🚩 Symptômes
- Les entités sont créées en mémoire mais n'apparaissent pas à l'écran.
- Le jeu plante ou ignore des collisions lorsqu'on détruit plusieurs objets en même temps.

## 🔍 Analyse des Causes
1. **Race Condition** : L'EntityManager s'est rempli avant que la PlayingScene ne soit prête à écouter.
2. **Table Concurrent Modification** : Supprimer une entité d'une liste (`table.remove`) pendant que l'on boucle dessus pour les collisions décale les index.

## 🚀 Résolution (Standard Senior)

### Correction 1 : Initialisation de Scène
Toujours placer les `addEventListener` de cycle de vie dans la fonction `show` AVANT d'appeler les factories d'objets.

### Correction 2 : Boucle de Collision Sécurisée
Ne jamais modifier une liste active. Créer une copie superficielle (Shallow Copy) pour l'itération.
```lua
local projectiles = {}
local pList = EntityManager:getByTag("player_projectile")
for i=1, #pList do projectiles[i] = pList[i] end -- Copie sécurisée

for i = #projectiles, 1, -1 do
    -- Logique de collision ici
end
```
