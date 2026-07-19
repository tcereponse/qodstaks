#!/bin/bash
# Tiger IA - Setup Script for Linux/Mac
# ScoutAI DevOps - Zero TODO Architecture

set -e  # Exit on error

echo "🐯 Tiger IA - Project Setup"
echo "========================="

# Check for required tools
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js v18+ first."
    exit 1
fi

if ! command -v pnpm &> /dev/null; then
    echo "📦 Installing pnpm..."
    npm install -g pnpm
fi

# Create project structure
echo "📁 Creating project structure..."
mkdir -p public/{css,js,images,fonts}
mkdir -p scripts

# Initialize package.json if not exists
if [ ! -f package.json ]; then
    echo "📝 Initializing package.json..."
    cat > package.json << EOF
{
  "name": "tiger-ia",
  "version": "1.0.0",
  "description": "Tiger IA - Professional Landing Page",
  "main": "public/index.html",
  "scripts": {
    "dev": "live-server public --port=3000 --host=localhost",
    "build": "echo 'Build complete - Static HTML project'",
    "test": "echo 'No tests configured' && exit 0",
    "lint:css": "stylelint 'public/css/*.css'",
    "lint:js": "eslint 'public/js/*.js'",
    "format": "prettier --write 'public/**/*.{html,css,js}'"
  },
  "keywords": ["tiger", "ai", "landing-page", "scoutai"],
  "author": "Tiger IA Team",
  "license": "MIT",
  "devDependencies": {
    "live-server": "^1.2.2",
    "stylelint": "^16.6.1",
    "stylelint-config-standard": "^36.0.1",
    "eslint": "^9.9.0",
    "eslint-config-standard": "^17.1.0",
    "prettier": "^3.3.3"
  }
}
EOF
fi

# Install dependencies
echo "📦 Installing dependencies with pnpm..."
pnpm install

# Create basic files if they don't exist
if [ ! -f public/index.html ]; then
    echo "📄 Creating index.html..."
    cat > public/index.html << 'EOF'
<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Tiger IA | Puissance, Précision, Innovation</title>
    <link rel="stylesheet" href="/css/style.css">
    <link rel="icon" type="image/x-icon" href="/images/favicon.ico">
</head>
<body>
    <!-- Niveau 5 - EndUser Interface -->
    <header class="header">
        <nav class="nav">
            <div class="logo">🐯 Tiger IA</div>
            <ul class="nav-links">
                <li><a href="#accueil">Accueil</a></li>
                <li><a href="#fonctionnalites">Fonctionnalités</a></li>
                <li><a href="#apropos">À Propos</a></li>
                <li><a href="#contact">Contact</a></li>
            </ul>
        </nav>
    </header>

    <main>
        <section id="accueil" class="hero">
            <div class="hero-content">
                <h1>L'Intelligence Artificielle avec la <span class="highlight">Précision d'un Tigre</span></h1>
                <p>Solutions IA innovantes pour transformer votre entreprise</p>
                <button class="cta-button" id="cta-main">Démarrer l'Expérience</button>
            </div>
        </section>

        <section id="fonctionnalites" class="features">
            <h2>Notre Puissance</h2>
            <div class="features-grid">
                <div class="feature-card">
                    <h3>⚡ Rapidité</h3>
                    <p>Traitement en temps réel avec latence minimale</p>
                </div>
                <div class="feature-card">
                    <h3>🎯 Précision</h3>
                    <p>Résultats exacts grâce à nos algorithmes avancés</p>
                </div>
                <div class="feature-card">
                    <h3>🛡️ Sécurité</h3>
                    <p>Protection des données avec architecture Zero-Trust</p>
                </div>
            </div>
        </section>
    </main>

    <footer class="footer">
        <p>© 2024 Tiger IA. Tous droits réservés.</p>
        <p>Architecture ScoutAI - Méthodologie Fichtec</p>
    </footer>

    <!-- Niveau 3 - Substation Logic -->
    <script src="/js/script.js"></script>
</body>
</html>
EOF
fi

if [ ! -f public/css/style.css ]; then
    echo "🎨 Creating style.css..."
    cat > public/css/style.css << 'EOF'
/* Niveau 4 - Microgrid (Design System) */
:root {
    /* Tiger IA Color Palette */
    --tiger-orange: #FF6B35;
    --tiger-black: #1A1A1A;
    --tiger-white: #F8F9FA;
    --tiger-gray: #6C757D;
    --tiger-gold: #FFD700;
    
    /* Spacing */
    --space-xs: 0.5rem;
    --space-sm: 1rem;
    --space-md: 2rem;
    --space-lg: 4rem;
    --space-xl: 8rem;
}

/* Reset & Base Styles */
* {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
}

body {
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, sans-serif;
    line-height: 1.6;
    color: var(--tiger-black);
    background-color: var(--tiger-white);
    overflow-x: hidden;
}

/* Typography */
h1, h2, h3 {
    font-weight: 700;
    line-height: 1.2;
}

h1 {
    font-size: 3.5rem;
    margin-bottom: var(--space-md);
}

h2 {
    font-size: 2.5rem;
    margin-bottom: var(--space-lg);
    text-align: center;
}

h3 {
    font-size: 1.5rem;
    margin-bottom: var(--space-sm);
}

p {
    margin-bottom: var(--space-sm);
    color: var(--tiger-gray);
}

/* Layout Components */
.header {
    background-color: var(--tiger-black);
    padding: var(--space-sm) var(--space-md);
    position: sticky;
    top: 0;
    z-index: 1000;
}

.nav {
    display: flex;
    justify-content: space-between;
    align-items: center;
    max-width: 1200px;
    margin: 0 auto;
}

.logo {
    font-size: 1.5rem;
    font-weight: bold;
    color: var(--tiger-orange);
}

.nav-links {
    display: flex;
    list-style: none;
    gap: var(--space-md);
}

.nav-links a {
    color: var(--tiger-white);
    text-decoration: none;
    transition: color 0.3s ease;
}

.nav-links a:hover {
    color: var(--tiger-orange);
}

/* Hero Section */
.hero {
    min-height: 80vh;
    display: flex;
    align-items: center;
    justify-content: center;
    background: linear-gradient(135deg, var(--tiger-black) 0%, #2A2A2A 100%);
    color: var(--tiger-white);
    padding: var(--space-xl) var(--space-md);
    text-align: center;
}

.hero-content {
    max-width: 800px;
}

.highlight {
    color: var(--tiger-orange);
    position: relative;
}

.highlight::after {
    content: '';
    position: absolute;
    bottom: -2px;
    left: 0;
    width: 100%;
    height: 3px;
    background-color: var(--tiger-gold);
    transform: scaleX(0);
    transition: transform 0.3s ease;
}

.highlight:hover::after {
    transform: scaleX(1);
}

/* Features Grid */
.features {
    padding: var(--space-xl) var(--space-md);
    max-width: 1200px;
    margin: 0 auto;
}

.features-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
    gap: var(--space-lg);
    margin-top: var(--space-lg);
}

.feature-card {
    background: white;
    padding: var(--space-lg);
    border-radius: 12px;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
    transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.feature-card:hover {
    transform: translateY(-5px);
    box-shadow: 0 8px 30px rgba(255, 107, 53, 0.2);
}

/* Buttons */
.cta-button {
    background-color: var(--tiger-orange);
    color: white;
    border: none;
    padding: var(--space-sm) var(--space-lg);
    font-size: 1.1rem;
    font-weight: 600;
    border-radius: 50px;
    cursor: pointer;
    transition: all 0.3s ease;
    margin-top: var(--space-md);
}

.cta-button:hover {
    background-color: #E55A2B;
    transform: scale(1.05);
    box-shadow: 0 4px 20px rgba(255, 107, 53, 0.4);
}

/* Footer */
.footer {
    background-color: var(--tiger-black);
    color: var(--tiger-white);
    text-align: center;
    padding: var(--space-lg);
    margin-top: var(--space-xl);
}

/* Responsive Design */
@media (max-width: 768px) {
    h1 {
        font-size: 2.5rem;
    }
    
    h2 {
        font-size: 2rem;
    }
    
    .nav {
        flex-direction: column;
        gap: var(--space-sm);
    }
    
    .nav-links {
        flex-wrap: wrap;
        justify-content: center;
    }
    
    .features-grid {
        grid-template-columns: 1fr;
    }
}

@media (max-width: 480px) {
    h1 {
        font-size: 2rem;
    }
    
    .hero {
        padding: var(--space-lg) var(--space-sm);
    }
    
    .feature-card {
        padding: var(--space-md);
    }
}
EOF
fi

if [ ! -f public/js/script.js ]; then
    echo "⚡ Creating script.js..."
    cat > public/js/script.js << 'EOF'
// Niveau 3 - Substation (Application Logic)
// Tiger IA - Main JavaScript Module
// ScoutAI Architecture - Zero TODO

class TigerApp {
    constructor() {
        this.init();
    }

    init() {
        console.log('🐯 Tiger IA - Application Initializing...');
        
        // DOM Elements
        this.ctaButton = document.getElementById('cta-main');
        this.featureCards = document.querySelectorAll('.feature-card');
        this.navLinks = document.querySelectorAll('.nav-links a');
        
        // Initialize event listeners
        this.setupEventListeners();
        
        // Initial animations
        this.animateOnLoad();
        
        console.log('✅ Tiger IA - Application Ready');
    }

    setupEventListeners() {
        // CTA Button click handler
        if (this.ctaButton) {
            this.ctaButton.addEventListener('click', (e) => {
                this.handleCTAClick(e);
            });
        }

        // Smooth scrolling for navigation links
        this.navLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                this.handleNavClick(e);
            });
        });

        // Feature card hover effects
        this.featureCards.forEach(card => {
            card.addEventListener('mouseenter', () => {
                this.enhanceCard(card);
            });
            
            card.addEventListener('mouseleave', () => {
                this.resetCard(card);
            });
        });

        // Window resize handler for responsive adjustments
        window.addEventListener('resize', () => {
            this.handleResize();
        });
    }

    handleCTAClick(event) {
        event.preventDefault();
        
        // Visual feedback
        this.ctaButton.textContent = 'Chargement...';
        this.ctaButton.disabled = true;
        
        // Simulate async action (in real app, this would be an API call)
        setTimeout(() => {
            alert('🚀 Bienvenue chez Tiger IA !\n\nNotre équipe vous contactera sous peu.');
            this.ctaButton.textContent = 'Expérience Lancée !';
            
            // Reset button after delay
            setTimeout(() => {
                this.ctaButton.textContent = 'Démarrer l\'Expérience';
                this.ctaButton.disabled = false;
            }, 2000);
        }, 800);
    }

    handleNavClick(event) {
        const href = event.currentTarget.getAttribute('href');
        
        if (href.startsWith('#')) {
            event.preventDefault();
            const targetId = href.substring(1);
            const targetElement = document.getElementById(targetId);
            
            if (targetElement) {
                window.scrollTo({
                    top: targetElement.offsetTop - 80,
                    behavior: 'smooth'
                });
            }
        }
    }

    enhanceCard(card) {
        // Add visual enhancement on hover
        card.style.transform = 'translateY(-8px) scale(1.02)';
        
        // Add subtle glow effect
        card.style.boxShadow = '0 12px 40px rgba(255, 107, 53, 0.25)';
    }

    resetCard(card) {
        // Reset card styles
        card.style.transform = '';
        card.style.boxShadow = '';
    }

    animateOnLoad() {
        // Animate feature cards with staggered delay
        this.featureCards.forEach((card, index) => {
            card.style.opacity = '0';
            card.style.transform = 'translateY(20px)';
            
            setTimeout(() => {
                card.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
                card.style.opacity = '1';
                card.style.transform = 'translateY(0)';
            }, 100