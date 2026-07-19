
const http = require('http');
const https = require('https');
const { URL } = require('url');

// Robustness: Handle broken pipe errors (EPIPE) when the host process terminates unexpectedly
process.stdout.on('error', (err) => {
    if (err.code === 'EPIPE') process.exit(0);
});

/**
 * Web Extractor MCP Server
 * A simple MCP server for fetching and extracting text from web pages.
 */

function fetchUrl(targetUrl) {
    return new Promise((resolve, reject) => {
        try {
            const url = new URL(targetUrl);
            const client = url.protocol === 'https:' ? https : http;

            client.get(targetUrl, (res) => {
                let data = '';
                res.on('data', (chunk) => { data += chunk; });
                res.on('end', () => {
                    if (res.statusCode >= 200 && res.statusCode < 300) {
                        resolve(data);
                    } else {
                        reject(new Error(`Failed to fetch ${targetUrl}: ${res.statusCode}`));
                    }
                });
            }).on('error', (err) => {
                reject(err);
            });
        } catch (e) {
            reject(e);
        }
    });
}

function cleanHtml(html) {
    // Basic HTML cleaning: remove scripts, styles, and extra whitespace
    return html
        .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
        .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, '')
        .replace(/<[^>]+>/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
}

async function handleRequest(request) {
    const { method, params, id } = request;

    if (method === 'initialize') {
        return {
            jsonrpc: "2.0",
            id,
            result: {
                protocolVersion: "2024-11-05",
                capabilities: {},
                serverInfo: { name: "web-extractor-server", version: "1.0.0" }
            }
        };
    }

    if (method === 'tools/list') {
        return {
            jsonrpc: "2.0",
            id,
            result: {
                tools: [
                    {
                        name: "fetch_url",
                        description: "Extract text content from a URL (documentation, blog posts, etc.)",
                        inputSchema: {
                            type: "object",
                            properties: {
                                url: { type: "string", description: "The URL to fetch" }
                            },
                            required: ["url"]
                        }
                    }
                ]
            }
        };
    }

    if (method === 'tools/call') {
        const { name, arguments: args } = params;
        if (name === 'fetch_url') {
            try {
                const html = await fetchUrl(args.url);
                const text = cleanHtml(html).substring(0, 10000); // Limit to 10k chars
                return {
                    jsonrpc: "2.0",
                    id,
                    result: {
                        content: [
                            { type: "text", text: `Content from ${args.url}:\n\n${text}` }
                        ]
                    }
                };
            } catch (error) {
                return {
                    jsonrpc: "2.0",
                    id,
                    result: {
                        isError: true,
                        content: [{ type: "text", text: `Error fetching URL: ${error.message}` }]
                    }
                };
            }
        }
    }

    return { jsonrpc: "2.0", id, error: { code: -32601, message: "Method not found" } };
}

process.stdin.on('data', async (data) => {
    const raw = data.toString();
    const lines = raw.split('\n').filter(l => l.trim());
    for (const line of lines) {
        try {
            const request = JSON.parse(line);
            const response = await handleRequest(request);
            process.stdout.write(JSON.stringify(response) + '\n');
        } catch (e) {
            // Silently ignore malformed JSON
        }
    }
});

console.error("[WebExtractor] Server started.");
