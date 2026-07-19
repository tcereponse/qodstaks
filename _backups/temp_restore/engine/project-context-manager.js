/**
 * Project Context Manager - Load project documentation into AI context
 */

import fs from 'fs/promises';
import path from 'path';

export class ProjectContextManager {
    constructor(client) {
        this.client = client;
        this.currentProject = null;
        this.contextFiles = ['BLUEPRINT.md', 'LLMDOC.md', 'README.md', 'TASK.md', 'IDENTITY.md'];
    }

    /**
     * Load context from a project directory
     */
    async loadContext(projectPath) {
        try {
            // Reset session history to avoid context carry-over between projects
            if (this.client && typeof this.client.clearHistory === 'function') {
                try {
                    const nuclearInstructions = "/system SYSTEM PROTOCOL: NUCLEAR. ROLE: SENIOR ENGINEERING LEAD. You must always use the senior_engineering_lead skill for project scoping, planning or creation. When a user mentions a path (e.g. E:\\...\\QOD), always prioritize reading existing documentation like PROJECT_PROMPT.md, TASK.md or BLUEPRINT.md in that directory. DO NOT hallucinate past projects. Follow the 3-Actor methodology (Architect, Developer, Reviewer). Applied standards: BIG O analysis, ZERO TODO, PENTAGON ARCHITECTURE.";
                    await this.client.clearHistory(nuclearInstructions);
                } catch (clearErr) {
                    console.log(`[ProjectContextManager] Avertissement: clearHistory échoué (${clearErr.message})`);
                }
            }

            console.log(`\n📂 Chargement du contexte projet : ${path.basename(projectPath)}...\n`);

            const files = await fs.readdir(projectPath);
            let context = '';

            for (const file of this.contextFiles) {
                if (files.includes(file)) {
                    console.log(` 📝 Lecture de ${file}...`);
                    const content = await fs.readFile(path.join(projectPath, file), 'utf8');
                    context += `\n--- FILE: ${file} ---\n${content}\n`;
                }
            }

            if (context) {
                // Send context to AI via system message (V3/V4 standard)
                if (this.client && typeof this.client.send === 'function') {
                    const systemMessage = `/system [PROJECT_CONTEXT:${path.basename(projectPath)}]\n\nVoici le contexte du projet actuel :\n${context}\n\nUtilise ces informations pour aider l'utilisateur.`;
                    try {
                        await this.client.send(systemMessage);
                    } catch (sendErr) {
                        console.log(`[ProjectContextManager] Avertissement: send échoué (${sendErr.message})`);
                    }
                }

                this.currentProject = path.basename(projectPath);
                console.log(`\n✅ Contexte projet chargé (${this.currentProject})\n`);
                return true;
            } else {
                console.log(' ⚠️  Aucun fichier de documentation trouvé (BLUEPRINT.md, LLMDOC.md, etc.)\n');
                return false;
            }
        } catch (error) {
            console.error(` ❌ Erreur chargement contexte : ${error.message}`);
            return false;
        }
    }

    /**
     * Get current project name
     */
    getCurrentProject() {
        return this.currentProject;
    }
}
