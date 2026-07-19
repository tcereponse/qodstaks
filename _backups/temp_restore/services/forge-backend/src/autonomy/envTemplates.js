'use strict';

/**
 * envTemplates.js
 * 
 * Templates de variables d'environnement par service/dépendance détecté.
 * Utilisé par envBootstrap.js pour générer .env.local complet.
 */

/**
 * Mapping : nom de package npm → bloc d'env vars
 * Ordonné par priorité (les plus critiques en premier)
 */
const ENV_TEMPLATES = {
  '@clerk/nextjs': `
# ─── Clerk Authentication ─────────────────────────────────────────────
# Récupérer sur : https://dashboard.clerk.com → Your app → API Keys
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_REPLACE_ME
CLERK_SECRET_KEY=sk_test_REPLACE_ME
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/dashboard
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/dashboard
`,

  'convex': `
# ─── Convex Backend ───────────────────────────────────────────────────
# Exécuter d'abord : npx convex dev (dans le répertoire projet)
# La commande génère automatiquement NEXT_PUBLIC_CONVEX_URL
NEXT_PUBLIC_CONVEX_URL=https://REPLACE_ME.convex.cloud
CONVEX_DEPLOYMENT=dev:REPLACE_ME
`,

  'stripe': `
# ─── Stripe Billing ──────────────────────────────────────────────────
# Récupérer sur : https://dashboard.stripe.com → Developers → API Keys
STRIPE_SECRET_KEY=sk_test_REPLACE_ME
STRIPE_WEBHOOK_SECRET=whsec_REPLACE_ME
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_REPLACE_ME
`,

  'openai': `
# ─── OpenAI ──────────────────────────────────────────────────────────
# Récupérer sur : https://platform.openai.com/api-keys
OPENAI_API_KEY=sk-REPLACE_ME
`,

  '@anthropic-ai/sdk': `
# ─── Anthropic (Claude) ──────────────────────────────────────────────
# Récupérer sur : https://console.anthropic.com/keys
ANTHROPIC_API_KEY=sk-ant-REPLACE_ME
`,

  'resend': `
# ─── Resend (Email) ──────────────────────────────────────────────────
# Récupérer sur : https://resend.com/api-keys
RESEND_API_KEY=re_REPLACE_ME
`,

  'nodemailer': `
# ─── Email (Nodemailer) ──────────────────────────────────────────────
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=REPLACE_ME@gmail.com
SMTP_PASS=REPLACE_ME
`,

  'node-telegram-bot-api': `
# ─── Telegram Bot ────────────────────────────────────────────────────
# Créer un bot via @BotFather sur Telegram
TELEGRAM_BOT_TOKEN=REPLACE_ME
TELEGRAM_CHAT_ID=REPLACE_ME
`,

  'discord.js': `
# ─── Discord Bot ────────────────────────────────────────────────────
DISCORD_BOT_TOKEN=REPLACE_ME
DISCORD_WEBHOOK_URL=https://discord.com/api/webhooks/REPLACE_ME
`,

  'aws-sdk': `
# ─── AWS / Cloudflare R2 ─────────────────────────────────────────────
AWS_ACCESS_KEY_ID=REPLACE_ME
AWS_SECRET_ACCESS_KEY=REPLACE_ME
AWS_REGION=auto
AWS_S3_BUCKET=REPLACE_ME
# Pour Cloudflare R2 : remplacer endpoint
R2_ENDPOINT=https://REPLACE_ME.r2.cloudflarestorage.com
`,

  '@aws-sdk/client-s3': `
# ─── AWS S3 / Cloudflare R2 ──────────────────────────────────────────
AWS_ACCESS_KEY_ID=REPLACE_ME
AWS_SECRET_ACCESS_KEY=REPLACE_ME
AWS_REGION=auto
AWS_S3_BUCKET=REPLACE_ME
`,

  'pusher': `
# ─── Pusher (Realtime) ───────────────────────────────────────────────
PUSHER_APP_ID=REPLACE_ME
PUSHER_KEY=REPLACE_ME
PUSHER_SECRET=REPLACE_ME
PUSHER_CLUSTER=eu
NEXT_PUBLIC_PUSHER_KEY=REPLACE_ME
NEXT_PUBLIC_PUSHER_CLUSTER=eu
`,

  'ably': `
# ─── Ably (Realtime) ─────────────────────────────────────────────────
ABLY_API_KEY=REPLACE_ME
NEXT_PUBLIC_ABLY_API_KEY=REPLACE_ME
`,

  'prisma': `
# ─── Database (Prisma) ───────────────────────────────────────────────
DATABASE_URL=postgresql://user:password@localhost:5432/dbname
`,

  'drizzle-orm': `
# ─── Database (Drizzle) ──────────────────────────────────────────────
DATABASE_URL=postgresql://user:password@localhost:5432/dbname
`,

  'mongoose': `
# ─── MongoDB ────────────────────────────────────────────────────────
MONGODB_URI=mongodb+srv://user:password@cluster.mongodb.net/dbname
`,

  'redis': `
# ─── Redis ──────────────────────────────────────────────────────────
REDIS_URL=redis://localhost:6379
`,

  '@upstash/redis': `
# ─── Upstash Redis ──────────────────────────────────────────────────
UPSTASH_REDIS_REST_URL=https://REPLACE_ME.upstash.io
UPSTASH_REDIS_REST_TOKEN=REPLACE_ME
`,

  'next-auth': `
# ─── NextAuth.js ───────────────────────────────────────────────────
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=REPLACE_ME_GENERATE_WITH_openssl_rand_-base64_32
`,

  'better-auth': `
# ─── Better Auth ──────────────────────────────────────────────────
BETTER_AUTH_SECRET=REPLACE_ME_GENERATE_WITH_openssl_rand_-base64_32
BETTER_AUTH_URL=http://localhost:3000
`,

  'expo': `
# ─── Expo ────────────────────────────────────────────────────────
EXPO_PUBLIC_API_URL=http://localhost:3000
EXPO_PUBLIC_APP_ENV=development
`,
};

// Footer systématique pour tous les projets
const FOOTER_TEMPLATE = `
# ─── App Config ──────────────────────────────────────────────────────
NEXT_PUBLIC_APP_URL=http://localhost:3000
NODE_ENV=development
`;

/**
 * Détecte les services présents dans le package.json et génère le contenu .env.local
 * @param {Object} packageJson - Contenu parsé de package.json
 * @returns {string} - Contenu complet du .env.local
 */
function generateEnvContent(packageJson) {
  const allDeps = {
    ...(packageJson.dependencies || {}),
    ...(packageJson.devDependencies || {}),
  };

  let content = `# .env.local — Auto-généré par QODSTAKS Autonomy Pipeline\n`;
  content += `# ⚠️  Remplacer toutes les valeurs REPLACE_ME avant de lancer\n`;
  content += `# Date : ${new Date().toISOString()}\n\n`;

  const detectedServices = [];

  for (const [pkg, template] of Object.entries(ENV_TEMPLATES)) {
    if (allDeps[pkg]) {
      content += template;
      detectedServices.push(pkg);
    }
  }

  content += FOOTER_TEMPLATE;

  return { content, detectedServices };
}

/**
 * Retourne la liste des variables REPLACE_ME à remplir dans un contenu .env
 * @param {string} envContent
 * @returns {string[]}
 */
function extractReplaceMeVars(envContent) {
  const matches = envContent.match(/^([A-Z_]+)=.*REPLACE_ME.*/gm) || [];
  return matches.map(m => m.split('=')[0]);
}

module.exports = {
  ENV_TEMPLATES,
  generateEnvContent,
  extractReplaceMeVars,
};
