# Plan de Design UI/UX : Espace de Travail "Qodstaks UI/UX Builder"
**Auteur :** Lead Designer / Senior Front-End Engineer
**Projet :** Qodstaks AI Forge - Module UI/UX
**Thème :** IDE Professionnel (Dark Mode, Glassmorphism, Neon Accents)

--- 

## 1. Philosophie & Objectifs
L'espace UI/UX doit refléter la puissance d'un véritable IDE professionnel de design (type Figma, Webflow, VS Code).
L'objectif est de s'éloigner d'une simple maquette web basique pour proposer un véritable **logiciel métier sur navigateur**, avec un focus sur la **lisibilité**, le **contraste**, et la **gestion de l'espace**.

*   **Immersion Totale :** Thème sombre de bout en bout pour réduire la fatigue visuelle.
*   **Hiérarchie Visuelle :** Utilisation subtile des élévations (ombres portées) et des bordures pour séparer les outils (palette/inspecteur) de la zone de création (le canvas).
*   **Micro-interactions :** Boutons et composants réactifs qui confirment instantanément les actions de l'utilisateur (hover, focus, transitions).

---

## 2. Design System & Tokens (Palette de Couleurs)

Le système repose sur la palette de couleurs TailwindCSS, spécialement optimisée pour un contraste AAA.

### Arrière-plans (Backgrounds)
*   `bg-slate-950` (#020617) : Le Canvas central (plus sombre, donne un effet de profondeur infinie).
*   `bg-slate-900` (#0f172a) : Les panneaux latéraux (Palette à gauche, Inspecteur à droite) et Topbar.
*   `bg-slate-800` (#1e293b) : Conteneurs de second niveau, cartes internes, fonds des champs de formulaire (inputs).

### Bordures & Séparations (Borders)
*   `border-slate-800` (#1e293b) : Séparations standards entre les panneaux.
*   `border-slate-700` (#334155) : Contour des boutons secondaires et séparateurs mineurs.
*   `border-indigo-500` (#6366f1) : **Action Focus** / État actif d'un élément sélectionné.

### Typographie (Textes)
*   **Primaire** : `text-slate-100` (#f1f5f9) - Textes principaux, noms des projets, boutons principaux.
*   **Secondaire** : `text-slate-400` (#94a3b8) - Sous-titres, labels de formulaires, textes descriptifs.
*   **Tertiaire / Désactivé** : `text-slate-500` (#64748b).

### Couleurs d'Accent (Accents)
*   **Indigo** (`text-indigo-400` / `bg-indigo-600`) : L'action principale de l'application, les focus de champs, la sélection du canvas.
*   **Orange Néon** (`text-orange-400`) : Les actions impulsées par l'intelligence artificielle (Tiger, génération automatique).
*   **Émeraude / Vert** : Validations, succès.
*   **Rose / Rouge pâle** (`text-rose-400`) : Actions destructrices (supprimer une page, un actif).

---

## 3. Architecture des Composants (Layout Principal)

Le layout se divise en **3 zones asymétriques** pour une ergonomie optimale. Affichage en flexbox étiré sur toute la hauteur (`h-screen`).

### A. Left Panel : La Palette & Les Assets (Largeur: 260px)
*   **Rôle :** Fournir les blocs de construction de l'UI.
*   **Design :** `bg-slate-900` avec une bordure droite `border-slate-800`.
*   **Sections :**
    *   **Gestion des Pages :** Liste des pages avec indicateur visuel de la page active (surlignage doux `bg-slate-800` + icône dynamique).
    *   **Images & Assets :** Miniatures d'images importées, avec bouton d'insertion ("+ Insérer").
    *   **Composants Draggables :** Cartes de composants (Boutons, Textes, Layouts) prêtes à être cliquées ou déposées.
*   **Micro-interactions :** Effet de survol `hover:bg-slate-800` sur tous les éléments de la liste.

### B. Center Panel : Le Canvas (Flex-1)
*   **Rôle :** Zone d'assemblage visuelle (la "feuille de calcul").
*   **Design :**
    *   Fond extra sombre `bg-slate-950`.
    *   **Motif Grille :** Un gradient radial simulant une grille pointillée d'espacement 24px, essentielle pour aider l'œil à jauger les proportions : `backgroundImage: radial-gradient(#1e293b 1px, transparent 1px)`.
*   **L'Interface en cours de création (Mockup) :**
    *   Conteneur blanc ou coloré, centré et "flottant".
    *   Élévation forte : `shadow-2xl shadow-black/50` pour détacher le travail du fond quadrillé.
*   **Sélecteur Responsive (Desktop, Tablet, Mobile) :** Placé en haut, avec transition fluide en largeur (`transition-width duration-300`).

### C. Right Panel : L'Inspector (Largeur: 320px)
*   **Rôle :** Ajustement fin du nœud actuellement sélectionné (le composant actif dans le canvas).
*   **Design :** `bg-slate-900` avec une bordure gauche `border-slate-800`. Ombre interne légère.
*   **Propriétés Modifiables :**
    *   Champs de saisie (Inputs, Selects) : Fond `bg-slate-950`, bordures `border-slate-800`.
    *   **Focus State (Primordial) :** Au clic, un anneau bleu brillant (`focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500`) apparaît instantanément.
*   **Gestion des Templates :** Accordéons dépliables contenant des designs pré-conçus.

---

## 4. Règles d'Interaction & UX (Le Ressenti)

Pour qu'une interface ait l'air "Senior", elle ne doit pas seulement être belle, elle doit réagir parfaitement.

1.  **Feedback Immédiat :** Chaque élément cliquable doit avoir un retour visuel. S'il n'y a pas de fond, le texte s'illumine (`text-slate-400 hover:text-white`). Si c'est un bouton solide, légère variation d'opacité ou translation (`hover:-translate-y-0.5`).
2.  **Affordance de la Sélection :** Le composant cliqué dans le canvas central reçoit un trait de sélection proéminent bleu vif (Outline : `2px solid #3182ce` + `box-shadow: 0 0 0 4px #3182ce33`). Le reste de la page reste inchangé.
3.  **Gestion du "Vide" :** Lorsqu'aucune page n'est sélectionnée, au lieu d'afficher une page blanche, on affiche un message chaleureux et un bouton clair ("Commencez par ajouter une page depuis le panneau latéral").
4.  **Actions Destructrices Protégées :** Boutons "Supprimer" stylisés en rouge léger, souvent cachés ou atténués (`opacity-50 group-hover:opacity-100`) et qui n'apparaissent qu'au survol (Hover contextuel), pour éviter de polluer visuellement le panneau.

---

## 5. Prochaines Étapes de Rénovation du Code (La Roadmap)

*Ce que nous avons déjà corrigé / Ce qu'il reste à migrer :*

- [x] **Top Level Layout :** Transformation des fonds blancs (`#f4f6fa` / `#fff`) en thèmes sombres profonds de l'IDE.
- [x] **Visibilité des Textes :** Remplacement des couleurs inadaptées par la gamme text-slate-200 / 400.
- [x] **Le Canvas :** Implémentation de la grille au centre pour simuler un logiciel professionnel.
- [ ] **Rénovation des Sous-Composants :** Récrire `ComponentPalette.tsx`, `Inspector.tsx` et `ImportAsset.tsx` de la même façon (ils ont probablement encore un peu de CSS "clair" en dur à l'intérieur à cause du code "legacy").
- [ ] **Modernisation CSS :** Remplacement agressif du CSS in-line standard (`style={{...}}`) par des utilitaires purs Tailwind (`className="..."`) si l'outil supporte bien Tailwind en interne.

---
*Document Forge généré par le système d'Ingénierie Inverse Automatique Tiger.*
