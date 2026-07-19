const { mcpManager } = require('./mcpClientService');
const fs = require('fs');
const path = require('path');

async function test() {
    console.log("--- TEST MCP INTEGRATION ---");
    const configPath = path.join(__dirname, '..', '..', '..', 'openclaw.json');
    console.log("Loading config from:", configPath);

    const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
    console.log("Servers found:", Object.keys(config.mcpServers || {}));

    console.log("\nInitializing MCP Manager...");
    await mcpManager.initialize(config);

    console.log("\nListing discovered tools:");
    const tools = mcpManager.getAllTools();
    tools.forEach(t => {
        console.log(`- [${t.serverName}] ${t.name}: ${t.description.substring(0, 50)}...`);
    });

    console.log(`\nTotal tools: ${tools.length}`);

    // Simulate AI conversion
    const openaiTools = tools.map(t => ({
        type: "function",
        function: {
            name: `mcp__${t.serverName}__${t.name}`,
            description: t.description,
            parameters: t.inputSchema
        }
    }));

    console.log("\nSample OpenAI formatted tool:");
    if (openaiTools.length > 0) {
        console.log(JSON.stringify(openaiTools[0], null, 2));
    }

    console.log("\nTest complete. Terminating processes...");
    mcpManager.clients.forEach(c => c.disconnect());
    process.exit(0);
}

test().catch(err => {
    console.error("Test failed:", err);
    process.exit(1);
});
