const fs = require('fs');
const path = require('path');
const AdmZip = require('adm-zip');

/**
 * Génère un fichier ZIP de projet basé sur un prompt et éventuellement des fichiers supplémentaires
 * @param {string} prompt - Le prompt décrivant le projet à générer
 * @param {Object} res - L'objet réponse Express pour envoyer le ZIP
 * @param {Array} additionalFilesContent - Contenu des fichiers additionnels à inclure dans le projet
 */
async function generateProjectZip(prompt, res, additionalFilesContent = []) {
    try {
        // Créer un nouveau fichier zip
        const zip = new AdmZip();

        // Générer une structure de projet basique basée sur le prompt
        const projectStructure = generateProjectStructure(prompt);

        // Ajouter les fichiers de base au ZIP
        for (const [filePath, content] of Object.entries(projectStructure)) {
            zip.addFile(filePath, Buffer.from(content, 'utf8'));
        }

        // Ajouter les fichiers additionnels s'ils existent
        if (additionalFilesContent && additionalFilesContent.length > 0) {
            for (const file of additionalFilesContent) {
                if (file.content) {
                    // Si le fichier a du contenu texte
                    zip.addFile(`additional/${file.fileName}`, Buffer.from(file.content, 'utf8'));
                } else if (file.filePath && fs.existsSync(file.filePath)) {
                    // Si c'est un fichier binaire (comme une image)
                    const fileBuffer = fs.readFileSync(file.filePath);
                    zip.addFile(`additional/${file.fileName}`, fileBuffer);
                }
            }
        }

        // Envoyer le fichier ZIP
        const zipBuffer = zip.toBuffer();
        res.send(zipBuffer);
        
    } catch (error) {
        console.error('Erreur lors de la génération du ZIP:', error);
        throw error;
    }
}

/**
 * Génère une structure de projet basique basée sur un prompt
 * @param {string} prompt - Le prompt décrivant le projet
 * @returns {Object} - Un objet contenant les chemins de fichiers et leur contenu
 */
function generateProjectStructure(prompt) {
    // Déterminer le type de projet à partir du prompt
    const projectType = determineProjectType(prompt);
    
    let structure = {};

    // Structure de base commune
    structure['README.md'] = generateReadme(prompt, projectType);
    structure['package.json'] = generatePackageJson(prompt, projectType);

    // Structure spécifique selon le type de projet
    switch (projectType) {
        case 'web-app':
            structure['index.html'] = generateHtmlTemplate(prompt);
            structure['src/main.js'] = generateJavaScriptEntryPoint();
            structure['styles/main.css'] = generateCssTemplate();
            structure['public/.gitkeep'] = '';
            structure['src/components/.gitkeep'] = '';
            structure['src/utils/.gitkeep'] = '';
            break;

        case 'api-server':
            structure['server.js'] = generateApiServer(prompt);
            structure['routes/.gitkeep'] = '';
            structure['controllers/.gitkeep'] = '';
            structure['models/.gitkeep'] = '';
            structure['middleware/.gitkeep'] = '';
            break;

        case 'react-app':
            structure['src/App.jsx'] = generateReactApp(prompt);
            structure['src/index.jsx'] = generateReactIndex();
            structure['src/index.css'] = generateCssTemplate();
            structure['public/index.html'] = generateHtmlTemplate(prompt);
            structure['package.json'] = generateReactPackageJson(prompt);
            break;

        case 'node-cli':
            structure['bin/cli.js'] = generateCliApp(prompt);
            structure['src/index.js'] = generateNodeModule();
            break;

        default:
            // Structure générique pour les cas non spécifiés
            structure['main.js'] = '// Entry point for your application\n';
            structure['src/.gitkeep'] = '';
            structure['tests/.gitkeep'] = '';
            structure['docs/.gitkeep'] = '';
            break;
    }

    return structure;
}

/**
 * Détermine le type de projet à partir du prompt
 * @param {string} prompt - Le prompt décrivant le projet
 * @returns {string} - Le type de projet
 */
function determineProjectType(prompt) {
    const lowerPrompt = prompt.toLowerCase();
    
    if (lowerPrompt.includes('react') || lowerPrompt.includes('jsx') || lowerPrompt.includes('component')) {
        return 'react-app';
    } else if (lowerPrompt.includes('api') || lowerPrompt.includes('rest') || lowerPrompt.includes('endpoint') || lowerPrompt.includes('server')) {
        return 'api-server';
    } else if (lowerPrompt.includes('cli') || lowerPrompt.includes('command') || lowerPrompt.includes('terminal')) {
        return 'node-cli';
    } else if (lowerPrompt.includes('web') || lowerPrompt.includes('website') || lowerPrompt.includes('frontend')) {
        return 'web-app';
    } else {
        return 'generic';
    }
}

/**
 * Génère un README.md basé sur le prompt
 */
function generateReadme(prompt, projectType) {
    return `# ${extractProjectName(prompt) || 'Nouveau Projet'}

${prompt}

## Installation

\`\`\`bash
npm install
\`\`\`

## Utilisation

\`\`\`bash
npm start
\`\`\`

## Type de projet
${projectType}
`;
}

/**
 * Extrait un nom de projet à partir du prompt
 */
function extractProjectName(prompt) {
    // Essaye d'extraire un nom de projet plausible du prompt
    const matches = prompt.match(/(?:create|make|build)\s+(?:a|an)?\s*([a-zA-Z0-9_-]+)/i);
    if (matches && matches[1]) {
        return matches[1];
    }
    return null;
}

/**
 * Génère un package.json basé sur le prompt et le type de projet
 */
function generatePackageJson(prompt, projectType) {
    const projectName = extractProjectName(prompt) || 'nouveau-projet';
    
    const basePackage = {
        name: projectName.toLowerCase().replace(/\s+/g, '-'),
        version: '1.0.0',
        description: prompt.substring(0, 100) + (prompt.length > 100 ? '...' : ''),
        main: getMainFile(projectType),
        scripts: {
            start: 'node ' + getMainFile(projectType),
            test: 'echo "Error: no test specified" && exit 1'
        },
        author: '',
        license: 'ISC'
    };

    // Ajouter des dépendances spécifiques selon le type de projet
    switch (projectType) {
        case 'react-app':
            basePackage.dependencies = {
                'react': '^18.2.0',
                'react-dom': '^18.2.0'
            };
            basePackage.devDependencies = {
                '@types/react': '^18.2.0',
                '@types/react-dom': '^18.2.0'
            };
            break;
            
        case 'api-server':
            basePackage.dependencies = {
                'express': '^4.18.0'
            };
            break;
            
        case 'web-app':
            basePackage.devDependencies = {
                'live-server': '^1.2.2'
            };
            break;
    }

    return JSON.stringify(basePackage, null, 2);
}

/**
 * Génère un package.json spécifique pour les projets React
 */
function generateReactPackageJson(prompt) {
    const projectName = extractProjectName(prompt) || 'react-app';
    
    return JSON.stringify({
        name: projectName.toLowerCase().replace(/\s+/g, '-'),
        version: '1.0.0',
        description: prompt.substring(0, 100) + (prompt.length > 100 ? '...' : ''),
        main: 'src/index.jsx',
        scripts: {
            start: 'react-scripts start',
            build: 'react-scripts build',
            test: 'react-scripts test',
            eject: 'react-scripts eject'
        },
        dependencies: {
            react: '^18.2.0',
            'react-dom': '^18.2.0',
            'react-scripts': '5.0.1'
        },
        author: '',
        license: 'ISC'
    }, null, 2);
}

/**
 * Renvoie le fichier principal selon le type de projet
 */
function getMainFile(projectType) {
    switch (projectType) {
        case 'react-app': return 'src/index.jsx';
        case 'api-server': return 'server.js';
        case 'node-cli': return 'bin/cli.js';
        case 'web-app': return 'index.html';
        default: return 'main.js';
    }
}

/**
 * Génère un template HTML de base
 */
function generateHtmlTemplate(prompt) {
    const title = extractProjectName(prompt) || 'Nouvelle Application';
    
    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${title}</title>
    <link rel="stylesheet" href="styles/main.css">
</head>
<body>
    <div id="root"></div>
    <script src="src/main.js"></script>
</body>
</html>`;
}

/**
 * Génère un point d'entrée JavaScript de base
 */
function generateJavaScriptEntryPoint() {
    return `// Point d'entrée de l'application
console.log('Application démarrée');

// Fonction principale
function main() {
    console.log('Initialisation de l\'application...');
}

// Démarrer l'application
main();`;
}

/**
 * Génère un template CSS de base
 */
function generateCssTemplate() {
    return `/* Styles principaux de l'application */
body {
    font-family: Arial, sans-serif;
    margin: 0;
    padding: 20px;
    background-color: #f5f5f5;
}

#root {
    max-width: 1200px;
    margin: 0 auto;
}`;
}

/**
 * Génère un serveur API Express de base
 */
function generateApiServer(prompt) {
    return `const express = require('express');
const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());

// Routes
app.get('/', (req, res) => {
    res.json({ message: '${prompt}' });
});

app.get('/health', (req, res) => {
    res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Démarrer le serveur
app.listen(PORT, () => {
    console.log(\`Serveur démarré sur http://localhost:\${PORT}\`);
});
`;
}

/**
 * Génère une application React de base
 */
function generateReactApp(prompt) {
    return `import React from 'react';
import './App.css';

function App() {
  return (
    <div className="App">
      <header className="App-header">
        <h1>${prompt}</h1>
        <p>Bienvenue dans votre nouvelle application React !</p>
      </header>
    </div>
  );
}

export default App;`;
}

/**
 * Génère un index React de base
 */
function generateReactIndex() {
    return `import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);`;
}

/**
 * Génère une application CLI de base
 */
function generateCliApp(prompt) {
    return `#!/usr/bin/env node

const { program } = require('commander');

program
  .name('${extractProjectName(prompt) || 'my-cli'}')
  .description('${prompt}')
  .version('1.0.0');

program.parse();
`;
}

/**
 * Génère un module Node.js de base
 */
function generateNodeModule() {
    return `// Module principal
function main() {
  console.log('Module démarré');
}

module.exports = { main };`;
}

module.exports = {
    generateProjectZip
};