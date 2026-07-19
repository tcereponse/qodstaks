/**
 * ASTService
 * Fournit une analyse structurelle simplifiée des fichiers JS/TS.
 * Permet de segmenter le code en "chunks" logiques (fonctions, classes, etc.).
 * Adapté de l'ADN OpenCliw.
 */
class ASTService {
    /**
     * Segmente un fichier en blocs de code identifiables.
     * @param {string} content - Le contenu du fichier.
     * @returns {Array<{type: string, name: string, content: string, startLine: number, endLine: number}>}
     */
    static chunkFile(content) {
        if (!content) return [];
        const lines = content.split(/\r?\n/);
        const chunks = [];

        // Patterns pour identifier le début de blocs critiques
        const patterns = [
            { type: 'class', regex: /class\s+([A-Za-z0-9_]+)/ },
            { type: 'function', regex: /(?:async\s+)?function\s+([A-Za-z0-9_]+)/ },
            { type: 'hook', regex: /const\s+(use[A-Z][A-Za-z0-9_]*)\s*=\s*(?:async\s*)?\([^)]*\)\s*=>/ },
            { type: 'component', regex: /const\s+([A-Z][A-Za-z0-9_]*)\s*=\s*(?:async\s*)?\([^)]*\)\s*=>/ },
            { type: 'arrow-function', regex: /const\s+([a-z][A-Za-z0-9_]*)\s*=\s*(?:async\s*)?\([^)]*\)\s*=>/ },
            { type: 'export', regex: /export\s+(?:const|class|function|type|interface)\s+([A-Za-z0-9_]+)/ }
        ];

        let currentChunk = null;
        let braceCount = 0;

        for (let i = 0; i < lines.length; i++) {
            const line = lines[i];

            // Si on ne cherche pas encore de fin de bloc
            if (!currentChunk) {
                for (const p of patterns) {
                    const match = line.match(p.regex);
                    if (match) {
                        currentChunk = {
                            type: p.type,
                            name: match[1],
                            startLine: i + 1,
                            content: line + '\n'
                        };
                        // Compte les accolades sur la ligne de départ
                        braceCount = (line.match(/{/g) || []).length - (line.match(/}/g) || []).length;

                        // Cas particulier : si le bloc est sur une seule ligne et fermé
                        if (braceCount <= 0 && line.includes('}')) {
                            currentChunk.endLine = i + 1;
                            chunks.push(currentChunk);
                            currentChunk = null;
                            braceCount = 0;
                        }
                        break;
                    }
                }
            } else {
                // On est à l'intérieur d'un bloc, on accumule le contenu
                currentChunk.content += line + '\n';
                braceCount += (line.match(/{/g) || []).length - (line.match(/}/g) || []).length;

                // Fin de bloc détectée
                if (braceCount <= 0 && line.includes('}')) {
                    currentChunk.endLine = i + 1;
                    chunks.push(currentChunk);
                    currentChunk = null;
                    braceCount = 0;
                }
            }
        }

        return chunks;
    }

    /**
     * Analyse un fichier et retourne un résumé de sa structure.
     */
    static analyzeFile(content) {
        const chunks = this.chunkFile(content);
        return {
            totalLines: content.split('\n').length,
            symbolsCount: chunks.length,
            symbols: chunks.map(c => ({
                type: c.type,
                name: c.name,
                lines: `${c.startLine}-${c.endLine}`
            }))
        };
    }
}

module.exports = ASTService;
