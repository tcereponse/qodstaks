const fs = require('fs');
const content = fs.readFileSync('e:/Qodstaks/services/gateway/error.log', 'utf16le');
fs.writeFileSync('e:/Qodstaks/services/gateway/error_utf8.log', content, 'utf8');
