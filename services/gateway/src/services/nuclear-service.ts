import * as path from 'path';

export class NuclearService {
    private projectsDir: string = process.env.FORGE_PROJECTS_ROOT || 'E:/QoD/projects';

    async createProject(userPrompt: string, projectName = 'gateway_nuclear_project', targetEngine = 'vanilla-web', isComplex = false) {
        console.log(`[NuclearService] 🚀 Triggering Intelligence Engine for prompt: ${userPrompt}`);

        try {
            const aiServicePath = path.resolve(__dirname, '../../../forge-backend/src/aiService.js');
            // eslint-disable-next-line @typescript-eslint/no-var-requires
            const { generateProjectZip } = require(aiServicePath);

            const project = await generateProjectZip(userPrompt, null, [], {
                projectName,
                targetEngine,
                isComplex
            });

            return {
                success: true,
                message: `Projet Nuclear initialisé dans ${project?.path || this.projectsDir}`,
                projectPath: project?.path
            };
        } catch (error: any) {
            console.error(`[NuclearService] ❌ AI Generation failed: ${error.message}`);
            throw error;
        }
    }
}
