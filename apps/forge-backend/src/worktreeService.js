const { exec } = require('child_process');
const { promisify } = require('util');
const path = require('path');
const fs = require('fs').promises;

const execAsync = promisify(exec);

/**
 * WorktreeService
 * Gère la création, la suppression et le listing des Git Worktrees pour l'isolation des sessions.
 */
class WorktreeService {
    // Racine des worktrees (au même niveau que services/ apps/ etc.)
    static WORKTREE_ROOT = path.resolve(__dirname, '..', '..', '.worktrees');
    static SOURCE_REPO = path.resolve(__dirname, '..', '..');

    /**
     * Crée une nouvelle sandbox (worktree) pour une session.
     * @param {string} sessionId - L'identifiant unique de la session.
     * @param {string} baseBranch - La branche de base (défaut: main).
     * @returns {Promise<string>} - Le chemin absolu vers la sandbox.
     */
    static async createWorktree(sessionId, baseBranch = 'main') {
        const worktreePath = path.join(this.WORKTREE_ROOT, sessionId);
        const branchName = `tiger-sandbox-${sessionId}`;

        try {
            // S'assurer que le dossier racine existe
            await fs.mkdir(this.WORKTREE_ROOT, { recursive: true });

            console.log(`[Worktree] Création de la sandbox pour la session ${sessionId} dans ${worktreePath}`);

            // Ajout du worktree : git worktree add -b <branch> <path> <base>
            await execAsync(`git worktree add -b ${branchName} "${worktreePath}" ${baseBranch}`, {
                cwd: this.SOURCE_REPO
            });

            return worktreePath;
        } catch (error) {
            console.error(`[Worktree] Échec de la création du worktree : ${error.message}`);
            throw error;
        }
    }

    /**
     * Supprime une sandbox et sa branche associée.
     * @param {string} sessionId - L'identifiant de la session.
     */
    static async removeWorktree(sessionId) {
        const worktreePath = path.join(this.WORKTREE_ROOT, sessionId);
        const branchName = `tiger-sandbox-${sessionId}`;

        try {
            console.log(`[Worktree] Suppression de la sandbox pour la session ${sessionId}`);

            // Suppression du worktree
            await execAsync(`git worktree remove "${worktreePath}" --force`, {
                cwd: this.SOURCE_REPO
            });

            // Suppression de la branche
            await execAsync(`git branch -D ${branchName}`, {
                cwd: this.SOURCE_REPO
            });
        } catch (error) {
            console.warn(`[Worktree] Avertissement lors de la suppression du worktree : ${error.message}`);
        }
    }

    /**
     * Liste toutes les sandboxes actives liées aux worktrees Tiger.
     * @returns {Promise<string[]>}
     */
    static async listWorktrees() {
        try {
            const { stdout } = await execAsync('git worktree list', { cwd: this.SOURCE_REPO });
            return stdout.split('\n')
                .filter(line => line.includes('.worktrees'))
                .map(line => line.split(' ')[0]); // Extrait le chemin
        } catch (error) {
            console.error(`[Worktree] Échec du listing : ${error.message}`);
            return [];
        }
    }
}

module.exports = WorktreeService;
