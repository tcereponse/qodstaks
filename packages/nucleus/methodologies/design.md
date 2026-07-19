# Design de l'Interface Utilisateur - Gestion-Pro

## Vue d'Ensemble

Gestion-Pro est un tableau de bord "App Factory" permettant aux développeurs de générer des applications Expo prêtes pour la production à l'aide d'invites en langage naturel. L'interface doit être intuitive, réactive et suivre les directives de conception iOS (Apple Human Interface Guidelines).

## Orientation et Utilisation

- **Orientation** : Portrait (9:16) uniquement
- **Utilisation** : Optimisée pour une main (pouce accessible)
- **Plateforme** : iOS-first, avec support Android et Web

## Liste des Écrans

### 1. **Écran de Tableau de Bord (Dashboard)**
- **Route** : `app/(tabs)/index.tsx`
- **Contenu Principal** :
  - En-tête avec titre "Mes Projets"
  - Bouton "Nouveau Projet" (flottant ou en haut à droite)
  - Liste des projets existants (FlatList)
  - État vide : Message encourageant à créer le premier projet
- **Interactions** :
  - Appui sur un projet → Navigation vers l'écran de détail du projet
  - Appui sur "Nouveau Projet" → Affichage d'une feuille modale pour créer un nouveau projet

### 2. **Écran de Détail du Projet**
- **Route** : `app/project/[id].tsx`
- **Contenu Principal** :
  - En-tête : Nom du projet + Statut de l'agent (en ligne/hors ligne)
  - **Section Invite IA** :
    - Champ de texte multiligne pour décrire la fonctionnalité
    - Champ de chemin de fichier (ex: `app/(auth)/login.tsx`)
    - Bouton "Générer"
  - **Section Artefacts Récents** :
    - Liste des artefacts générés avec statut (en attente, génération, prêt, synchronisé, erreur)
    - Afficheur de code avec coloration syntaxique
    - Bouton pour copier le code ou voir l'aperçu

### 3. **Écran de Création de Projet (Modal)**
- **Route** : Modal overlay
- **Contenu Principal** :
  - Champ de saisie : Nom du projet
  - Champ de saisie : Slug du projet (auto-généré)
  - Sélecteur de pile technologique (Expo + NativeWind par défaut)
  - Bouton "Créer" et "Annuler"

### 4. **Écran de Paramètres (Settings)**
- **Route** : `app/settings.tsx` (optionnel pour MVP)
- **Contenu Principal** :
  - Préférences de thème (clair/sombre)
  - Informations de l'agent (URL Supabase, clés API)
  - Déconnexion

## Flux Utilisateur Principal

### Flux 1 : Créer un Nouveau Projet
1. Utilisateur appuie sur "Nouveau Projet" depuis le tableau de bord
2. Modal s'affiche avec formulaire de création
3. Utilisateur remplit le nom et le slug
4. Utilisateur appuie sur "Créer"
5. Nouveau projet ajouté à la liste et sélectionné
6. Navigation vers l'écran de détail du projet

### Flux 2 : Générer du Code
1. Utilisateur accède à l'écran de détail du projet
2. Utilisateur saisit une description (ex: "Créer un écran de connexion avec email et mot de passe")
3. Utilisateur appuie sur "Générer"
4. Artefact inséré dans la base de données avec statut "en attente"
5. L'interface affiche un indicateur de chargement
6. Lorsque le statut change à "prêt", le code est affiché
7. Lorsque le statut change à "synchronisé", une coche verte s'affiche

### Flux 3 : Consulter les Artefacts
1. Utilisateur accède à l'écran de détail du projet
2. Liste des artefacts récents affichée avec statuts
3. Utilisateur appuie sur un artefact pour voir le code complet
4. Utilisateur peut copier le code ou voir un aperçu

## Choix de Couleurs

| Élément | Couleur Clair | Couleur Sombre | Usage |
|---------|---------------|----------------|-------|
| **Primaire** | `#0a7ea4` (Bleu) | `#0a7ea4` (Bleu) | Boutons, accents, liens |
| **Arrière-plan** | `#ffffff` (Blanc) | `#151718` (Noir) | Fond de l'écran |
| **Surface** | `#f5f5f5` (Gris clair) | `#1e2022` (Gris foncé) | Cartes, conteneurs |
| **Texte Principal** | `#11181C` (Noir) | `#ECEDEE` (Blanc) | Titres, texte principal |
| **Texte Secondaire** | `#687076` (Gris) | `#9BA1A6` (Gris clair) | Sous-titres, descriptions |
| **Bordure** | `#E5E7EB` (Gris) | `#334155` (Gris foncé) | Bordures, séparateurs |
| **Succès** | `#22C55E` (Vert) | `#4ADE80` (Vert clair) | Statut synchronisé |
| **Avertissement** | `#F59E0B` (Orange) | `#FBBF24` (Orange clair) | Statut en attente |
| **Erreur** | `#EF4444` (Rouge) | `#F87171` (Rouge clair) | Erreurs, statut échoué |

## Composants Réutilisables

### 1. **ProjectCard**
- Affiche un projet avec icône, nom et slug
- Appui → Navigation vers le détail
- Utilisé dans : Tableau de bord

### 2. **ArtifactItem**
- Affiche un artefact avec chemin de fichier, description et statut
- Badge de statut avec couleur appropriée
- Appui → Affiche le code complet
- Utilisé dans : Écran de détail du projet

### 3. **StatusBadge**
- Affiche le statut avec couleur et icône
- Statuts : `pending` (orange), `generating` (bleu), `ready` (vert), `synced` (vert foncé), `error` (rouge)
- Utilisé dans : ArtifactItem

### 4. **CodeViewer**
- Affiche du code avec coloration syntaxique
- Bouton pour copier le code
- Utilisé dans : Détail de l'artefact

## Considérations d'Accessibilité

- Taille de police minimale : 16px pour le texte principal
- Contraste des couleurs : Ratio de contraste ≥ 4.5:1
- Zones tactiles : Taille minimale 44x44px
- Texte alternatif : Tous les icônes ont des labels accessibles

## Animations et Interactions

- **Press Feedback** : Opacité réduite (0.7) lors du toucher
- **Chargement** : Spinner centré avec texte "Génération en cours..."
- **Transitions** : Transitions douces entre les écrans (300ms)
- **Haptics** : Retour haptique léger sur les actions principales (si disponible)

## Notes de Conception

- Suivre les directives iOS (Apple HIG) pour les espacements et les interactions
- Utiliser NativeWind (Tailwind CSS) pour la cohérence des styles
- Éviter les animations complexes pour maintenir les performances
- Tester sur iOS, Android et Web pour assurer la compatibilité
