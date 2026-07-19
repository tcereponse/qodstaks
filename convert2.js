const fs = require('fs');
try {
    const content = fs.readFileSync('e:/Qodstaks/apps/spec-generator/server.log', 'utf16le');
    fs.writeFileSync('e:/Qodstaks/apps/spec-generator/server_utf8.log', content, 'utf8');
} catch (e) {
    console.log(e);
}
