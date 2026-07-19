'use strict';

/**
 * criticalFiles.js
 * 
 * Définit les fichiers obligatoires par stack ainsi que leur contenu statique.
 * Ces fichiers sont systématiquement absents des projets forgés car trop "infrastructurels"
 * pour être dans le scope de génération AI principal.
 */

/**
 * Fichiers critiques obligatoires par stack.
 * Clé = pattern de détection (nom package dans dependencies)
 * Valeur = liste de fichiers requis
 */
const CRITICAL_FILES_BY_STACK = {
  // Next.js de base
  'next': [
    'lib/utils/cn.ts',
    'lib/utils/format.ts',
  ],
  // Next.js + Clerk
  '@clerk/nextjs': [
    'middleware.ts',
  ],
  // Next.js + Convex
  'convex': [
    'convex/conversations.ts',
    'convex/messages.ts',
  ],
  // Next.js + Prisma
  'prisma': [
    'lib/db.ts',
  ],
  // Next.js + Drizzle
  'drizzle-orm': [
    'lib/db.ts',
  ],
};

/**
 * Contenu STATIQUE pour les fichiers critiques connus.
 * Ces contenus ne nécessitent pas d'appel AI — ils sont universels.
 */
const STATIC_FILE_CONTENTS = {
  'lib/utils/cn.ts': `import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
`,

  'lib/utils/format.ts': `/**
 * Format a date to a human-readable string
 */
export function formatDate(date: Date | number | string): string {
  const d = new Date(date);
  return d.toLocaleDateString('fr-FR', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function formatDateTime(date: Date | number | string): string {
  const d = new Date(date);
  return d.toLocaleString('fr-FR', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatCurrency(amount: number, currency = 'EUR'): string {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency,
  }).format(amount / 100);
}

export function formatNumber(num: number): string {
  return new Intl.NumberFormat('fr-FR').format(num);
}

export function formatBytes(bytes: number, decimals = 2): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return \`\${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} \${sizes[i]}\`;
}

export function formatRelativeTime(date: Date | number | string): string {
  const d = new Date(date);
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffSecs = Math.floor(diffMs / 1000);
  const diffMins = Math.floor(diffSecs / 60);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);
  if (diffSecs < 60) return "à l'instant";
  if (diffMins < 60) return \`il y a \${diffMins} min\`;
  if (diffHours < 24) return \`il y a \${diffHours}h\`;
  if (diffDays < 7) return \`il y a \${diffDays}j\`;
  return formatDate(d);
}

export function truncate(text: string, maxLength = 100): string {
  if (text.length <= maxLength) return text;
  return \`\${text.slice(0, maxLength - 3)}...\`;
}
`,

  'lib/utils/validation.ts': `import { z } from 'zod';

export const emailSchema = z.string().email('Email invalide');
export const passwordSchema = z.string().min(8, 'Minimum 8 caractères');
export const urlSchema = z.string().url('URL invalide');

export function isValidEmail(email: string): boolean {
  return emailSchema.safeParse(email).success;
}

export function isValidUrl(url: string): boolean {
  return urlSchema.safeParse(url).success;
}
`,

  'lib/db.ts': `import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const db =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
  });

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = db;
`,

  'lib/db.drizzle.ts': `import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL environment variable is not set');
}

const client = postgres(process.env.DATABASE_URL);
export const db = drizzle(client);
`,
};

/**
 * Templates de middleware par auth provider détecté.
 * Généré dynamiquement selon les deps.
 */
function getMiddlewareContent(packageJson) {
  const deps = { ...(packageJson.dependencies || {}), ...(packageJson.devDependencies || {}) };

  if (deps['@clerk/nextjs']) {
    return `import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server';

const isPublicRoute = createRouteMatcher([
  '/',
  '/sign-in(.*)',
  '/sign-up(.*)',
  '/(auth)(.*)',
  '/api/webhooks/(.*)',
  '/api/widget/(.*)',
]);

export default clerkMiddleware((auth, request) => {
  if (!isPublicRoute(request)) {
    auth().protect();
  }
});

export const config = {
  matcher: [
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    '/(api|trpc)(.*)',
  ],
};
`;
  }

  if (deps['next-auth'] || deps['better-auth']) {
    return `import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const PUBLIC_ROUTES = ['/', '/sign-in', '/sign-up', '/api/auth'];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isPublic = PUBLIC_ROUTES.some(route => pathname.startsWith(route));

  if (!isPublic) {
    const token = request.cookies.get('next-auth.session-token') 
      ?? request.cookies.get('__Secure-next-auth.session-token');
    if (!token) {
      return NextResponse.redirect(new URL('/sign-in', request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
`;
  }

  // Generic middleware no-op
  return `import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
`;
}

/**
 * Retourne la liste complète des fichiers critiques manquants pour un projet donné.
 * @param {Object} packageJson - Contenu parsé du package.json
 * @param {string[]} existingFiles - Liste des fichiers déjà présents dans le build
 * @returns {string[]} - Liste des fichiers manquants critiques
 */
function getMissingCriticalFiles(packageJson, existingFiles) {
  const deps = { ...(packageJson.dependencies || {}), ...(packageJson.devDependencies || {}) };
  const existingSet = new Set(existingFiles.map(f => f.replace(/\\/g, '/')));
  const missing = [];

  for (const [pkg, files] of Object.entries(CRITICAL_FILES_BY_STACK)) {
    if (deps[pkg]) {
      for (const file of files) {
        // Check if file exists (normalize path separators)
        const fileNorm = file.replace(/\\/g, '/');
        const exists = existingSet.has(fileNorm) ||
          Array.from(existingSet).some(f => f.endsWith('/' + fileNorm) || f.endsWith(fileNorm));
        if (!exists) {
          missing.push(file);
        }
      }
    }
  }

  // Always check for middleware.ts if any auth provider present
  if (deps['@clerk/nextjs'] || deps['next-auth'] || deps['better-auth'] || deps['lucia']) {
    const hasMW = Array.from(existingSet).some(f =>
      f.endsWith('middleware.ts') || f.endsWith('middleware.js')
    );
    if (!hasMW && !missing.includes('middleware.ts')) {
      missing.push('middleware.ts');
    }
  }

  return [...new Set(missing)]; // deduplicate
}

/**
 * Retourne le contenu statique pour un fichier critique, ou null si contenu AI requis.
 * @param {string} filePath - Chemin relatif du fichier
 * @param {Object} packageJson - Pour les fichiers dynamiques (middleware)
 * @returns {string|null}
 */
function getStaticContent(filePath, packageJson = {}) {
  const normalized = filePath.replace(/\\/g, '/');

  if (normalized === 'middleware.ts') {
    return getMiddlewareContent(packageJson);
  }

  return STATIC_FILE_CONTENTS[normalized] || null;
}

module.exports = {
  CRITICAL_FILES_BY_STACK,
  STATIC_FILE_CONTENTS,
  getMissingCriticalFiles,
  getStaticContent,
  getMiddlewareContent,
};
