const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const projectRoot = __dirname;
const workspaceRoot = path.resolve(projectRoot, '../..');

const config = getDefaultConfig(projectRoot);

// 1. Monorepo watch folders
config.watchFolders = [workspaceRoot];

// 2. Node modules resolution
config.resolver.nodeModulesPaths = [
    path.resolve(projectRoot, 'node_modules'),
    path.resolve(workspaceRoot, 'node_modules'),
];

// 3. Exclude volatile directories (Forge projects & staks-build)
// These cause ENOENT errors during rapid churn
const exclusionList = [
    /.*\/services\/forge-backend\/projects\/.*/,
    /.*\\services\\forge-backend\\projects\\.*/,
    /.*\/staks-build\/.*/,
    /.*\\staks-build\\.*/,
];

config.resolver.blockList = exclusionList;

// 4. Symlink support (pnpm)
config.resolver.unstable_enableSymlinks = true;

module.exports = config;
