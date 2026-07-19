const fs = require('fs').promises;
const path = require('path');

/**
 * ComposerService
 * Fournit des opérations atomiques sur les fichiers avec rollback automatique.
 * Adapté de l'ADN OpenCliw.
 */
class ComposerService {
    /**
     * Applique un ensemble de changements de fichiers de manière atomique.
     * @param {Array<{path: string, newContent: string, originalContent?: string}>} changes 
     * @returns {Promise<{success: boolean, errors: Array<string>}>}
     */
    static async applyChanges(changes) {
        const errors = [];
        const backups = new Map();

        try {
            // 1. Vérification et Sauvegarde (Pre-flight)
            for (const change of changes) {
                try {
                    const content = await fs.readFile(change.path, 'utf8');
                    backups.set(change.path, content);

                    // Vérification facultative du contenu original pour éviter les conflits
                    if (change.originalContent && content !== change.originalContent) {
                        errors.push(`Conflit de contenu détecté pour : ${change.path}`);
                    }
                } catch (e) {
                    // Le fichier est nouveau, ce n'est pas une erreur
                    console.log(`[Composer] Nouveau fichier détecté : ${change.path}`);
                }
            }

            if (errors.length > 0) {
                return { success: false, errors };
            }

            // 2. Application des changements
            for (const change of changes) {
                // Assurer que le dossier parent existe
                const dir = path.dirname(change.path);
                await fs.mkdir(dir, { recursive: true });

                await fs.writeFile(change.path, change.newContent, 'utf8');
            }

            console.log(`[Composer] ${changes.length} changements appliqués avec succès.`);
            return { success: true, errors: [] };

        } catch (error) {
            console.error(`[Composer] Échec critique de l'opération atomique : ${error.message}`);

            // 3. Rollback (Restauration)
            console.log('[Composer] Restauration des fichiers (Rollback)...');
            for (const [filePath, content] of backups) {
                try {
                    await fs.writeFile(filePath, content, 'utf8');
                } catch (rollbackError) {
                    console.error(`[Composer] Échec désastreux du rollback pour ${filePath} : ${rollbackError.message}`);
                }
            }

            return { success: false, errors: [error.message] };
        }
    }
}

module.exports = ComposerService;
