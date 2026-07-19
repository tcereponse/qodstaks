import * as aiService from '../aiService'
import { SupabaseService } from './supabaseService'
import { CognitivePipeline } from './cognitive-pipeline'

/**
 * AIOrchestrator
 * Centralise les appels d'intelligence et la gestion des prompts sophistiqués.
 */
export class AIOrchestrator {
    /**
     * Génère un Blueprint technique complet via le pipeline cognitif.
     */
    static async generateBlueprint(userPrompt: string, options: any = {}) {
        console.log(`[AI-ORCHESTRATOR] Initiating Elite Blueprint for: ${userPrompt}`)

        // Exécution du pipeline multi-étapes (Stage 34)
        const { response, audit } = await CognitivePipeline.runElite(userPrompt)

        // Record latency and audit in DB
        await SupabaseService.recordMission({
            instruction: userPrompt,
            status: 'blueprint_elite',
            projectPath: options.projectPath || 'pending',
            result: response,
            metadata: { audit }
        })

        return response
    }

    /**
     * Orchestre la génération globale d'un projet (Wave 1-4).
     */
    static async forgeProject(params: {
        prompt: string;
        projectName: string;
        targetEngine: string;
        isComplex: boolean;
        requiredFeatures?: string[];
        inspirationContext?: string;
        res?: any;
    }) {
        const { prompt, projectName, targetEngine, isComplex, requiredFeatures, inspirationContext, res } = params

        console.log(`[AI-ORCHESTRATOR] Starting Forge for: ${projectName}`)

        // @ts-ignore
        return await aiService.generateProjectZip(prompt, res, [], {
            projectName,
            targetEngine,
            isComplex,
            requiredFeatures,
            inspirationContext
        })
    }

    /**
     * Orchestre le flux atomique : Conception -> Construction (Direct-to-Build).
     */
    static async forgeAtomicProject(params: {
        prompt: string;
        projectName: string;
        targetEngine: string;
        requiredFeatures?: string[];
        inspirationContext?: string;
        res?: any;
    }) {
        const { prompt, projectName, targetEngine, requiredFeatures, inspirationContext, res } = params

        console.log(`[AI-ORCHESTRATOR] Starting Atomic Direct-to-Build for: ${projectName}`)

        // @ts-ignore
        return await aiService.forgeAtomicFlow(prompt, res, [], {
            projectName,
            targetEngine,
            requiredFeatures,
            inspirationContext
        })
    }

    /**
     * Exécute le build réel du code source.
     */
    static async buildProject(params: {
        projectPath: string;
        projectName: string;
        prompt: string;
        targetEngine: string;
        res?: any;
        selectedModules?: string[];
    }) {
        const { projectPath, projectName, prompt, targetEngine, res, selectedModules } = params

        console.log(`[AI-ORCHESTRATOR] Starting Build for: ${projectName} at ${projectPath}`)

        // @ts-ignore
        return await aiService.generateProjectBuild(projectPath, projectName, prompt, res, targetEngine, selectedModules)
    }

    /**
     * Résout une interaction chat avec le contexte projet.
     */
    static async solveChat(message: string, projectPath: string, context: any = {}) {
        const { systemPromptName, ...extraContext } = context
        // @ts-ignore
        const reply = await aiService.solveTigerChat(message, projectPath, {
            ...extraContext,
            systemPromptName
        })

        try {
            // Record in Supabase via Unified Service
            await SupabaseService.recordMission({
                instruction: message,
                status: 'chat',
                projectPath: projectPath || 'unknown',
                result: typeof reply === 'string' ? reply : JSON.stringify(reply)
            })
        } catch (err: any) {
            console.error(`🐯 [DB] Chat record failure: ${err.message}`)
        }

        return {
            reply,
            timestamp: new Date(),
            source: 'forge-backend'
        }
    }
    /**
     * Exécute uniquement la Phase 3 (Autonomie & Tiger Healing) sur un projet existant.
     */
    static async launchPhase3(projectPath: string) {
        console.log(`[AI-ORCHESTRATOR] 🚀 Launching Phase 3 on: ${projectPath}`)
        // @ts-ignore
        return await aiService.executeAutonomousFlow(projectPath)
    }
}

export default AIOrchestrator
