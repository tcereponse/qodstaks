'use strict';

/**
 * 🐯 JWT Auth Middleware — Authentication Tiger IA
 * ================================================================
 * Mini Dor #7.5: Middleware d'authentification JWT pour forge-backend
 * Ported from QoD gateway/src/services/auth-service.ts
 *
 * Modes:
 *   - DEV mode (TIGER_AUTH_DISABLED=true): bypass complet, log seul
 *   - PROD mode: vérifie le JWT dans Authorization: Bearer <token>
 *
 * Env vars:
 *   TIGER_JWT_SECRET    — Secret pour signer/vérifier les JWTs
 *   TIGER_ACCESS_CODE   — Code d'accès pour obtenir un token (/api/auth/login)
 *   TIGER_AUTH_DISABLED — 'true' pour désactiver auth en dev
 *
 * Usage:
 *   const { requireAuth, optionalAuth, createToken } = require('./jwtAuth');
 *   app.get('/api/protected', requireAuth, handler);
 */

const crypto = require('crypto');

const JWT_SECRET = process.env.TIGER_JWT_SECRET || 'tiger-secret-dev-key-change-in-production';
const ACCESS_CODE = process.env.TIGER_ACCESS_CODE || 'tiger2025';
const AUTH_DISABLED = process.env.TIGER_AUTH_DISABLED === 'true' || process.env.NODE_ENV === 'development';

// ── Simple JWT impl (sans dépendance externe) ───────────────────
function base64urlEncode(str) {
    return Buffer.from(str).toString('base64url');
}

function base64urlDecode(str) {
    return Buffer.from(str, 'base64url').toString('utf8');
}

function signHmac(data, secret) {
    return crypto.createHmac('sha256', secret).update(data).digest('base64url');
}

/**
 * Crée un token JWT simple (HS256)
 * @param {Object} payload
 * @param {number} expiresInSeconds
 */
function createToken(payload = {}, expiresInSeconds = 86400 * 7) {
    const header = base64urlEncode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
    const exp = Math.floor(Date.now() / 1000) + expiresInSeconds;
    const body = base64urlEncode(JSON.stringify({ ...payload, exp, iat: Math.floor(Date.now() / 1000) }));
    const signature = signHmac(`${header}.${body}`, JWT_SECRET);
    return `${header}.${body}.${signature}`;
}

/**
 * Vérifie et décode un token JWT
 * @param {string} token
 * @returns {{ valid: boolean, payload?: Object, error?: string }}
 */
function verifyToken(token) {
    if (!token) return { valid: false, error: 'Token manquant' };

    try {
        const parts = token.split('.');
        if (parts.length !== 3) return { valid: false, error: 'Format JWT invalide' };

        const [header, body, signature] = parts;
        const expectedSig = signHmac(`${header}.${body}`, JWT_SECRET);

        if (signature !== expectedSig) {
            return { valid: false, error: 'Signature JWT invalide' };
        }

        const payload = JSON.parse(base64urlDecode(body));

        if (payload.exp && payload.exp < Math.floor(Date.now() / 1000)) {
            return { valid: false, error: 'Token expiré' };
        }

        return { valid: true, payload };
    } catch (err) {
        return { valid: false, error: `JWT error: ${err.message}` };
    }
}

// ── Middleware Express ───────────────────────────────────────────

/**
 * Middleware d'auth obligatoire.
 * En mode DEV (TIGER_AUTH_DISABLED=true), laisse passer tout.
 */
function requireAuth(req, res, next) {
    if (AUTH_DISABLED) {
        req.user = { id: 'dev', role: 'admin', source: 'dev-bypass' };
        return next();
    }

    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'Authorization token manquant. Format: Bearer <token>' });
    }

    const token = authHeader.slice(7);
    const result = verifyToken(token);

    if (!result.valid) {
        return res.status(401).json({ error: result.error });
    }

    req.user = result.payload;
    next();
}

/**
 * Middleware optionnel (n'échoue pas si pas de token).
 * Injecte req.user si token valide.
 */
function optionalAuth(req, res, next) {
    const authHeader = req.headers.authorization || '';
    if (authHeader.startsWith('Bearer ')) {
        const token = authHeader.slice(7);
        const result = verifyToken(token);
        if (result.valid) {
            req.user = result.payload;
        }
    }
    if (!req.user) {
        req.user = { id: 'anonymous', role: 'guest' };
    }
    next();
}

/**
 * Middleware admin-only
 */
function requireAdmin(req, res, next) {
    if (AUTH_DISABLED) {
        req.user = { id: 'dev', role: 'admin' };
        return next();
    }
    requireAuth(req, res, () => {
        if (req.user?.role !== 'admin') {
            return res.status(403).json({ error: 'Admin requis' });
        }
        next();
    });
}

/**
 * Handler pour POST /api/auth/login
 * Accepte le code d'accès et retourne un JWT
 */
function loginHandler(req, res) {
    const { password, code } = req.body || {};
    const provided = password || code || '';

    if (provided !== ACCESS_CODE) {
        return res.status(401).json({ success: false, error: 'Code d\'accès invalide' });
    }

    const token = createToken({ id: 'tiger-user', role: 'admin', source: 'login' });

    console.log('[JwtAuth] 🔑 Token généré pour login');
    res.json({
        success: true,
        token,
        expiresIn: '7 jours',
        message: '🐯 Bienvenue Tiger !'
    });
}

module.exports = {
    requireAuth,
    optionalAuth,
    requireAdmin,
    loginHandler,
    createToken,
    verifyToken,
    AUTH_DISABLED
};
