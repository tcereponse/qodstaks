---
name: export_project
description: Compresse un projet Nucleus en archive ZIP prête au partage
---

# Skill : Export de Projet (ZIP)

## Objectif
Créer une archive `.zip` d'un projet Nucleus, prête à être partagée ou déployée. L'archive exclut automatiquement les dossiers inutiles (`node_modules`, `.git`, etc.).

## Utilisation

**Commande Client** : `/export <nom-projet>`

**Comportement :**
1. Scan du dossier `Cliwtigeria/PROJET/`
2. Identification du projet par son slug
3. Compression avec exclusion intelligente
4. Sauvegarde dans `e:/backups/exports/`
5. Affichage du chemin final

## Fichiers & Dossiers Exclus
- `node_modules/`
- `.git/`
- `dist/`, `build/`, `out/`
- `.env`, `.env.local`
- Fichiers de cache (`.next`, `.turbo`, etc.)

## Exemple
```
Utilisateur > /export mon-site-web
Tiger IA > ✅ Export réussi : e:/backups/exports/mon-site-web_2026-02-12_05-15.zip
           Taille : 2.3 MB
```

## Notes Techniques
- Utilise la librairie `archiver` (npm)
- Timestamp automatique dans le nom du fichier
- Compression au format ZIP standard
