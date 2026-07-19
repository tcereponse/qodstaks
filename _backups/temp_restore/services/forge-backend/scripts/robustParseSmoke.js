const { robustParse } = require('../src/aiService');

// Build a valid JSON string without fighting JS string escape rules.
const windowsPathValue = 'C:\\users\\bob\\file.txt';
const good = JSON.stringify({ path: windowsPathValue });

// Create an invalid JSON string by converting JSON escapes (\\) into single backslashes (\).
// This typically fails with: "Bad Unicode escape in JSON ..." because of sequences like `\u`.
const bad = good.replace(/\\\\/g, '\\');

console.log('good JSON.parse:', JSON.parse(good));

try {
  JSON.parse(bad);
  console.log('bad JSON.parse: unexpectedly succeeded');
} catch (e) {
  console.log('bad JSON.parse fails:', e && e.message ? e.message : String(e));
}

console.log('bad robustParse recovers:', robustParse(bad));
