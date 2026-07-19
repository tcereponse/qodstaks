const path = require('path');
try {
    console.log('Test: Tentative de require de direct-ai-client...');
    const result = require('../engine/direct-ai-client');
    console.log('Result:', result);
    console.log('Success!');
} catch (e) {
    console.error('FAILED:', e.message);
    if (e.stack) console.error(e.stack);
}
