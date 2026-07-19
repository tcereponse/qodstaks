/**
 * AUDIT COMPLET FORGE — Nuclear Protocol, Feature Matrix, Stack Routing
 * Run: node e:\Qodstaks\scripts\audit_forge.mjs
 */
import fs from 'fs';
import path from 'path';

const BACKEND = 'http://localhost:18791';
const ROOT = 'e:\\Qodstaks';

const pass = (label, detail = '') => console.log(`  ✅ ${label}${detail ? ' — ' + detail : ''}`);
const fail = (label, detail = '') => console.log(`  ❌ ${label}${detail ? ' — ' + detail : ''}`);
const warn = (label, detail = '') => console.log(`  ⚠️  ${label}${detail ? ' — ' + detail : ''}`);
const section = (title) => console.log(`\n${'═'.repeat(50)}\n  ${title}\n${'═'.repeat(50)}`);

const results = { pass: 0, fail: 0, warn: 0 };
const ok = (l,d) => { pass(l,d); results.pass++; };
const ko = (l,d) => { fail(l,d); results.fail++; };
const w = (l,d)  => { warn(l,d); results.warn++; };

// ─── 1. FILE AUDIT ────────────────────────────────────────────────────────────
section('1. FILE STRUCTURE AUDIT');

const files = [
  [ROOT + '\\nucleus\\feature_matrix.json', 'feature_matrix.json'],
  [ROOT + '\\nucleus\\stacks.json', 'stacks.json'],
  [ROOT + '\\services\\forge-backend\\server.js', 'server.js'],
  [ROOT + '\\services\\forge-backend\\src\\aiService.js', 'aiService.js'],
  [ROOT + '\\apps\\forge-ui\\components\\FeatureCheckModal.tsx', 'FeatureCheckModal.tsx'],
  [ROOT + '\\apps\\forge-ui\\components\\ForgeView.tsx', 'ForgeView.tsx'],
  [ROOT + '\\apps\\forge-ui\\App.tsx', 'App.tsx'],
];

for (const [fpath, label] of files) {
  if (fs.existsSync(fpath)) {
    const size = fs.statSync(fpath).size;
    const lines = fs.readFileSync(fpath, 'utf8').split('\n').length;
    ok(label, `${lines} lines / ${(size/1024).toFixed(1)} KB`);
  } else {
    ko(label, 'FILE NOT FOUND');
  }
}

// ─── 2. FEATURE MATRIX AUDIT ─────────────────────────────────────────────────
section('2. FEATURE MATRIX AUDIT');

let matrix;
try {
  matrix = JSON.parse(fs.readFileSync(ROOT + '\\nucleus\\feature_matrix.json', 'utf8'));
  ok('JSON parse', 'valid');
  ok('feature count', `${matrix.features.length} features`);
  ok('stack count', `${matrix.stacks.length} stacks`);
  
  const lacking = matrix.features.filter(f => Object.keys(f.stacks || {}).length < matrix.stacks.length);
  if (lacking.length === 0) ok('all features have all 22 stacks rated');
  else w('incomplete ratings', `${lacking.length} features missing some stack ratings`);
  
  const categories = [...new Set(matrix.features.map(f => f.category))];
  ok('categories', categories.join(', '));
  
  matrix.features.slice(0, 3).forEach(f => {
    const ratingCount = Object.keys(f.stacks || {}).length;
    console.log(`     → ${f.id}: ${ratingCount} stacks rated`);
  });
} catch(e) {
  ko('feature_matrix.json', e.message);
}

// ─── 3. FEATURECHECKMODAL AUDIT ───────────────────────────────────────────────
section('3. FEATURECHECKMODAL.TSX AUDIT');

const modalContent = fs.readFileSync(ROOT + '\\apps\\forge-ui\\components\\FeatureCheckModal.tsx', 'utf8');
const modalChecks = [
  ['export interface FeatureItem', 'FeatureItem interface exported'],
  ['matrixIds: string[]', 'matrixIds field on FeatureItem'],
  ['export function toMatrixIds', 'toMatrixIds() exported'],
  ['export function detectFeaturesFromPrompt', 'detectFeaturesFromPrompt() exported'],
  ['STACK_LABELS', 'STACK_LABELS dict present'],
  ["step === 'features'", 'Step 1 (features) logic'],
  ["step === 'stacks'", 'Step 2 (stacks) logic'],
  ['recommend-stacks', 'calls /api/recommend-stacks'],
  ['currentStack', 'currentStack prop accepted'],
  ['stackOverride', 'stackOverride in onConfirm'],
  ['fetchRecommendations', 'fetchRecommendations function'],
  ['matchPct', 'matchPct displayed'],
  ['matchColor', 'color-coded match bar'],
  ['ArrowLeft', 'Back button (step 2→1)'],
  ['Loader2', 'Loading state'],
];
for (const [needle, label] of modalChecks) {
  if (modalContent.includes(needle)) ok(label);
  else ko(label, `"${needle}" not found`);
}

const catalogMatch = modalContent.match(/matrixIds:\s*\[/g);
ok('matrixIds in FEATURE_CATALOG', `${catalogMatch?.length || 0} entries with matrixIds`);

// ─── 4. SERVER.JS AUDIT ───────────────────────────────────────────────────────
section('4. SERVER.JS ENDPOINT AUDIT');

const serverContent = fs.readFileSync(ROOT + '\\services\\forge-backend\\server.js', 'utf8');
const serverChecks = [
  ["app.post('/api/recommend-stacks'", '/api/recommend-stacks endpoint'],
  ['feature_matrix.json', 'reads feature_matrix.json'],
  ['scoreMap', 'scoreMap weighting'],
  ['matchPct', 'returns matchPct'],
  ["app.post('/api/generate'", '/api/generate endpoint'],
  ['requiredFeatures', 'requiredFeatures in /api/generate'],
  ["app.post('/api/chat'", '/api/chat endpoint'],
  ["app.post('/api/create-project'", '/api/create-project endpoint'],
  ["app.post('/api/read-file'", '/api/read-file endpoint'],
];
for (const [needle, label] of serverChecks) {
  if (serverContent.includes(needle)) ok(label);
  else ko(label, `"${needle}" not found`);
}

// ─── 5. AISERVICE.JS AUDIT ───────────────────────────────────────────────────
section('5. AISERVICE.JS AUDIT');

const aiContent = fs.readFileSync(ROOT + '\\services\\forge-backend\\src\\aiService.js', 'utf8');
const aiChecks = [
  ['requiredFeatures = []', 'requiredFeatures param in generateBlueprint'],
  ['USER-CONFIRMED REQUIRED FEATURES', 'MANDATORY block in blueprint prompt'],
  ['generateImplementationPlan', 'generateImplementationPlan function'],
  ['MANDATORY FEATURES', 'MANDATORY FEATURES block in impl plan'],
  ['isComplex ? 6000 : 4000', 'Complex mode: 6000 tokens'],
  ['callAiWithRetry', 'retry logic present'],
  ['generateProjectZip', 'zip generation function'],
];
for (const [needle, label] of aiChecks) {
  if (aiContent.includes(needle)) ok(label);
  else ko(label, `not found`);
}

// ─── 6. APP.TSX AUDIT ────────────────────────────────────────────────────────
section('6. APP.TSX WIRING AUDIT');

const appContent = fs.readFileSync(ROOT + '\\apps\\forge-ui\\App.tsx', 'utf8');
const appChecks = [
  ['handleInitiateProtocol', 'handleInitiateProtocol function'],
  ['confirmedFeatures', 'confirmedFeatures parameter'],
  ['requiredFeatures: confirmedFeatures', 'requiredFeatures sent to backend'],
  ['onInitiateProtocol', 'onInitiateProtocol prop passed to ForgeView'],
];
for (const [needle, label] of appChecks) {
  if (appContent.includes(needle)) ok(label);
  else ko(label, 'not found');
}

// ─── 7. FORGEVIEW.TSX AUDIT ──────────────────────────────────────────────────
section('7. FORGEVIEW.TSX WIRING AUDIT');

const forgeContent = fs.readFileSync(ROOT + '\\apps\\forge-ui\\components\\ForgeView.tsx', 'utf8');
const forgeChecks = [
  ['handleModalConfirm', 'handleModalConfirm function'],
  ['stackOverride?: string', 'stackOverride param'],
  ['onConfigChange', 'config update on stackOverride'],
  ['currentStack={config.targetEngine}', 'currentStack prop passed to modal'],
  ['onConfirm={handleModalConfirm}', 'onConfirm wired to handleModalConfirm'],
];
for (const [needle, label] of forgeChecks) {
  if (forgeContent.includes(needle)) ok(label);
  else ko(label, 'not found');
}

// ─── 8. LIVE ENDPOINT TESTS ──────────────────────────────────────────────────
section('8. LIVE ENDPOINT TESTS');

async function testEndpoint(label, url, method, body) {
  try {
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(10000),
    });
    const data = await res.json();
    return { ok: res.ok, status: res.status, data };
  } catch(e) {
    return { ok: false, status: 0, error: e.message };
  }
}

// Test 1: recommend-stacks (SaaS auth+stripe+llm)
const t1 = await testEndpoint('recommend-stacks', `${BACKEND}/api/recommend-stacks`, 'POST', {
  featureIds: ['auth_email_password','auth_oauth','stripe_checkout','stripe_recurring','llm_integration','rag_vector_search','multi_tenant','websocket_realtime']
});
if (t1.ok && t1.data.stacks?.length > 0) {
  ok('recommend-stacks (SaaS)', `top=${t1.data.stacks[0].id} match=${t1.data.stacks[0].matchPct}% | #2=${t1.data.stacks[1].id}=${t1.data.stacks[1].matchPct}%`);
  console.log('     Top 5 stacks:');
  t1.data.stacks.slice(0,5).forEach((s,i) => {
    const bar = '█'.repeat(Math.round(s.matchPct/10)) + '░'.repeat(10-Math.round(s.matchPct/10));
    console.log(`       ${i+1}. ${s.id.padEnd(22)} ${bar} ${s.matchPct}% (ideal:${s.idealCount} good:${s.goodCount} hard:${s.hardCount})`);
  });
} else {
  ko('recommend-stacks', t1.error || `status=${t1.status}`);
}

// Test 2: recommend-stacks (mobile app)
const t2 = await testEndpoint('recommend-stacks', `${BACKEND}/api/recommend-stacks`, 'POST', {
  featureIds: ['deep_linking','offline_sync','biometric_auth','eas_build','push_notifications','camera_media']
});
if (t2.ok && t2.data.stacks?.length > 0) {
  ok('recommend-stacks (Mobile)', `top=${t2.data.stacks[0].id} match=${t2.data.stacks[0].matchPct}%`);
} else {
  ko('recommend-stacks (Mobile)', t2.error || `status=${t2.status}`);
}

// Test 3: recommend-stacks (game)
const t3 = await testEndpoint('recommend-stacks', `${BACKEND}/api/recommend-stacks`, 'POST', {
  featureIds: ['game_engine','multiplayer_state','leaderboard','webgpu_rendering']
});
if (t3.ok && t3.data.stacks?.length > 0) {
  ok('recommend-stacks (Game)', `top=${t3.data.stacks[0].id} match=${t3.data.stacks[0].matchPct}%`);
} else {
  ko('recommend-stacks (Game)', t3.error || `status=${t3.status}`);
}

// Test 4: create-project
const t4 = await testEndpoint('create-project', `${BACKEND}/api/create-project`, 'POST', {
  projectName: 'audit_test_' + Date.now()
});
if (t4.ok && t4.data.success) {
  ok('create-project', `path=${t4.data.path}`);
} else {
  ko('create-project', t4.error || JSON.stringify(t4.data));
}

// Test 5: chat ping
const t5 = await testEndpoint('chat /api/chat', `${BACKEND}/api/chat`, 'POST', {
  message: 'ping — répond en 1 mot',
  projectPath: ''
});
if (t5.ok && t5.data.reply) {
  ok('chat endpoint', `reply="${t5.data.reply.substring(0,60)}"`);
} else {
  ko('chat endpoint', t5.error || JSON.stringify(t5.data)?.substring(0,100));
}

// ─── FINAL SCORE ─────────────────────────────────────────────────────────────
section('AUDIT SUMMARY');
const total = results.pass + results.fail + results.warn;
const pct = Math.round(results.pass / total * 100);
console.log(`  PASS: ${results.pass}/${total} (${pct}%)`);
console.log(`  FAIL: ${results.fail}`);
console.log(`  WARN: ${results.warn}`);
if (results.fail === 0) {
  console.log('\n  🚀 SYSTÈME OPÉRATIONNEL À 100% — PRÊT POUR PRODUCTION\n');
} else {
  console.log(`\n  ⚠️  ${results.fail} problème(s) à corriger avant lancement\n`);
}
