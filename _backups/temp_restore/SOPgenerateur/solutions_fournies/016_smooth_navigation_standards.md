# SOP - Navigation Fluide et Gestion des Ancres (SPA/One-Page)

## 📝 Contexte de la Solution
Standards pour assurer une navigation cohérente et performante dans les architectures de type "One-Page Showcase" sans framework (Vanilla JS).

## 🛠️ Implémentation de la Navigation
- **Harmonisation des IDs** : Chaque section doit posséder un ID explicite et unique (`hero-section-container`, `about-section-container`, etc.).
- **Ancres Dynamiques** : Les liens du Header (`<a>`) doivent pointer précisément vers ces IDs via l'attribut `href="#id"`.
- **Scroll Behavior** : Forcer le comportement fluide global dans le CSS :
  ```css
  html { scroll-behavior: smooth; }
  ```

## 🚀 Patterns d'Interaction Logo
Le logo doit toujours agir comme un bouton "Top" universel :
1. Ajouter `cursor: pointer` via CSS/JS.
2. Implémenter un Event Listener global :
   ```javascript
   logo.addEventListener('click', () => {
       window.scrollTo({ top: 0, behavior: 'smooth' });
   });
   ```

## 📈 Impact
Améliore l'UX en fournissant une navigation intuitive et prévisible. Réduit les frictions lors de l'exploration de longs contenus visuels.

[ID: SOP_016_SMOOTH_NAVIGATION_STANDARDS]
