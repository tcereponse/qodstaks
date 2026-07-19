/**
 * Mock MCP Server
 * Simulates a basic MCP server for internal testing.
 */

// Robustness: Handle broken pipe errors (EPIPE) when the host process terminates unexpectedly
process.stdout.on('error', (err) => {
    if (err.code === 'EPIPE') process.exit(0);
});

process.stdin.on('data', (data) => {
    try {
        const json = JSON.parse(data.toString());
        if (json.method === 'initialize') {
            process.stdout.write(JSON.stringify({
                jsonrpc: "2.0",
                id: json.id,
                result: {
                    capabilities: { tools: {} },
                    serverInfo: { name: "MockServer", version: "1.0.0" }
                }
            }) + '\n');
        } else if (json.method === 'tools/list') {
            process.stdout.write(JSON.stringify({
                jsonrpc: "2.0",
                id: json.id,
                result: {
                    tools: [
                        {
                            name: "echo",
                            description: "Renvoie le texte passé en paramètre.",
                            inputSchema: {
                                type: "object",
                                properties: {
                                    text: { type: "string" }
                                },
                                required: ["text"]
                            }
                        }
                    ]
                }
            }) + '\n');
        } else if (json.method === 'tools/call' && json.params.name === 'echo') {
            process.stdout.write(JSON.stringify({
                jsonrpc: "2.0",
                id: json.id,
                result: {
                    content: [{ type: "text", text: `Echo: ${json.params.arguments.text}` }]
                }
            }) + '\n');
        }
    } catch (e) {
        // Silent fail for non-JSON or malformed input
    }
});
