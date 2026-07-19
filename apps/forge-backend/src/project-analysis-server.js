
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

// Robustness: Handle broken pipe errors (EPIPE) when the host process terminates unexpectedly
process.stdout.on('error', (err) => {
    if (err.code === 'EPIPE') process.exit(0);
});

/**
 * Project Analysis MCP Server
 * Tools for code navigation, searching, and structural analysis.
 */

function listFilesRecursively(dir, fileList = []) {
    const files = fs.readdirSync(dir);
    files.forEach((file) => {
        const filePath = path.join(dir, file);
        if (fs.statSync(filePath).isDirectory()) {
            if (file !== 'node_modules' && file !== '.git' && file !== 'dist') {
                listFilesRecursively(filePath, fileList);
            }
        } else {
            fileList.push(filePath);
        }
    });
    return fileList;
}

function grepSearch(query, rootPath, isRegex = false) {
    // Simple grep-like search using Node.js for portability
    const results = [];
    const files = listFilesRecursively(rootPath);
    const regex = new RegExp(isRegex ? query : query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');

    for (const file of files) {
        try {
            const content = fs.readFileSync(file, 'utf8');
            const lines = content.split('\n');
            lines.forEach((line, index) => {
                if (regex.test(line)) {
                    results.push({
                        file: path.relative(rootPath, file),
                        line: index + 1,
                        content: line.trim()
                    });
                }
            });
        } catch (e) {
            // Ignore binary or unreadable files
        }
        if (results.length > 50) break; // Limit results
    }
    return results;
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
                serverInfo: { name: "project-analysis-server", version: "1.0.0" }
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
                        name: "find_references",
                        description: "Search for references of a symbol (function, class, variable) across the project.",
                        inputSchema: {
                            type: "object",
                            properties: {
                                symbol: { type: "string", description: "The symbol name to find" },
                                rootPath: { type: "string", description: "Project root path" }
                            },
                            required: ["symbol", "rootPath"]
                        }
                    },
                    {
                        name: "search_code",
                        description: "Search for a pattern in the codebase using regex or literal string.",
                        inputSchema: {
                            type: "object",
                            properties: {
                                query: { type: "string", description: "The search pattern" },
                                rootPath: { type: "string", description: "Project root path" },
                                isRegex: { type: "boolean", description: "Whether the query is a regex", default: false }
                            },
                            required: ["query", "rootPath"]
                        }
                    },
                    {
                        name: "generate_mermaid",
                        description: "Generate a Mermaid diagram code representing the architecture of the current project or a subfolder.",
                        inputSchema: {
                            type: "object",
                            properties: {
                                rootPath: { type: "string", description: "Project root path" },
                                folderPath: { type: "string", description: "Specific folder to analyze (relative to root)", default: "." }
                            },
                            required: ["rootPath"]
                        }
                    }
                ]
            }
        };
    }

    if (method === 'tools/call') {
        const { name, arguments: args } = params;
        if (name === 'generate_mermaid') {
            try {
                const target = path.resolve(args.rootPath, args.folderPath || '.');
                const files = listFilesRecursively(target);
                const structure = {};

                files.forEach(f => {
                    const rel = path.relative(target, f);
                    const parts = rel.split(path.sep);
                    let curr = structure;
                    parts.forEach((p, i) => {
                        if (i === parts.length - 1) {
                            curr[p] = 'file';
                        } else {
                            curr[p] = curr[p] || {};
                            curr = curr[p];
                        }
                    });
                });

                let mermaid = "graph TD\n";
                const buildMermaid = (obj, parent) => {
                    Object.keys(obj).forEach(key => {
                        const id = key.replace(/[^a-z0-9]/gi, '_') + Math.random().toString(36).substr(2, 5);
                        mermaid += `  ${parent} --> ${id}("${key}")\n`;
                        if (typeof obj[key] === 'object') {
                            buildMermaid(obj[key], id);
                        }
                    });
                };

                const rootId = "root";
                mermaid += `  ${rootId}("${path.basename(target) || 'Project'}")\n`;
                buildMermaid(structure, rootId);

                return {
                    jsonrpc: "2.0",
                    id,
                    result: {
                        content: [{ type: "text", text: "```mermaid\n" + mermaid + "```" }]
                    }
                };
            } catch (err) {
                return {
                    jsonrpc: "2.0",
                    id,
                    result: { isError: true, content: [{ type: "text", text: `Error generating Mermaid: ${err.message}` }] }
                };
            }
        }
        if (name === 'find_references' || name === 'search_code') {
            try {
                const query = name === 'find_references' ? args.symbol : args.query;
                const isRegex = name === 'search_code' ? (args.isRegex || false) : false;
                const results = grepSearch(query, args.rootPath, isRegex);

                return {
                    jsonrpc: "2.0",
                    id,
                    result: {
                        content: [
                            {
                                type: "text", text: `Found ${results.length} matches for "${query}":\n\n` +
                                    results.map(r => `${r.file}:${r.line}: ${r.content}`).join('\n')
                            }
                        ]
                    }
                };
            } catch (error) {
                return {
                    jsonrpc: "2.0",
                    id,
                    result: {
                        isError: true,
                        content: [{ type: "text", text: `Error searching code: ${error.message}` }]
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

console.error("[ProjectAnalysis] Server started.");
