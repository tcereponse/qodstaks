const fs = require('fs');
const path = require('path');

try {
    const logPath = 'e:/Qodstaks/services/forge-backend/out.log';
    if (!fs.existsSync(logPath)) {
        console.log('out.log not found');
        process.exit(0);
    }
    const buffer = fs.readFileSync(logPath);
    // Try UTF-16LE first
    let content = buffer.toString('utf16le');
    // If it looks like garbage (lots of nulls or non-human readable), try UTF-8
    if (content.includes('\u0000') || content.length < 10) {
        content = buffer.toString('utf8');
    }
    const lines = content.split('\n');
    const lastLines = lines.slice(-300).join('\n');
    fs.writeFileSync('e:/Qodstaks/services/forge-backend/out_utf8.log', lastLines, 'utf8');
    console.log(`Converted last ${Math.min(lines.length, 300)} lines to out_utf8.log`);
} catch (e) {
    console.error('Conversion failed:', e.message);
}
