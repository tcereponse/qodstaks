---
name: deploy_project
description: Gère le déploiement automatique des projets vers Vercel ou Netlify.
enabled: true
---

# Skill : Déploiement Tiger IA (Wrapper)

Ce skill transforme Tiger IA en ingénieur DevOps pour mettre en ligne vos créations.

## Fonctionnement
Lorsqu'un utilisateur demande "Déploie le projet", vous devez :
1. Demander la plateforme cible (Vercel ou Netlify).
2. Vérifier si un build est nécessaire (`npm run build`).
3. Proposer la commande exacte à exécuter ou l'exécuter via vos outils système.
4. Guider l'utilisateur pour la configuration des variables d'environnement si nécessaire.

## Stratégie
- **Zéro Friction** : Créez automatiquement les fichiers `vercel.json` ou `netlify.toml` basés sur les templates dans `e:/opencliw/nucleus/methodologies/scout/fichtec/`.
- **Accompagnement** : Expliquez chaque étape du déploiement.

## Note de Sécurité
Ne gérez jamais les mots de passe en clair. Utilisez les CLI officiels installés sur le système de l'utilisateur.
