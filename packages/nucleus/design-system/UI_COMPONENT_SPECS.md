# Qodstaks UI Component Specifications

Ce document définit les standards de construction des composants pour garantir une expérience "Sup Design" (Premium & Cohérente).

## 1. AppShell (Le Conteneur Maître)
L'AppShell doit implémenter un flou de verre (Glassmorphism) sur les barres latérales et supérieures.
- **Backdrop Blur**: 12px
- **Border**: 1px solid var(--border-subtle)
- **Background**: rgba(0, 0, 0, 0.7)

## 2. Buttons (Actions)
Tous les boutons utilisent une transition de `250ms` avec un easing `cubic-bezier(0.4, 0, 0.2, 1)`.

### Primary Button
- **Background**: `var(--gradient-primaryButton)`
- **Shadow**: `var(--shadow-glow-purple)` sur hover
- **Transform**: `scale(0.98)` sur active

### Ghost Button
- **Border**: `1px solid var(--border-default)`
- **Hover**: Background `rgba(108, 92, 231, 0.1)`

## 3. Inputs (Data Entry)
Les inputs doivent se sentir "vivants" via des focus vibrants.
- **Background**: `var(--color-background-input)`
- **Focus Order**: 
    1. Border passe à `var(--color-border-active)`
    2. Box-shadow `var(--shadow-glow-purple)` à 50% d'opacité

## 4. Cards (Containers)
Les cartes sont les unités de base de l'information.
- **Border-Radius**: `var(--border-radius-lg)` (12px)
- **Hover**: Transition vers `var(--gradient-cardHover)` et élévation de l'ombre.

## 5. Typography Scales
- **Titles**: Utiliser `Space Grotesk` avec un `letterSpacing: tight`.
- **Code**: `JetBrains Mono` exclusivement for regular code blocks.
- **Labels**: Toujours en `uppercase` avec un `letterSpacing: ultraWide`.
