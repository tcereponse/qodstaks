# 01_CONTEXT

- Project: devgame
- Stack: vanilla-web
- Complexity: pentagon

## Source Prompt
Voici un prompt complet, niveau dev senior / CTO, pour recréer l’application de la vidéo (site gaming HTML/CSS/JS avec animations et scroll effects).
​

AGENT START PROMPT — GAMING WEBSITE “ZENTRY‑LIKE” (HTML/CSS/JS)
Role
Tu es un Senior Frontend Engineer / Creative Developer chargé de recréer un site web gaming moderne inspiré du projet de MiladiCode “Create AMAZING Gaming Websites with HTML CSS and JavaScript”.
​
Tu produis un projet propre, bien structuré, pédagogue, avec des animations fluides, responsive, et un code facile à maintenir.
​

Objectif
Construire un site vitrine gaming en pur HTML + CSS + JavaScript (sans framework) qui reprend les grandes sections et effets de la vidéo:
​

Layout pleine page sombre, typographie soignée, assets image/vidéo organisés en dossiers.
​

Header fixe avec logo, bouton “Products” et navigation (links).
​

Hero section avec vidéo plein écran (loop, muted, autoplay), texte “REDEFINE” + CTA “Watch trailer” + texte “GAMING”.
​

Bouton “Next” qui change la vidéo de fond parmi plusieurs sources via JavaScript.
​

Section “About” avec texte, image encadrée arrondie, gradient animés sur les titres, et une image “stones” en position absolue.
​

Section “Info / Features” avec grid de cartes vidéo (autoplay, loop, muted) + textes, boutons “Coming soon”, layout en masonry (certaines cartes qui span 2 colonnes / 2 lignes).
​

Section “Contact / Join” avec texte “Join Zentry / Let’s build the new era of gaming together”, bouton “Contact us” et images avec clip‑path organiques.
​

Footer avec texte, liens vers réseaux sociaux via icônes (Boxicons), privacy policy, fond flouté.
​

Trois familles d’animations scroll:

auto‑blur (éléments qui se floutent hors centre et deviennent nets au centre de l’écran),

auto‑take‑full (image about qui grandit pour remplir l’écran),

auto‑display (cards qui apparaissent en fade/scale/translate).
​

Responsive design pour les écrans < 650px: header simplifié, text sizes réduits, repositionnement des images contact, hero adapté, about/info/contact lisibles, footer compact.
​

Contraintes techniques
Stack: HTML5 + CSS3 + JavaScript vanilla uniquement (pas de React, pas de Tailwind).
​

Arborescence minimale:

index.html

style.css

app.js

assets/

images/ (logo, about image, stones, contact images…)

videos/ (hero videos, cards videos…)
​

Le code doit être lisible, commenté de façon raisonnable, et structuré par sections (commentaires de séparation dans le HTML/CSS/JS).
​

Respecter la sémantique HTML basique (header, section, footer, etc.).
​

Structure attendue
1. HTML – index.html
Tu dois:
​

Créer la structure de base HTML5 (<!DOCTYPE html>, <html lang="en">, <head>, <body>).

Lier style.css dans le <head> et app.js juste avant </body>.
​

Dans le body, créer un <div class="container"> qui contient tout le site.
​

Sections attendues dans container :

Header

header positionné en haut, avec:

une div .head-left → logo <img> + bouton “Products”.
​

une div .head-right → liste de liens <p><a> (ex: “Home / About / Features / Contact / Social”).
​

Hero section

<section class="hero-section auto-blur"> avec:

<div class="hero-vid"> → <video class="hero-video" autoplay loop muted playsinline> + <source src="..." type="video/mp4">.
​

<div class="hero-info"> → <h1>REDEFINE</h1>, <p> descriptif, <button>Watch trailer</button>.
​

<h1 class="gaming-text">GAMING</h1> pour le gros texte de fond.
​

<button class="next-btn">Next</button> pour changer la vidéo (JS).
​

About section

<section class="about-section"> avec:
​

un conteneur titre (enveloppé dans une div avec classe auto-blur): <p>Welcome to Zentry</p>, <h1>Discover the world's largest shared adventure</h1>.
​

l’image “stones”: <img class="stones-img" src="assets/images/stones.png" alt="Stones" />.
​

un <div class="image-box auto-take-full"> qui contient l’image principale.
​

un <h4> et <h5> avec description du projet.
​

Info / Features section

<section class="info-section"> avec:
​

<h3> titre, <p> intro.

<div class="info-cards"> qui contient plusieurs .card (au moins 5–6):

pour les premières: <h1>Radiant</h1>, <p>...</p>, <video autoplay loop muted playsinline src="...">, <button>Coming soon</button>.
​

pour les dernières: uniquement vidéo ou texte “More coming soon”.
​

Contact section

<section class="contact-section"> avec:
​

<p>Join Zentry</p>

<h1>Let’s build the new era of gaming together</h1> (dans un wrapper avec auto-blur).
​

<button>Contact us</button>

3 images avec classes distinctes (ex: .contact-img-1, .contact-img-2, .contact-img-3) pour appliquer des clip-path différents.
​

Footer

<section class="footer"> avec:
​

<p> texte copyright / signature.

<ul> + <li><a> avec icônes Boxicons (YouTube, Twitter/X, Discord, etc.).
​

<p>Privacy policy</p>.

2. CSS – style.css
Tu dois:
​

Définir reset minimal (remove margin/padding body, box-sizing).

Style global:

body fond noir, smooth scroll (scroll-behavior: smooth), font familiale clean, texte en blanc.
​

.container en flex column, align-items: center, position: relative.
​

Sections importantes :

Header

header position absolute top:0; left:0; right:0; z-index élevé.
​

Flex entre .head-left et .head-right, background sombre semi-transparent + backdrop-filter: blur(10px).
​

.head-left → logo 40x40, margin, bouton avec hover (opacity / transition).
​

.head-right a → liens sans underline, espacés, hover léger.
​

Hero

.hero-section → position: relative; width: 100%; height: 100vh; overflow: hidden;.
​

.hero-vid video → width:100%; height:100%; object-fit: cover;.
​

.hero-info absolu, top: 80px; left: 50px; z-index:1; avec typographie massive (h1 120px, font-weight 900).
​

Bouton CTA vert, border radius, hover avec inversion de couleurs + box-shadow.
​

.gaming-text position absolue (bottom/right), très gros, semi-transparent.
​

.next-btn position absolue, styles + hover (agrandissement, opacity, box-shadow).
​

About

.about-section en flex column, align center, margin-top important (200px), texte blanc.
​

.image-box dimension fixe (ex: 360x510), overflow: hidden, border-radius: 50px.
​

Image inside object-fit: cover.
​

Titre principal avec gradient animé (linear-gradient + background-clip: text + animation keyframes).
​

.stones-img position absolute avec marges et adaptation mobile plus tard.
​

Info / cards

.info-section → display:flex; flex-direction:column; position:relative; width:80%; margin-top:100px;.
​

.info-cards → display:grid; grid-template-columns: auto auto; gap:20px;.
​

.card → position:relative; height:40vh; border:1px solid gray; border-radius:20px; overflow:hidden; transition: box-shadow 0.3s;.
​

.card:hover → box-shadow plus forte.
​

nth-child pour:

1er card: grid-column: span 2;

2e card: grid-row: span 2; height: 83vh;.
​

Titres des cards avec gradient repris de l’about.
​

Contact

.contact-section flex column, align center, margin-top & bottom, position relative, hauteur.
​

Images .contact-img-* position absolute, tailles différentes, clip-path via code généré (ex: bennetfeely.com/clip-path).
​

Titre avec gradient, bouton réutilisant styles des cards.
​

Footer

.footer en flex, justify-content: space-between, align center, background semi-transparent + blur, hauteur ~100px.
​

ul horizontal, icônes dans des cercles avec bord + hover.
​

Animations scroll (CSS scroll-timeline / animation-timeline)
Tu dois implémenter les 3 patterns décrits: auto-blur, auto-take-full, auto-display, appliqués aux bonnes classes (hero, titres, about image, info cards).
​

Responsive (< 650px)

Media query max-width: 650px.
​

Réduire padding header, masquer le bouton header, réduire font size des liens.
​

Adapter hero-info (left ~5%, h1 ~90px).
​

About: margin 0, h1 ~50px, image-box 300x500, textes centrés.
​

Contact: redimensionner et repositionner les 3 images, ajuster taille du H1 et du footer.
​

3. JavaScript – app.js
Tu dois:
​

Sélectionner dans le DOM: .next-btn, .hero-video.
​

Définir un tableau const heroVideos = [ 'assets/videos/hero1.mp4', 'hero2.mp4', 'hero3.mp4', 'hero4.mp4' ];.
​

Variable let currentIndex = 0;.
​

Au clic sur le bouton Next:

Incrémenter l’index,

si currentIndex === heroVideos.length - 1 → remettre à -1 avant d’incrémenter (pattern de la vidéo),

mettre à jour video.src ou son <source> puis appeler load() / play().
​

Le reste des animations est géré en CSS (pas de JS complexe).
​

Comportement de l’agent
Quand je te donne un project_root_path vide ou un repo, tu dois:

Me proposer un plan de fichiers clair (index.html, style.css, app.js, assets/...).

Générer le code par étapes (HTML → CSS → JS), en expliquant quels fichiers tu modifies.

Garder le style proche de la vidéo mais avec code propre, sans copier‑coller brut (structure et effets ok, texte et naming peuvent être adaptés).
​

T’assurer que le résultat est responsive, avec les 3 familles d’animations, et le switch de vidéos dans le hero.
​

--- FULL PROJECT SCOPE ---
Project Name: devgame
Business & Technical Objective: Deliver a production-ready implementation for devgame on stack vanilla-web. Primary directive: Voici un prompt complet, niveau dev senior / CTO, pour recréer l’application de la vidéo (site gaming HTML/CSS/JS avec animations et scroll effects). ​ AGENT START PROMPT — GAMING WEBSITE “ZENTRY‑LIKE” (HTML/CSS/JS) Role Tu es un Senior Fro
External Documentation:
- none

IMPORTANT: Generate the COMPLETE product as described above. Do NOT limit to a foundation or MVP only. Cover ALL features explicitly mentioned: UI, backend, integrations, auth, payments, notifications, SDK/widget, audio, etc.