# BLUEPRINT - page

## 1. VISION & STRATEGIC POSITIONING

**Why:** Créer une page d'accueil professionnelle et immersive pour Tiger IA, servant de vitrine officielle et de point d'entrée principal pour les utilisateurs. Cette page doit incarner l'identité de marque "Tiger IA" - puissance, précision, innovation - tout en offrant une expérience utilisateur fluide et moderne.

**Positionnement Concurrentiel:** Dans un paysage saturé de pages d'accueil génériques, notre différentiateur est une esthétique audacieuse combinée à une exécution technique impeccable (Zéro TODO, architecture stricte). La page n'est pas seulement informative ; elle est une démonstration des principes d'ingénierie de ScoutAI et de la méthodologie Fichtec.

## 2. CORE TECHNICAL OBJECTIVES

### Fonctionnels (Critiques) :
1.  **Page de Bienvenue "Tiger IA" :** Une interface unique (`index.html`) présentant la marque.
2.  **Design Visuel Immersif :** Thématique "Tiger" avec une palette de couleurs et des éléments graphiques cohérents (`style.css`).
3.  **Interactivité de Base :** Animations subtiles au survol ou au chargement pour engager l'utilisateur (`script.js`).

### Non-Fonctionnels :
*   **Latence de Chargement :** < 100ms pour le contenu principal (HTML/CSS) sur une connexion moyenne, grâce à l'absence de dépendances externes lourdes.
*   **Scalabilité :** Architecture statique, déployable sur n'importe quel service d'hébergement (Netlify, Vercel, GitHub Pages) sans serveur backend.
*   **Hygène Mémoire :** Code JavaScript léger et optimisé, sans fuites de mémoire.
*   **Contraintes Multi-plateformes :** Responsive design assurant une expérience optimale sur mobile, tablette et desktop.

## 3. PENTAGON ARCHITECTURE (Adaptée Vanilla Web)

Pour un projet statique simple, l'architecture Pentagone se simplifie mais conserve sa logique de séparation des préoccupations.

*   **Niveau 5 - EndUser (État & UI) :** `index.html`. C'est l'interface utilisateur finale, le point de contact. Elle contient la structure sémantique et les éléments interactifs.
*   **Niveau 4 - Microgrid (Données & Composants) :** `style.css`. Gère l'apparence, la disposition (grid/flexbox) et les états visuels des "atomes" d'interface (boutons, textes, sections).
*   **Niveau 3 - Substation (Logique & Contrôle) :** `script.js`. Contient la logique applicative : écouteurs d'événements, manipulations du DOM, et toute animation contrôlée par JavaScript.
*   **Niveau 2 - Transmission (Événements) :** Le navigateur lui-même. Il transmet les événements utilisateur (clics, défilement, redimensionnement) du Niveau 5 au Niveau 3.
*   **Niveau 1 - Central (Système) :** Le serveur web (ex: NGINX, Apache) ou le CDN qui sert les fichiers statiques. C'est la passerelle d'entrée.

## 4. DATA MODELS (Entity Modeling)

Pas de base de données ou de modèles de données complexes pour ce projet. La "donnée" principale est le contenu statique de la page.

*   **Entité `PageContent` :**
    *   `title: string` - "Tiger IA | Bienvenue"
    *   `heroHeading: string` - Texte principal d'accroche (ex: "L'Intelligence au Service de la Précision")
    *   `heroSubtext: string` - Sous-titre descriptif.
    *   `features: Array<{icon: string, title: string, description: string}>` - Liste des valeurs/features à mettre en avant.
    *   `brandColorPalette: Object` - Définition des couleurs primaires, secondaires, etc., utilisées dans `style.css`.

## 5. TECH STACK SELECTION

**Stack Sélectionnée : `vanilla-web` (HTML/CSS/JS)**

**Justification :**
L'objectif est "cree une page de bienvenur tiger". Il s'agit d'une page web statique, unique et ciblée. Les stacks complexes (Next.js, React, monorepos) introduiraient une surcharge inutile (build steps, dépendances, complexité de déploiement). Le trio **HTML5, CSS3, et JavaScript vanilla** est la solution la plus directe, performante et portable. Il respecte le mandat de simplicité et permet un contrôle total sur le rendu et les performances, en adéquation avec la "Rigueur Germanique" exigée.

**Architecture Simple Utilisée :** `index.html, style.css, script.js`

## 6. AGENT CORE COMPETENCIES (Skills MCP Requises)

Basé sur les *Relevant Skills Detected* et les besoins du projet :

1.  **`frontend-design` & `ui-ux-pro-max` :** **ESSENTIEL.** Pour concevoir une interface visuellement frappante et ergonomique qui reflète l'identité "Tiger". Cela inclut la maîtrise du CSS moderne (Grid, Flexbox, animations CSS, variables custom), du design responsive et des principes d'accessibilité (WCAG).
2.  **`web-design-guidelines` :** Pour structurer un HTML sémantique et valide, optimiser les performances de chargement (optimisation des assets, critical CSS) et assurer la compatibilité cross-browser.
3.  **`project-development` :** Pour adopter une approche structurée même sur un petit projet : définir l'architecture des fichiers, anticiper les étapes de développement, et s'assurer que le livrable est "production-ready" et sans TODO, conformément au protocole ScoutAI.

---
**Prochaines Étapes (Implémentation) :** Génération des trois fichiers de production (`index.html`, `style.css`, `script.js`) avec un design thématique "Tiger IA" complet, responsive et interactif. Aucun placeholder ou TODO ne sera laissé.