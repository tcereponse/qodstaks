const fs = require('fs');
const path = require('path');
const http = require('http');

// CONFIGURATION
// CONFIGURATION
const API_URL = process.env.API_URL || 'http://localhost:3000/api/projects';
const CONFIG_FILE = '.app-factory.json';
const CHECK_INTERVAL_MS = 15000; // Spec says 15s

// Read Config
let PROJECT_ID;
try {
    if (fs.existsSync(CONFIG_FILE)) {
        let raw = fs.readFileSync(CONFIG_FILE, 'utf8');
        // Fix for Windows PowerShell creating UTF-16 files with BOM
        // Remove Byte Order Mark (FEFF) and null bytes (if read as UTF-8 from UTF-16)
        raw = raw.replace(/^\uFEFF/, '').replace(/\0/g, '').trim();

        // Find the first '{' to ignore any garbage before it
        const jsonStart = raw.indexOf('{');
        const jsonEnd = raw.lastIndexOf('}');
        if (jsonStart !== -1 && jsonEnd !== -1) {
            raw = raw.substring(jsonStart, jsonEnd + 1);
        }

        const config = JSON.parse(raw);
        PROJECT_ID = config.projectId || config.project_id;
    } else {
        // Fallback to env
        PROJECT_ID = process.env.PROJECT_ID;
    }
} catch (e) {
    console.error('❌ Error reading .app-factory.json:', e.message);
}

if (!PROJECT_ID) {
    console.error('❌ Error: PROJECT_ID not found in .app-factory.json or environment.');
    process.exit(1);
}

console.log(`🤖 VS Code Agent starting for Project ID: ${PROJECT_ID}`);
console.log(`📡 Backend URL: ${API_URL}`);

function fetchJSON(url, options = {}) {
    return new Promise((resolve, reject) => {
        const req = http.request(url, options, (res) => {
            let data = '';
            res.on('data', chunk => data += chunk);
            res.on('end', () => {
                try {
                    const json = JSON.parse(data);
                    resolve({ status: res.statusCode, data: json });
                } catch (e) {
                    reject(e);
                }
            });
        });
        req.on('error', reject);
        if (options.body) req.write(options.body);
        req.end();
    });
}

async function pollArtifacts() {
    try {
        const url = `${API_URL}/${PROJECT_ID}/artifacts?status=ready`;
        const { status, data } = await fetchJSON(url);

        if (status !== 200) {
            console.error(`⚠️ API Error: ${status}`, data);
            return;
        }

        const artifacts = data.items || [];
        if (artifacts.length === 0) return;

        console.log(`📦 Found ${artifacts.length} ready artifacts.`);

        for (const artifact of artifacts) {
            await processArtifact(artifact);
        }
    } catch (error) {
        console.error('❌ Polling error:', error.message);
    }
}

async function processArtifact(artifact) {
    console.log(`⚡ Processing artifact ${artifact.id} (${artifact.type})...`);

    try {
        // Determine file path
        // Default to a folder relative to current execution
        const targetPath = artifact.file_path || `app/generated/${artifact.id}.tsx`;
        const fullPath = path.resolve(process.cwd(), targetPath);

        // Ensure directory exists
        const dir = path.dirname(fullPath);
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
        }

        // Write file
        fs.writeFileSync(fullPath, artifact.code_tsx);
        console.log(`✅ Wrote file to: ${targetPath}`);

        // Mark as synced
        await markAsSynced(artifact.id);

    } catch (error) {
        console.error(`❌ Failed to process artifact ${artifact.id}:`, error.message);
    }
}

async function markAsSynced(artifactId) {
    const url = `${API_URL}/${PROJECT_ID}/artifacts/${artifactId}/synced`;
    const { status } = await fetchJSON(url, { method: 'PATCH' });

    if (status === 200) {
        console.log(`🔄 Marked artifact ${artifactId} as synced.`);
    } else {
        console.error(`⚠️ Failed to mark ${artifactId} as synced.`);
    }
}

// Start polling
setInterval(pollArtifacts, CHECK_INTERVAL_MS);
pollArtifacts(); // Initial run
