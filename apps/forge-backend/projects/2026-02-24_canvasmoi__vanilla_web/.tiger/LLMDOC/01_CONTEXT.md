# 01_CONTEXT

- Project: canvasmoi
- Stack: vanilla-web
- Complexity: simple

## Source Prompt

Tu es un architecte frontend d'élite.
Crée un projet web complet basé EXACTEMENT et FIDÈLEMENT sur cette arborescence de composants UI définie dans mon Canvas :

[{"type":"Button","props":{"children":"contact"},"styles":{"backgroundColor":"rgba(255, 255, 255, 0.1)","color":"#e2e8f0","fontSize":"16px","fontWeight":"regular","textAlign":"center","padding":"128px","margin":"18px","borderRadius":"0px","width":"auto","height":"auto","position":"absolute","top":"120px","left":"60px","zIndex":10,"opacity":1,"boxShadow":"none","backdropFilter":"blur(10px)","background":"linear-gradient(221deg, rgba(255, 255, 255, 0.1), #0f172a)"},"interactions":[{"trigger":"onClick","binding":"navigate","target":"/contact"}]},{"type":"Button","props":{"children":"Action"},"styles":{"backgroundColor":"rgba(255, 255, 255, 0.1)","color":"#e2e8f0","fontSize":"16px","fontWeight":"regular","textAlign":"left","padding":"0px","margin":"0px","borderRadius":"0px","width":"100%","height":"auto","position":"absolute","top":"80px","left":"80px","zIndex":1,"opacity":1,"boxShadow":"0 4px 6px -1px rgba(0, 0, 0, 0.1)","backdropFilter":"blur(10px)","background":"linear-gradient(135deg, rgba(255, 255, 255, 0.1), #0f172a)"},"interactions":[{"trigger":"onClick","binding":"openUrl","target":"https://www.youtube.com/watch?v=5D4UA3yW7yA"}]}]

RÈGLES D'INTÉGRATION STRICTES ET ARCHITECTURE :

1. LIBRARY PRINCIPALE : Tu DOIS utiliser "NextUI" (@nextui-org/react ou @heroui/react) et "framer-motion" pour l'intégralité du design. 
   - Toutes les cartes doivent être des <Card> de NextUI.
   - Tous les boutons doivent être des <Button> de NextUI avec leurs magnifiques effets ("ripple", variantes "shadow" ou "ghost" selon le contexte).
   - Les inputs, tabs, et navbars doivent provenir de NextUI.
2. INITIALISATION : Tu dois englober l'application entière (ex: main.jsx ou App.tsx) avec le <NextUIProvider>.
3. DESIGN SYSTEM PREMIUM : Ajoute un thème sombre ultra-stylisé de base (bg-background text-foreground), utilise les fonctionnalités de glassmorphism natives de NextUI (isBlurred).
- FIDÉLITÉ VISUELLE ABSOLUE : Ce que je vois dans mon Canvas DOIT dicter la structure. Respecte les couleurs, les marges et les agencements. Si un élément est censé être en plein milieu, centre-le !
- COMPOSANTS COMPLEXES : Si tu dois créer un "Calendrier", un "Graphique", un "Dashboard", ou une "DataTable", utilise les éléments avancés de la librairie choisie et structure ton code proprement dans le dossier src/components/.
- **INTERACTIONS & LOGIQUE (STYLE BUBBLE)** : Tu remarqueras que de nombreux composants contiennent un dictionnaire 'interactions' avec des "triggers" (ex: onClick, onMount) et des "bindings" (ex: navigate, updateStore, showNotification, openModal). Tu DOIS ABSOLUMENT implémenter la logique sous-jacente décrite pour rendre l'interface pleinement fonctionnelle, ce n'est pas qu'une simple maquette ! (Ex: Si un bouton a {trigger:'onClick', binding:'navigate', target:'/about'}, génère le code React Router correspondant ! Pense aux formulaires gérés par `useState` ou hook form si il y a des submits !)
- ICÔNES : Utilise "lucide-react" pour l'iconographie.

Ne génère absolument pas un simple prototype abstrait. Je veux le code final de production, propulsé par cette stack, magnifique, et prêt à être déployé.

=== DIRECTIVES SUPPLÉMENTAIRES (Nuclear Directives) ===
