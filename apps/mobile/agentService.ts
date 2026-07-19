
import { generateDeepSeekResponse } from './deepseekService';
import { Project, Skill } from './types';

export interface AgentTask {
    id: string;
    type: 'analysis' | 'scaffolding' | 'debugging' | 'optimization';
    status: 'pending' | 'running' | 'completed' | 'failed';
    description: string;
    result?: string;
    progress: number;
}

export class TigerAgent {
    private projects: Project[];
    private skills: Skill[];

    constructor(projects: Project[], skills: Skill[]) {
        this.projects = projects;
        this.skills = skills;
    }

    async processTask(instruction: string): Promise<AgentTask> {
        const prompt = `
      You are the Tiger autonomous agent. 
      CONTEXT:
      Projects: ${this.projects.map(p => p.name).join(', ')}
      Skills/MCPs: ${this.skills.map(s => s.name).join(', ')}

      USER INSTRUCTION: ${instruction}

      Analyze the instruction and perform the task. 
      If it's a code request, provide the code. 
      If it's a project management request, provide the plan.
    `;

        const response = await generateDeepSeekResponse(prompt);

        return {
            id: Date.now().toString(),
            type: 'analysis',
            status: 'completed',
            description: instruction,
            result: response.text,
            progress: 100
        };
    }
}
