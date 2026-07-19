'use strict';

/**
 * 🐯 Smart Cache — AdaptiveCache + RequestMemoizer
 * ================================================================
 * Mini Dor #5: Cache multi-niveaux pour toutes les requêtes coûteuses.
 * Ported & enhanced from QoD gateway/services/project-manager.ts
 *
 * Features:
 *   AdaptiveCache   — TTL cache générique avec auto-eviction
 *   RequestMemoizer — Déduplication des requêtes identiques in-flight
 *   PerformanceTracker — Tracking des hit/miss ratios
 *
 * Usage:
 *   const cache = new AdaptiveCache({ ttl: 60, maxSize: 500 });
 *   cache.set('key', value);
 *   const value = cache.get('key'); // null si expiré
 *
 *   const memo = new RequestMemoizer();
 *   const result = await memo.deduplicate('key', () => expensiveFn());
 */

// ── AdaptiveCache ───────────────────────────────────────────────
class AdaptiveCache {
    /**
     * @param {Object} opts
     * @param {number} opts.ttl       — TTL en secondes (défaut: 300s = 5min)
     * @param {number} opts.maxSize   — Nombre max d'entrées (défaut: 1000)
     * @param {string} opts.name      — Nom pour les logs (défaut: 'cache')
     */
    constructor(opts = {}) {
        this.ttl = (opts.ttl || 300) * 1000; // en ms
        this.maxSize = opts.maxSize || 1000;
        this.name = opts.name || 'cache';
        this._store = new Map();
        this._stats = { hits: 0, misses: 0, evictions: 0 };
    }

    /**
     * Lit une valeur du cache. Retourne null si absente ou expirée.
     */
    get(key) {
        const entry = this._store.get(key);
        if (!entry) {
            this._stats.misses++;
            return null;
        }
        if (Date.now() - entry.ts > this.ttl) {
            this._store.delete(key);
            this._stats.evictions++;
            this._stats.misses++;
            return null;
        }
        this._stats.hits++;
        return entry.value;
    }

    /**
     * Écrit une valeur dans le cache. Evicte les entrées les plus anciennes si maxSize atteint.
     */
    set(key, value, customTtlSeconds = null) {
        if (this._store.size >= this.maxSize) {
            // LRU-lite: supprimer la première entrée (FIFO)
            const firstKey = this._store.keys().next().value;
            this._store.delete(firstKey);
            this._stats.evictions++;
        }
        this._store.set(key, {
            value,
            ts: Date.now(),
            ttl: customTtlSeconds ? customTtlSeconds * 1000 : this.ttl
        });
    }

    /**
     * Invalidation manuelle d'une clé
     */
    delete(key) {
        this._store.delete(key);
    }

    /**
     * Vide tout le cache
     */
    clear() {
        this._store.clear();
        console.log(`[SmartCache:${this.name}] 🧹 Cache vidé`);
    }

    /**
     * Nettoie les entrées expirées
     */
    purgeExpired() {
        const now = Date.now();
        let count = 0;
        for (const [key, entry] of this._store.entries()) {
            if (now - entry.ts > (entry.ttl || this.ttl)) {
                this._store.delete(key);
                count++;
            }
        }
        if (count > 0) console.log(`[SmartCache:${this.name}] 🗑️ ${count} entrées purgées`);
        return count;
    }

    /**
     * Stats du cache
     */
    getStats() {
        const total = this._stats.hits + this._stats.misses;
        return {
            ...this._stats,
            size: this._store.size,
            hitRate: total > 0 ? Math.round((this._stats.hits / total) * 100) + '%' : 'N/A'
        };
    }

    /**
     * Wraps une fonction async avec le cache.
     * Si la clé est dans le cache, retourne la valeur cachée.
     * Sinon, exécute la fonction et cache le résultat.
     */
    async wrap(key, asyncFn, customTtlSeconds = null) {
        const cached = this.get(key);
        if (cached !== null) {
            console.log(`⚡ [SmartCache:${this.name}] Hit: "${key}"`);
            return cached;
        }

        console.log(`🔍 [SmartCache:${this.name}] Miss: "${key}" — executing...`);
        const result = await asyncFn();
        this.set(key, result, customTtlSeconds);
        return result;
    }
}

// ── RequestMemoizer ─────────────────────────────────────────────
/**
 * Déduplication des requêtes identiques in-flight.
 * Si deux requêtes identiques arrivent simultanément,
 * la seconde attend le résultat de la première au lieu de re-executer.
 */
class RequestMemoizer {
    constructor() {
        this._inflight = new Map();
    }

    /**
     * @param {string} key        — Clé unique pour la requête
     * @param {Function} asyncFn  — Fonction async à exécuter
     */
    async deduplicate(key, asyncFn) {
        if (this._inflight.has(key)) {
            console.log(`🔄 [Memoizer] Dedup: "${key}" — awaiting inflight...`);
            return this._inflight.get(key);
        }

        const promise = asyncFn().finally(() => {
            this._inflight.delete(key);
        });

        this._inflight.set(key, promise);
        return promise;
    }

    get inflightCount() {
        return this._inflight.size;
    }
}

// ── Pre-built cache instances ────────────────────────────────────
const CACHES = {
    // Cache pour les projets (liste des dossiers)
    projects: new AdaptiveCache({ ttl: 30, maxSize: 100, name: 'projects' }),

    // Cache pour les recherches Brave (1 heure)
    research: new AdaptiveCache({ ttl: 3600, maxSize: 500, name: 'research' }),

    // Cache pour les réponses IA répétitives (30 min)
    ai: new AdaptiveCache({ ttl: 1800, maxSize: 200, name: 'ai' }),

    // Cache pour les fichiers lus (5 min)
    files: new AdaptiveCache({ ttl: 300, maxSize: 1000, name: 'files' }),

    // Cache pour les stacks/configs
    config: new AdaptiveCache({ ttl: 600, maxSize: 50, name: 'config' })
};

// Auto-purge toutes les 5 minutes
setInterval(() => {
    for (const cache of Object.values(CACHES)) {
        cache.purgeExpired();
    }
}, 5 * 60 * 1000);

// ── Global Memoizer instance ────────────────────────────────────
const globalMemoizer = new RequestMemoizer();

// ── SmartCache summary for /api/status ─────────────────────────
function getCacheStats() {
    const stats = {};
    for (const [name, cache] of Object.entries(CACHES)) {
        stats[name] = cache.getStats();
    }
    return stats;
}

module.exports = {
    AdaptiveCache,
    RequestMemoizer,
    CACHES,
    globalMemoizer,
    getCacheStats
};
