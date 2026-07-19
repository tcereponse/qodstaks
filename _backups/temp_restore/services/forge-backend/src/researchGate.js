/**
 * researchGate.js — Forge 2.0 Research Gate
 * ============================================================
 * Brave Search API integration with AI-powered digest.
 * Provides web-grounded context for blueprint generation.
 *
 * Required env:
 *   BRAVE_API_KEY — Brave Search Subscription Token
 *                   (https://api.search.brave.com/app/keys)
 *                   If absent, all calls return empty context (graceful degradation).
 *
 * Exports:
 *   searchBrave(query, count)          — raw Brave Search results
 *   researchAndDigest(query, digestFn) — search + AI one-paragraph summary
 *   researchForProject(idea, stack, digestFn) — 3-angle project research
 *   clearCache()                       — flush in-memory cache
 */

'use strict';

const https = require('https');

// ── In-memory cache ────────────────────────────────────────────
const CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour
const _cache = new Map();

function _cacheGet(key) {
    const entry = _cache.get(key);
    if (!entry) return null;
    if (Date.now() - entry.ts > CACHE_TTL_MS) {
        _cache.delete(key);
        return null;
    }
    return entry.value;
}

function _cacheSet(key, value) {
    _cache.set(key, { value, ts: Date.now() });
}

function clearCache() {
    _cache.clear();
}

// ── Brave Search API call ──────────────────────────────────────
/**
 * Call Brave Search API.
 * @param {string} query
 * @param {number} count — number of results (1–20, default 5)
 * @returns {Promise<Array<{title, url, description}>>}
 */
async function searchBrave(query, count = 5) {
    const apiKey = process.env.BRAVE_API_KEY;
    if (!apiKey) {
        console.warn('[ResearchGate] BRAVE_API_KEY not set — skipping web search.');
        return [];
    }

    const cacheKey = `brave::${query}::${count}`;
    const cached = _cacheGet(cacheKey);
    if (cached) {
        console.log(`[ResearchGate] Cache hit for: "${query}"`);
        return cached;
    }

    const encodedQuery = encodeURIComponent(query);
    const options = {
        hostname: 'api.search.brave.com',
        path: `/res/v1/web/search?q=${encodedQuery}&count=${count}&search_lang=en&result_filter=web`,
        method: 'GET',
        headers: {
            'Accept': 'application/json',
            'Accept-Encoding': 'gzip',
            'X-Subscription-Token': apiKey
        }
    };

    return new Promise((resolve, reject) => {
        const req = https.request(options, (res) => {
            const chunks = [];
            res.on('data', chunk => chunks.push(chunk));
            res.on('end', () => {
                try {
                    const raw = Buffer.concat(chunks).toString('utf-8');
                    const json = JSON.parse(raw);
                    const results = (json.web?.results || []).map(r => ({
                        title: r.title || '',
                        url: r.url || '',
                        description: r.description || r.extra_snippets?.[0] || ''
                    }));
                    _cacheSet(cacheKey, results);
                    resolve(results);
                } catch (e) {
                    reject(new Error(`[ResearchGate] JSON parse error: ${e.message}`));
                }
            });
        });

        req.setTimeout(8000, () => {
            req.destroy(new Error('[ResearchGate] Brave Search timeout (8s)'));
        });

        req.on('error', (e) => reject(e));
        req.end();
    });
}

// ── AI Digest ──────────────────────────────────────────────────
/**
 * Search + AI-powered one-paragraph digest.
 * @param {string} query — search query
 * @param {Function} digestFn — async (prompt) => string  (inject generateText from aiService)
 * @param {number} count — number of results to digest
 * @returns {Promise<string>} — concise research paragraph, or '' on failure
 */
async function researchAndDigest(query, digestFn, count = 5) {
    try {
        const results = await searchBrave(query, count);
        if (!results.length) return '';

        const snippets = results
            .map((r, i) => `[${i + 1}] ${r.title}\n${r.description}\n(${r.url})`)
            .join('\n\n');

        const prompt = `
You are a technical research assistant. Summarize the following web search results about: "${query}"

SEARCH RESULTS:
${snippets}

Write a concise technical paragraph (3-5 sentences) synthesizing the key findings relevant to software development. 
Focus on: patterns, best practices, popular libraries/tools, and real-world adoption.
Be factual. No opinions. End with a "Key takeaway:" sentence.
`;
        const digest = await digestFn(prompt, 512, 0.3);
        return digest.trim();
    } catch (e) {
        console.warn(`[ResearchGate] researchAndDigest failed for "${query}": ${e.message}`);
        return '';
    }
}

// ── Project Research Orchestrator ─────────────────────────────
/**
 * Run 3 parallel research angles for a project idea.
 * Returns a formatted researchContext string ready to inject into blueprint prompts.
 *
 * @param {string} projectIdea — user's project description
 * @param {object|null} stack  — { id, label } from stacks.json
 * @param {Function} digestFn  — async (prompt, maxTokens, temperature) => string
 * @returns {Promise<string>} — multi-section research context block
 */
async function researchForProject(projectIdea, stack, digestFn) {
    const apiKey = process.env.BRAVE_API_KEY;
    if (!apiKey) {
        return ''; // graceful degradation — no key, no research
    }

    const stackLabel = stack?.label || stack?.id || 'modern web';
    const shortIdea = projectIdea.slice(0, 120).trim();

    const queries = [
        {
            key: 'similar_apps',
            query: `${shortIdea} SaaS examples best practices 2024 2025`,
            label: 'Similar Apps & Market Patterns'
        },
        {
            key: 'stack_best_practices',
            query: `${stackLabel} production best practices architecture 2024 2025`,
            label: `${stackLabel} Stack Best Practices`
        },
        {
            key: 'npm_packages',
            query: `best npm packages libraries ${stackLabel} ${shortIdea.split(' ').slice(0, 4).join(' ')} 2025`,
            label: 'Recommended Libraries & Packages'
        }
    ];

    console.log(`[ResearchGate] Researching "${shortIdea}" (${stackLabel}) — ${queries.length} parallel queries...`);
    const startTime = Date.now();

    const results = await Promise.allSettled(
        queries.map(q => researchAndDigest(q.query, digestFn))
    );

    const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
    console.log(`[ResearchGate] Research complete in ${elapsed}s`);

    const sections = queries.map((q, i) => {
        const res = results[i];
        const content = res.status === 'fulfilled' && res.value
            ? res.value
            : '_No data available for this angle._';
        return `### ${q.label}\n${content}`;
    });

    const nonEmpty = sections.filter(s => !s.includes('_No data available'));
    if (!nonEmpty.length) return '';

    return [
        '## Web Research Context (Real-World Signals)',
        '_Sources: Brave Search API — Retrieved ' + new Date().toISOString().split('T')[0] + '_',
        '',
        ...sections
    ].join('\n\n');
}

// ── npm Registry Version Check ─────────────────────────────────
/**
 * S3.3 — Fetch latest versions from npm registry.
 * @param {string[]} packages — list of npm package names
 * @returns {Promise<Record<string, string|null>>} — { packageName: "1.2.3" | null }
 */
async function fetchNpmVersions(packages) {
    if (!Array.isArray(packages) || packages.length === 0) return {};

    const results = await Promise.allSettled(
        packages.map(pkg =>
            new Promise((resolve) => {
                const req = https.request({
                    hostname: 'registry.npmjs.org',
                    path: `/${encodeURIComponent(pkg)}/latest`,
                    method: 'GET',
                    headers: { 'Accept': 'application/json' }
                }, (res) => {
                    const chunks = [];
                    res.on('data', c => chunks.push(c));
                    res.on('end', () => {
                        try {
                            const json = JSON.parse(Buffer.concat(chunks).toString('utf-8'));
                            resolve({ pkg, version: json.version || null });
                        } catch (e) {
                            resolve({ pkg, version: null });
                        }
                    });
                });
                req.setTimeout(5000, () => { req.destroy(); resolve({ pkg, version: null }); });
                req.on('error', () => resolve({ pkg, version: null }));
                req.end();
            })
        )
    );

    return results.reduce((acc, r) => {
        if (r.status === 'fulfilled') {
            acc[r.value.pkg] = r.value.version;
        }
        return acc;
    }, {});
}

// ── Raw Results Formatter (for API endpoint) ───────────────────
/**
 * Return structured results for the /api/research endpoint.
 * @param {string} query
 * @param {number} count
 * @returns {Promise<{query, results, cached, timestamp}>}
 */
async function rawSearch(query, count = 10) {
    const results = await searchBrave(query, count);
    return {
        query,
        results,
        count: results.length,
        timestamp: new Date().toISOString(),
        apiKeyPresent: Boolean(process.env.BRAVE_API_KEY)
    };
}

module.exports = {
    searchBrave,
    researchAndDigest,
    researchForProject,
    fetchNpmVersions,
    rawSearch,
    clearCache
};
