# Méthodologie Senior Engineering

Cette référence définit les standards d'analyse pour transformer une documentation brute en projet structuré.

## 1. Analyse Profonde (Deep Dive)
Identifier systématiquement :
- **Documents Clés** : Vision, Plan d'Implémentation, Task List.
- **Chemin Critique** : Tâches bloquantes (Auth, BDD, Core API).
- **Dépendances** : APIs externes, librairies critiques.

## 2. Déroulement du Projet
1. **Scaffolding** : Créer l'arborescence complète (Monorepo).
2. **Suivi (`TASK.md`)** : Initialiser le suivi dès le départ et le mettre à jour à chaque étape.
3. **Vertical Slice** : Implémenter des fonctionnalités complètes de bout en bout pour valider l'architecture.

## 3. Standards de Qualité
- **TypeScript** : Typage strict de toutes les interfaces et fonctions.
- **Gestion d'Erreurs** : Middlewares globaux et try/catch systématiques.
- **Documentation** : Maintenir les fichiers .md à jour par rapport au code.
- **Build** : Vérifier la constructibilité à chaque phase majeure.
