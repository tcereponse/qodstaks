const fs = require('fs').promises;
const path = require('path');

class UIDoctorService {
    /**
     * Effectue un audit esthétique et structurel du projet
     */
    static async auditUI(projectPath) {
        const diagnostics = [];
        const indexPath = path.join(projectPath, 'index.html');

        try {
            if (!(await this.fileExists(indexPath))) {
                return { success: true, issues: [{ file: 'index.html', type: 'warning', message: 'Fichier HTML principal manquant.', recommendation: 'Créer un index.html' }] };
            }

            const content = await fs.readFile(indexPath, 'utf8');

            // 1. Vérification Tailwind
            if (!content.includes('cdn.tailwindcss.com') && !content.includes('tailwind')) {
                diagnostics.push({
                    file: 'index.html',
                    line: 1,
                    type: 'aesthetic',
                    message: 'Tailwind CSS n\'est pas détecté.',
                    recommendation: 'Injecter le CDN Tailwind pour un design moderne.'
                });
            }

            // 2. Vérification Google Fonts
            if (!content.includes('fonts.googleapis.com')) {
                diagnostics.push({
                    file: 'index.html',
                    line: 1,
                    type: 'aesthetic',
                    message: 'Utilisation de polices système génériques détectée.',
                    recommendation: 'Utiliser "Inter" ou "Outfit" pour un look premium.'
                });
            }

            // 3. Vérification Glassmorphism
            if (!content.includes('glass')) {
                diagnostics.push({
                    file: 'index.html',
                    line: 1,
                    type: 'aesthetic',
                    message: 'L\'interface manque de profondeur visuelle.',
                    recommendation: 'Appliquer des effets de flou (Glassmorphism).'
                });
            }

            return { success: true, issues: diagnostics };
        } catch (error) {
            console.error('[UI Doctor] Audit failed:', error);
            return { success: false, error: error.message };
        }
    }

    /**
     * Applique une refonte Premium (Standard Tiger)
     */
    static async applyPremiumRefit(projectPath) {
        try {
            const indexPath = path.join(projectPath, 'index.html');
            if (!(await this.fileExists(indexPath))) throw new Error('index.html manquant');

            let content = await fs.readFile(indexPath, 'utf8');

            // 1. Injection Tailwind CDN
            if (!content.includes('cdn.tailwindcss.com')) {
                content = content.replace('</head>', `    <script src="https://cdn.tailwindcss.com"></script>\n</head>`);
            }

            // 2. Injection Google Fonts & Premium CSS
            const premiumHead = `
    <!-- Tiger Premium UI -->
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600&family=Outfit:wght@600;700&display=swap" rel="stylesheet">
    <style>
        :root { 
            --tiger-orange: #FF6B35; 
            --tiger-dark: #0D1117; 
            --tiger-accent: #6366F1;
            --tiger-glass: rgba(15, 23, 42, 0.8);
        }
        body { font-family: 'Inter', sans-serif; background: var(--tiger-dark); color: #cbd5e1; }
        h1, h2, h3, .premium-font { font-family: 'Outfit', sans-serif; }
        .glass { 
            background: var(--tiger-glass); 
            backdrop-filter: blur(12px); 
            border: 1px solid rgba(255, 255, 255, 0.1); 
            box-shadow: 0 8px 32px 0 rgba(0, 0, 0, 0.37);
        }
        .btn-premium {
            background: linear-gradient(135deg, var(--tiger-orange), #ff9f1c);
            color: white;
            font-weight: 800;
            text-transform: uppercase;
            letter-spacing: 0.1em;
            transition: all 0.3s ease;
        }
        .btn-premium:hover { transform: translateY(-2px); box-shadow: 0 5px 15px rgba(255, 107, 53, 0.4); }
    </style>
</head>`;

            if (!content.includes('Tiger Premium UI')) {
                content = content.replace('</head>', premiumHead);
            }

            // 3. Réparation Navigation (si patterns nav détectés)
            content = content.replace(/class="nav-item"/g, 'class="nav-item cursor-pointer hover:text-orange-400 transition-colors"');

            await fs.writeFile(indexPath, content);

            return {
                success: true,
                reply: "✅ Premium Refit appliqué ! Votre projet utilise désormais Tailwind, des polices Google Fonts et des styles Glassmorphism Tiger. 🐯✨"
            };
        } catch (error) {
            console.error('[UI Doctor] Refit failed:', error);
            return { success: false, error: error.message };
        }
    }

    static async fileExists(p) {
        try { await fs.access(p); return true; } catch { return false; }
    }
}

module.exports = UIDoctorService;
