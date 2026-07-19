'use strict';

/**
 * 🐯 PakoCompressor — Compression des gros payloads
 * ================================================================
 * Mini Dor #8: Compresse les payloads > 1024 bytes avant envoi
 * Ported from QoD gateway/src/index.ts:encode()/decode()
 *
 * Utilise la compression deflate via pako (compatible browser + node).
 * Fallback gracieux si pako n'est pas installé.
 *
 * Usage:
 *   const { encode, decode, shouldCompress } = require('./pakoCompressor');
 *   const compressed = encode(largePayload);
 *   const original   = decode(compressed);
 */

const COMPRESS_THRESHOLD = 1024; // bytes — compresser si > 1KB
let pako = null;

// Chargement robuste de pako
try {
    pako = require('pako');
    if (pako) {
        console.log('[PakoCompressor] ✅ pako disponible — compression prête');
    }
} catch (e) {
    // Tentative de résolution via chemin absolu si le require simple échoue (cas Windows/TSX)
    try {
        const pakoPath = require.resolve('pako', { paths: [process.cwd(), __dirname] });
        pako = require(pakoPath);
        console.log('[PakoCompressor] ✅ pako résolu manuellement — compression activée');
    } catch (e2) {
        console.warn('[PakoCompressor] ⚠️ pako non détecté — compression désactivée');
    }
}

/**
 * Compresse un objet/string si supérieur au seuil
 * @param {any} data — Données à compresser (object ou string)
 * @returns {{ compressed: boolean, data: string }}
 */
function encode(data) {
    if (!pako) {
        return { compressed: false, data: typeof data === 'string' ? data : JSON.stringify(data) };
    }

    const raw = typeof data === 'string' ? data : JSON.stringify(data);
    const byteLen = Buffer.byteLength(raw, 'utf8');

    if (byteLen <= COMPRESS_THRESHOLD) {
        return { compressed: false, data: raw, originalSize: byteLen };
    }

    try {
        const compressed = pako.deflate(raw);
        const b64 = Buffer.from(compressed).toString('base64');

        console.log(`[PakoCompressor] ⚡ Compressé: ${byteLen} → ${b64.length} bytes (${Math.round((1 - b64.length / byteLen) * 100)}% réduction)`);

        return {
            compressed: true,
            data: b64,
            originalSize: byteLen,
            compressedSize: b64.length
        };
    } catch (err) {
        console.error('[PakoCompressor] ❌ Erreur compression:', err.message);
        return { compressed: false, data: raw };
    }
}

/**
 * Décompresse un payload compressé
 * @param {{ compressed: boolean, data: string }} payload
 * @returns {string}
 */
function decode(payload) {
    if (!payload || !payload.compressed || !pako) {
        return typeof payload === 'string' ? payload : (payload?.data || '');
    }

    try {
        const buffer = Buffer.from(payload.data, 'base64');
        const inflated = pako.inflate(buffer, { to: 'string' });
        return inflated;
    } catch (err) {
        console.error('[PakoCompressor] ❌ Erreur décompression:', err.message);
        return payload.data || '';
    }
}

/**
 * Vérifie si un payload doit être compressé
 * @param {any} data
 * @returns {boolean}
 */
function shouldCompress(data) {
    if (!pako) return false;
    const raw = typeof data === 'string' ? data : JSON.stringify(data);
    return Buffer.byteLength(raw, 'utf8') > COMPRESS_THRESHOLD;
}

/**
 * Middleware Express pour compression automatique des grandes réponses
 */
function compressionMiddleware(req, res, next) {
    const originalJson = res.json.bind(res);
    res.json = (data) => {
        if (!pako || !data) return originalJson(data);

        const raw = JSON.stringify(data);
        const byteLen = Buffer.byteLength(raw, 'utf8');

        if (byteLen <= COMPRESS_THRESHOLD) {
            return originalJson(data);
        }

        // Compresser si client accepte
        const acceptEncoding = req.headers['accept-encoding'] || '';
        if (acceptEncoding.includes('deflate')) {
            try {
                const compressed = pako.deflate(raw);
                res.setHeader('Content-Encoding', 'deflate');
                res.setHeader('Content-Type', 'application/json');
                return res.send(Buffer.from(compressed));
            } catch {
                return originalJson(data);
            }
        }

        return originalJson(data);
    };
    next();
}

/**
 * Stats d'utilisation
 */
let _stats = { compressions: 0, totalSaved: 0, decompressions: 0 };

function getStats() {
    return {
        ..._stats,
        pakoAvailable: !!pako,
        threshold: `${COMPRESS_THRESHOLD} bytes`
    };
}

module.exports = {
    encode,
    decode,
    shouldCompress,
    compressionMiddleware,
    getStats,
    COMPRESS_THRESHOLD,
    isAvailable: () => !!pako
};
