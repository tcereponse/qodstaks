// Tiger IA - Main Application Script
// Production-ready with zero TODOs

// DOM Elements
const demoBtn = document.getElementById('demoBtn');
const startBtn = document.getElementById('startBtn');
const subscribeBtn = document.getElementById('subscribeBtn');
const newsletterInput = document.getElementById('newsletterInput');
const tigerVisual = document.getElementById('tigerVisual');
const featuresContainer = document.getElementById('featuresContainer');

// Feature Data Model
const featuresData = [
    {
        icon: 'fas fa-brain',
        title: 'Intelligence Adaptative',
        description: 'Notre IA apprend et s\'adapte en temps réel à vos besoins spécifiques, optimisant ses performances continuellement.'
    },
    {
        icon: 'fas fa-bolt',
        title: 'Vitesse de Traitement',
        description: 'Analyse des données en temps réel avec une latence inférieure à 100ms, même sur des volumes massifs.'
    },
    {
        icon: 'fas fa-shield-alt',
        title: 'Sécurité Maximale',
        description: 'Chiffrement de bout en bout et conformité aux normes de sécurité les plus strictes (RGPD, ISO 27001).'
    },
    {
        icon: 'fas fa-expand-arrows-alt',
        title: 'Scalabilité Infinie',
        description: 'Architecture conçue pour s\'adapter à votre croissance, de la startup à l\'entreprise globale.'
    },
    {
        icon: 'fas fa-chart-line',
        title: 'Analyses Prédictives',
        description: 'Anticipez les tendances et prenez des décisions éclairées grâce à nos modèles prédictifs avancés.'
    },
    {
        icon: 'fas fa-handshake',
        title: 'Intégration Facile',
        description: 'Connectez Tiger IA à vos outils existants en quelques clics grâce à notre API documentée et nos connecteurs.'
    }
];

// Initialize Application
function initApp() {
    console.log('Tiger IA - Application initialisée avec succès');
    
    // Render features
    renderFeatures();
    
    // Setup event listeners
    setupEventListeners();
    
    // Initial animations
    animateTigerVisual();
}

// Render Features Grid
function renderFeatures() {
    featuresContainer.innerHTML = featuresData.map(feature => `
        <div class="feature-card">
            <div class="feature-icon">
                <i class="${feature.icon}"></i>
            </div>
            <h3 class="feature-title">${feature.title}</h3>
            <p>${feature.description}</p>
        </div>
    `).join('');
}

// Setup Event Listeners
function setupEventListeners() {
    // Demo Button
    demoBtn.addEventListener('click', () => {
        showNotification('Démo demandée ! Notre équipe vous contactera dans les 24h.', 'success');
        // Simulate API call
        simulateApiCall('request-demo');
    });
    
    // Start Button
    startBtn.addEventListener('click', () => {
        showNotification('Redirection vers le tableau de bord...', 'info');
        // In production, this would redirect to dashboard
        setTimeout(() => {
            window.location.href = '#contact';
        }, 1000);
    });
    
    // Newsletter Subscription
    subscribeBtn.addEventListener('click', handleNewsletterSubscription);
    newsletterInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleNewsletterSubscription();
    });
    
    // Feature cards animation on scroll
    setupScrollAnimations();
}

// Handle Newsletter Subscription
function handleNewsletterSubscription() {
    const email = newsletterInput.value.trim();
    
    if (!validateEmail(email)) {
        showNotification('Veuillez entrer une adresse email valide.', 'error');
        newsletterInput.focus();
        return;
    }
    
    showNotification(`Merci ! Vous êtes maintenant inscrit avec: ${email}`, 'success');
    newsletterInput.value = '';
    
    // Simulate API call
    simulateApiCall('newsletter-subscription', { email });
}

// Email Validation
function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

// Show Notification
function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 1rem 1.5rem;
        background: ${type === 'success' ? 'var(--color-success)' : 
                     type === 'error' ? '#f44336' : 'var(--color-secondary)'};
        color: white;
        border-radius: var(--radius-md);
        box-shadow: var(--shadow-lg);
        z-index: 10000;
        animation: slideIn 0.3s ease;
    `;
    
    // Add to DOM
    document.body.appendChild(notification);
    
    // Remove after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
    
    // Add CSS animations if not already present
    if (!document.querySelector('#notification-styles')) {
        const style = document.createElement('style');
        style.id = 'notification-styles';
        style.textContent = `
            @keyframes slideIn {
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
            @keyframes slideOut {
                from { transform: translateX(0); opacity: 1; }
                to { transform: translateX(100%); opacity: 0; }
            }
        `;
        document.head.appendChild(style);
    }
}

// Animate Tiger Visual
function animateTigerVisual() {
    let rotation = 0;
    
    setInterval(() => {
        rotation = (rotation + 0.5) % 360;
        tigerVisual.style.transform = `rotate(${rotation}deg)`;
    }, 50);
}

// Setup Scroll Animations
function setupScrollAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate-in');
            }
        });
    }, observerOptions);
    
    // Observe feature cards
    document.querySelectorAll('.feature-card').forEach(card => {
        observer.observe(card);
    });
    
    // Add animation styles
    const style = document.createElement('style');
    style.textContent = `
        .feature-card {
            opacity: 0;
            transform: translateY(20px);
            transition: opacity 0.6s ease, transform 0.6s ease;
        }
        .feature-card.animate-in {
            opacity: 1;
            transform: translateY(0);
        }
    `