# Qodstaks Visual Guidelines

Ce document sert de guide de style pour garantir que chaque projet généré par le Nuclear Protocol respecte l'esthétique "Souveraine".

## 1. Philosophie du Design
- **Dark First**: Le système est conçu nativement pour le mode sombre.
- **Profondeur**: Utiliser des bordures subtiles et des ombres portées plutôt que des contrastes de couleurs bruts.
- **Réduction du Bruit**: Masquer les actions secondaires jusqu'au survol (hover).

## 2. Utilisation des Couleurs
- **Dominante**: Noir profond (#000000) et Bleu Nuit (#0a0a12).
- **Accents**: Utiliser l'accent `Purple` pour les actions principales et le `Teal/Cyan` pour les indicateurs de données ou de succès.
- **Statuts**: Rouge (#EF4444) pour les erreurs critiques, Orange (#F59E0B) pour les avertissements.

## 3. Effets de Surface (Glassmorphism)
Le "Sup Design" repose sur la transparence sélective.
- Utiliser un `backdrop-filter: blur(10px)` sur tous les overlays (modales, menus contextuels).
- Appliquer un `mask-image` pour des dégradés de fondu sur les listes longues.

## 4. Micro-animations
- **Feedback Immédiat**: Chaque clic doit avoir une réaction visuelle (ripple ou scale).
- **Entrées en Scène**: Utiliser des `fade-in-up` pour les nouveaux éléments de liste.
- **Skeleton Screens**: Toujours afficher des états de chargement stylisés (pulsations sombres).

## 5. Icônographie
- Utiliser exclusivement la bibliothèque **Lucide React**.
- Stroke width standard: `1.5` ou `2`.
- Taille standard: `18px` ou `20px`.
