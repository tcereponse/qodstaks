const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const projectRoot = __dirname;
const workspaceRoot = path.resolve(projectRoot, '..');

const config = getDefaultConfig(projectRoot);

// 1. Surveillance du monorepo
config.watchFolders = [workspaceRoot];

// 2. Gestion des node_modules
config.resolver.nodeModulesPaths = [
    path.resolve(projectRoot, 'node_modules'),
    path.resolve(workspaceRoot, 'node_modules'),
];

// Helper pour résoudre les polyfills sans faire planter Node au chargement du config
const resolvePolyfill = (moduleName) => {
    try {
        return require.resolve(moduleName, { paths: [projectRoot] });
    } catch (e) {
        console.warn(`[MetroConfig] Attention: Polyfill ${moduleName} non trouvé.`);
        return path.resolve(projectRoot, 'empty-module.js');
    }
};

// 3. Bloquer les imports Node.js vers des polyfills pour le runtime mobile
config.resolver.extraNodeModules = {
    crypto: resolvePolyfill('react-native-get-random-values'),
    url: resolvePolyfill('url'),
    'url/': resolvePolyfill('url'),
    fs: path.resolve(projectRoot, 'empty-module.js'),
    path: resolvePolyfill('path-browserify'),
    'path/': resolvePolyfill('path-browserify'),
    http: resolvePolyfill('stream-http'),
    https: resolvePolyfill('https-browserify'),
    buffer: resolvePolyfill('buffer'),
    stream: resolvePolyfill('stream-browserify'),
    'stream/': resolvePolyfill('stream-browserify'),
    events: resolvePolyfill('events'),
};

// 4. Forcer le choix de la version BROWSER/MOBILE
config.resolver.resolverMainFields = ['react-native', 'browser', 'main'];
config.resolver.unstable_enableSymlinks = true;

module.exports = config;
