import { supabaseMaster } from '../config/supabase';
import { generateEmbedding } from './rag/embedding.service';
import { genAI, MODELS } from '../config/gemini';
// import { logger } from '../utils/logger';

export class ProjectService {
    // 1. Create Project
    async createProject(data: any) {
        const { data: project, error } = await supabaseMaster
            .from('projects')
            .insert(data)
            .select()
            .single();
        if (error) throw error;
        return project;
    }

    // List Projects
    async listProjects() {
        const { data, error } = await supabaseMaster
            .from('projects')
            .select('*')
            .order('created_at', { ascending: false });
        if (error) throw error;
        return data;
    }

    // 2. Add Knowledge
    async addKnowledge(projectId: string, content: string, kind: string, metadata: any = {}) {
        const embedding = await generateEmbedding(content);
        const { error } = await supabaseMaster
            .from('project_embeddings')
            .insert({
                project_id: projectId,
                content,
                kind,
                metadata,
                embedding
            });
        if (error) throw error;
    }

    // 3. Generate Artifact
    async generateArtifact(projectId: string, type: string, prompt: string, options: any = {}) {
        // A. Embed prompt
        const promptEmbedding = await generateEmbedding(prompt);

        // B. Search relevant context
        const { data: contextItems } = await supabaseMaster.rpc('match_project_embeddings', {
            query_embedding: promptEmbedding,
            match_threshold: 0.5,
            match_count: 5,
            filter_project_id: projectId
        });

        // C. Construct LLM Prompt
        const contextStr = contextItems?.map((item: any) => `- ${item.content}`).join('\n') || '';
        const systemPrompt = `You are an expert React Native/Expo engineer.
        Target File: ${options.file_path || 'app/index.tsx'}
        Language: TSX
        Project Context:
        ${contextStr}
        
        Task: ${prompt}
        
        Output only the raw TSX code. No markdown code blocks.`;

        // D. Call LLM
        const model = genAI.getGenerativeModel({ model: MODELS.GENERATION });
        const result = await model.generateContent(systemPrompt);
        const code = result.response.text().replace(/^```tsx|```$/g, ''); // Basic cleanup

        // E. Save Artifact
        const { data: artifact, error } = await supabaseMaster
            .from('artifacts')
            .insert({
                project_id: projectId,
                type,
                prompt_used: prompt,
                code_tsx: code,
                status: 'ready', // Spec says 'pending' then 'ready' by worker, but we are doing sync generation for now. 
                // However, spec says "Le backend répond immédiatement avec un ID... puis traite...".
                // For now, we keep sync generation but use 'ready' as instant result. 
                meta: { file_path: options.file_path || `app/generated/${type}.tsx` },
                llm_model: MODELS.GENERATION
            })
            .select()
            .single();

        if (error) throw error;
        return artifact;
    }

    // 4. Get Artifacts (Polling)
    async getReadyArtifacts(projectId: string) {
        const { data, error } = await supabaseMaster
            .from('artifacts')
            .select('*')
            .eq('project_id', projectId)
            .eq('status', 'ready');
        if (error) throw error;
        return data;
    }

    async markArtifactAsSynced(artifactId: string) {
        const { error } = await supabaseMaster
            .from('artifacts')
            .update({ status: 'synced' })
            .eq('id', artifactId);

        if (error) throw error;
        return true;
    }
}

export const projectService = new ProjectService();
