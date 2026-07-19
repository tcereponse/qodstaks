'use strict';

/**
 * phantomPackages.js
 * 
 * Liste des packages npm inexistants ou invalides fréquemment hallucin és par les LLM.
 * Utilisé par depValidator.js pour nettoyer package.json avant npm install.
 */

// Packages qui n'existent PAS sur npm registry
const PHANTOM_PACKAGES = new Set([
  // Convex faux packages
  '@convex-dev/react',
  '@convex-dev/react-query',
  '@convex-dev/next',
  '@convex-dev/hooks',

  // Radix UI inexistants (le vrai package est via shadcn/ui ou @radix-ui/react-*)
  '@radix-ui/react-badge',
  '@radix-ui/react-button',
  '@radix-ui/react-card',
  '@radix-ui/react-input',
  '@radix-ui/react-table',
  '@radix-ui/react-textarea',
  '@radix-ui/react-checkbox',
  '@radix-ui/react-radio',
  '@radix-ui/react-form',
  '@radix-ui/react-text',

  // Types inexistants
  '@types/node-telegram-bot-api',   // n'existe pas avec ce nom exact
  '@types/convex',
  '@types/stripe',                  // stripe a ses propres types depuis v8

  // Génériques hallucinations
  '@clerk/nextjs-server',           // c'est @clerk/nextjs
  'next-auth-v5',                   // c'est next-auth@5
  '@tanstack/react-query-next',
  'convex-helpers/react',           // convex-helpers est un package mais pas ce path
]);

// Versions connues comme invalides → version correcte
const VERSION_CORRECTIONS = {
  'tailwindcss': '^3.4.19',         // ^3.5.x n'existe pas
  '@anthropic-ai/sdk': '^0.39.0',   // ^0.27 trop ancien/invalide selon npm
  'next': '^15.2.0',                // 15.1.6 a CVE critique
  '@clerk/nextjs': '^6.0.0',        // ^5 deprecated
  'lucide-react': '^0.474.0',       // ^0.468 peut manquer en registry
  'eslint-config-next': '15.2.0',   // doit matcher la version de next
};

// Packages souvent oubliés dans package.json mais utilisés dans le code
const COMMONLY_MISSING = {
  // Si on utilise stripe dans le code
  'stripe': 'stripe@^14.0.0',
  '@stripe/stripe-js': '@stripe/stripe-js@^3.0.0',
  // Si on utilise openai
  'openai': 'openai@^4.0.0',
  // Si on utilise anthropic
  '@anthropic-ai/sdk': '@anthropic-ai/sdk@^0.39.0',
  // Si on utilise zod
  'zod': 'zod@^3.23.0',
  // Si middleware clerk
  '@clerk/nextjs': '@clerk/nextjs@^6.0.0',
};

/**
 * Vérifie si un package est fantôme (inexistant sur npm).
 * @param {string} name - Nom du package
 * @returns {boolean}
 */
function isPhantomPackage(name) {
  return PHANTOM_PACKAGES.has(name);
}

/**
 * Retourne la version corrigée si une version invalide est connue.
 * @param {string} name - Nom du package
 * @param {string} version - Version demandée
 * @returns {string|null} - Version corrigée ou null si pas de correction nécessaire
 */
function getCorrectedVersion(name, version) {
  if (VERSION_CORRECTIONS[name]) {
    return VERSION_CORRECTIONS[name];
  }
  return null;
}

/**
 * Filtre un objet dependencies pour retirer les packages fantômes.
 * @param {Object} deps - Objet { packageName: version }
 * @returns {{ cleaned: Object, removed: string[] }}
 */
function removePhantoms(deps) {
  if (!deps) return { cleaned: {}, removed: [] };
  const removed = [];
  const cleaned = {};
  for (const [name, version] of Object.entries(deps)) {
    if (PHANTOM_PACKAGES.has(name)) {
      removed.push(name);
    } else {
      cleaned[name] = version;
    }
  }
  return { cleaned, removed };
}

/**
 * Corrige les versions connues comme invalides.
 * @param {Object} deps - Objet { packageName: version }
 * @returns {{ corrected: Object, changes: Array<{name, old, new}> }}
 */
function fixVersions(deps) {
  if (!deps) return { corrected: {}, changes: [] };
  const changes = [];
  const corrected = { ...deps };
  for (const [name, version] of Object.entries(corrected)) {
    const fixed = getCorrectedVersion(name, version);
    if (fixed && fixed !== version) {
      changes.push({ name, old: version, new: fixed });
      corrected[name] = fixed;
    }
  }
  return { corrected, changes };
}

module.exports = {
  isPhantomPackage,
  getCorrectedVersion,
  removePhantoms,
  fixVersions,
  PHANTOM_PACKAGES,
  VERSION_CORRECTIONS,
  COMMONLY_MISSING,
};
