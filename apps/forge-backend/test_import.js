const path = require('path');
const fs = require('fs');

console.log("Starting import test for aiService.js...");
try {
    require('./src/aiService.js');
    console.log("✅ aiService.js imported successfully!");
} catch (e) {
    console.error("❌ CRASH DETECTED during aiService.js import!");
    console.error("Message:", e.message);
    console.error("Stack:", e.stack);
    fs.writeFileSync('import_crash_report.txt', `${e.message}\n${e.stack}`);
}
