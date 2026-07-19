const fs = require('fs').promises;
const path = require('path');
const crypto = require('crypto');

/**
 * MerkleService
 * Implémente la génération d'arbres de Merkle pour la détection rapide de changements.
 * Adapté de l'ADN OpenCliw.
 */
class MerkleService {
    /**
     * Calcule le hash SHA-256 d'un fichier.
     */
    static async hashFile(filePath) {
        try {
            const content = await fs.readFile(filePath);
            return crypto.createHash('sha256').update(content).digest('hex');
        } catch (e) {
            return '';
        }
    }

    /**
     * Génère récursivement un arbre de Merkle pour un répertoire.
     */
    static async generateTree(dirPath) {
        try {
            const stats = await fs.stat(dirPath);
            const name = path.basename(dirPath);

            if (!stats.isDirectory()) {
                const hash = await this.hashFile(dirPath);
                return { name, hash, isDirectory: false };
            }

            const files = await fs.readdir(dirPath);
            const children = [];

            for (const file of files) {
                // Filtres de sécurité et performance
                if (['node_modules', '.git', '.expo', 'dist', 'build', '.gemini'].includes(file)) continue;

                const child = await this.generateTree(path.join(dirPath, file));
                if (child) children.push(child);
            }

            // Le hash d'un dossier est le hash combiné des hashes de ses enfants
            const combinedHashes = children.map(c => c.hash).sort().join('');
            const dirHash = crypto.createHash('sha256').update(combinedHashes).digest('hex');

            return {
                name,
                hash: dirHash,
                isDirectory: true,
                children
            };
        } catch (e) {
            console.error(`[Merkle] Erreur sur ${dirPath} : ${e.message}`);
            return null;
        }
    }

    /**
     * Compare deux arbres et retourne la liste des fichiers modifiés.
     */
    static getDiff(oldTree, newTree, currentPath = '') {
        if (!newTree) return [];

        // Si les hashes sont identiques, rien n'a changé dans cette branche
        if (oldTree && oldTree.hash === newTree.hash) return [];

        // Si c'est un fichier et que le hash diffère (ou pas d'ancien arbre)
        if (!newTree.isDirectory) {
            return [path.join(currentPath, newTree.name)];
        }

        // C'est un dossier modifié, on explore les enfants
        let diffs = [];
        const oldChildren = new Map(oldTree?.children?.map(c => [c.name, c]) || []);

        for (const newChild of (newTree.children || [])) {
            const oldChild = oldChildren.get(newChild.name);
            diffs = diffs.concat(this.getDiff(oldChild || null, newChild, path.join(currentPath, newTree.name)));
        }

        return diffs;
    }
}

module.exports = MerkleService;
