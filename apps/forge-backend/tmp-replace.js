const fs = require('fs');
const file = 'E:/Qodstaks/apps/forge-backend/src/aiService.js';
let content = fs.readFileSync(file, 'utf8');

const startMatch = "async function generateProjectZip(userPrompt, res = null, additionalFiles = [], options = {}) {";
const endMatch = "// ============================================================\n// TIGER BUILD ENGINE";

const startIndex = content.indexOf(startMatch);
const endIndex = content.indexOf(endMatch);

if (startIndex > -1 && endIndex > -1) {
    const replacement = `/**
 * GENERATE PROJECT ZIP — Compatibility layer for standard forge
 */
async function generateProjectZip(userPrompt, res = null, additionalFiles = [], options = {}) {
    try {
        const specs = await generateSpecs(userPrompt, additionalFiles, options);
        if (res) {
            res.json({
                success: true,
                projectName: specs.name,
                projectPath: specs.path,
                auditScore: specs.audit.pct,
                auditStatus: specs.audit.status,
                tokensUsed: specs.tokensUsed,
                structure: specs
            });
        }
        return specs;
    } catch (error) {
        if (res && !res.headersSent) {
            res.status(500).json({ error: error.message });
        }
        throw error;
    }
}

`;
    const newContent = content.slice(0, startIndex) + replacement + content.slice(endIndex);
    fs.writeFileSync(file, newContent, 'utf8');
    console.log("Successfully replaced generateProjectZip");
} else {
    console.error("Could not find boundaries", startIndex, endIndex);
}
