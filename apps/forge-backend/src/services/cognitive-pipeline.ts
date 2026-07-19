import { promises as fs } from 'fs'
import * as path from 'path'
import * as aiService from '../aiService'
import { SYSTEM_PROMPTS } from './prompts/SYSTEM_PROMPTS'

/**
 * CognitivePipeline
 * Chef d'orchestre de la transformation cognitive.
 */
export class CognitivePipeline {
    private static seniorDirectives: string = ''

    static async init() {
        const promptPath = path.join(__dirname, 'prompts', 'SENIOR_ENGINEERING_PROMPT.md')
        try {
            this.seniorDirectives = await fs.readFile(promptPath, 'utf8')
            console.log('🐯 [COGNITIVE-PIPELINE] Senior Engineering Directives loaded.')
        } catch (e) {
            console.warn('🐯 [COGNITIVE-PIPELINE] Warning: Prompt file not found.')
        }
    }

    /**
     * Pipeline complet de génération d'élite.
     */
    static async runElite(userPrompt: string, stepCallback?: (step: string, output: any) => void) {
        if (!this.seniorDirectives) await this.init()

        const startTime = Date.now()
        const audit: any = { steps: {} }

        try {
            // 1. NORMALIZATION (CRAFT)
            const craftOutput = await this.stageCall('NORMALIZATION', SYSTEM_PROMPTS.NORMALIZER, userPrompt)
            audit.steps.normalization = craftOutput
            if (stepCallback) stepCallback('craft', craftOutput)

            // 2. DRAFTING (Reasoning)
            const draftOutput = await this.stageCall('DRAFTING', SYSTEM_PROMPTS.DRAFTER, `User Input: ${userPrompt}\nCRAFT Context: ${JSON.stringify(craftOutput)}`)
            audit.steps.draft = draftOutput
            if (stepCallback) stepCallback('draft', draftOutput)

            // 3. REVIEW (Audit)
            const reviewOutput = await this.stageCall('REVIEW', SYSTEM_PROMPTS.REVIEWER, `Draft to audit: ${draftOutput}`)
            audit.steps.review = reviewOutput
            if (stepCallback) stepCallback('review', reviewOutput)

            // 4. FORMATTING (Final)
            const finalResponse = await this.stageCall('FORMATTING', SYSTEM_PROMPTS.FORMATTER, `Valid content: ${draftOutput}\nReview feedback: ${reviewOutput}`)
            audit.steps.final = finalResponse

            audit.totalLatency = Date.now() - startTime
            console.log(`🐯 [COGNITIVE-PIPELINE] Elite run completed in ${audit.totalLatency}ms`)

            return {
                response: finalResponse,
                audit
            }
        } catch (err: any) {
            console.error('🐯 [COGNITIVE-PIPELINE] Pipeline failure:', err.message)
            throw err
        }
    }

    /**
     * Helper pour appeler l'IA avec injecton des directives senior.
     */
    private static async stageCall(name: string, systemPrompt: string, userContent: string) {
        const start = Date.now()
        console.log(`🐯 [PIPELINE] Step ${name} started...`)

        // Merge system prompts with senior directives
        const combinedSystem = `${this.seniorDirectives}\n\nCURRENT STEP DIRECTIVE:\n${systemPrompt}`

        // Mapping to legacy aiService but with refined context
        // This will gradually move to a clean multiLlmRouter call
        // @ts-ignore
        const result = await aiService.simpleAiCall(combinedSystem, userContent)

        const latency = Date.now() - start
        console.log(`🐯 [PIPELINE] Step ${name} done in ${latency}ms`)

        return result
    }
}

export default CognitivePipeline
