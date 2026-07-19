/**
 * AiClient - Integration with Google Gemini for FixPlan generation
 * Uses z-ai-web-dev-sdk for AI capabilities
 */

import { FixPlan, FixPlanContext, FixStep, SopSearchResult } from '@/lib/sop-types';

export class AiClient {
  private model: string;

  constructor(model: string = 'gemini-2.0-flash-exp') {
    this.model = model;
  }

  /**
   * Analyze issues and generate a FixPlan
   */
  async analyseIssues(ctx: FixPlanContext): Promise<FixPlan> {
    const prompt = this.buildPrompt(ctx);

    try {
      // Call LLM skill through z-ai-web-dev-sdk
      const { LLM } = await import('z-ai-web-dev-sdk');

      const response = await LLM.chat.completions.create({
        model: this.model,
        messages: [
          {
            role: 'system',
            content: this.getSystemPrompt(),
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        temperature: 0.3,
        max_tokens: 2000,
      });

      const content = response.choices[0]?.message?.content || '';
      const fixPlan = this.parseFixPlanResponse(content, ctx);

      return fixPlan;
    } catch (error) {
      console.error('Error calling LLM:', error);

      // Return a fallback fix plan
      return this.getFallbackFixPlan(ctx);
    }
  }

  /**
   * Generate embedding for text (for RAG)
   */
  async embed(text: string): Promise<number[]> {
    try {
      // This would use an embedding model
      // For now, return a simple hash-based vector
      const vector: number[] = [];
      const hash = this.hashCode(text);

      for (let i = 0; i < 384; i++) {
        vector.push(((hash * (i + 1)) % 1000) / 1000);
      }

      return vector;
    } catch (error) {
      console.error('Error generating embedding:', error);
      return new Array(384).fill(0);
    }
  }

  /**
   * Build the prompt for the AI
   */
  private buildPrompt(ctx: FixPlanContext): string {
    let prompt = `Project Information:
- Name: ${ctx.project.name}
- Type: ${ctx.project.type}
- Path: ${ctx.project.rootPath}

Issues Detected:
${this.formatIssues(ctx.issues)}`;

    // Add similar SOPs context if available
    if (ctx.similarSops.length > 0) {
      prompt += `\n\nSimilar SOPs from History:\n${this.formatSimilarSops(ctx.similarSops)}`;
    }

    // Add relevant log snippets
    if (ctx.rawLogs) {
      prompt += `\n\nRelevant Log Snippets:\n${this.formatLogs(ctx.rawLogs, ctx.issues)}`;
    }

    prompt += `\n\nPlease analyze these issues and provide a comprehensive fix plan.`;

    return prompt;
  }

  /**
   * Get system prompt
   */
  private getSystemPrompt(): string {
    return `You are an expert debugging assistant for JavaScript/TypeScript projects (Expo, React, Electron, Node.js).

Your role is to:
1. Analyze reported issues
2. Identify root causes
3. Provide step-by-step fix plans
4. Suggest specific commands and file changes

Format your response as a JSON object with the following structure:
{
  "summary": "Brief summary of the problem and solution",
  "confidence": "low|medium|high",
  "steps": [
    {
      "id": "step_1",
      "title": "Step title",
      "description": "Detailed description",
      "command": "command to run (optional)",
      "fileEdits": [{"filePath": "path/to/file", "patch": "diff or description"}]
    }
  ]
}

Rules:
- Be specific about file paths and code changes
- Include exact commands to run
- Reference similar issues from the past when applicable
- Assess confidence based on issue clarity and available context
- If uncertain, mark confidence as "low" and suggest debugging steps`;
  }

  /**
   * Format issues for the prompt
   */
  private formatIssues(issues: any[]): string {
    return issues
      .map((issue, i) => {
        return `${i + 1}. [${issue.severity.toUpperCase()}] ${issue.kind}: ${issue.message}
   ${issue.suggestion || 'No suggestion'}
   Source: ${issue.sourceProcess}
   Snippet: ${issue.rawSnippet.slice(0, 200)}`;
      })
      .join('\n');
  }

  /**
   * Format similar SOPs for the prompt
   */
  private formatSimilarSops(sops: SopSearchResult[]): string {
    return sops
      .map((sop, i) => {
        return `${i + 1}. Similarity: ${(sop.score * 100).toFixed(0)}%
   Summary: ${sop.sop.summary}
   Root Cause: ${sop.sop.rootCause || 'N/A'}
   Steps: ${sop.sop.steps.map(s => s.title).join(', ')}`;
      })
      .join('\n');
  }

  /**
   * Format logs for the prompt
   */
  private formatLogs(logs: string, issues: any[]): string {
    const relevantLines: string[] = [];

    for (const issue of issues) {
      if (logs.includes(issue.message)) {
        const lines = logs.split('\n');
        for (const line of lines) {
          if (line.includes(issue.message) || line.includes(issue.kind)) {
            relevantLines.push(line.slice(0, 300));
          }
        }
      }
    }

    return relevantLines.slice(0, 10).join('\n');
  }

  /**
   * Parse AI response into FixPlan
   */
  private parseFixPlanResponse(content: string, ctx: FixPlanContext): FixPlan {
    try {
      // Try to extract JSON from the response
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      const jsonString = jsonMatch ? jsonMatch[0] : content;

      const parsed = JSON.parse(jsonString);

      return {
        id: `fixplan_${Date.now()}`,
        sopId: '', // Will be set when SOP is created
        summary: parsed.summary || 'Auto-generated fix plan',
        confidence: parsed.confidence || 'medium',
        steps: (parsed.steps || []).map((step: any) => ({
          id: step.id || `step_${Date.now()}`,
          title: step.title || 'Fix Step',
          description: step.description || '',
          command: step.command || undefined,
          fileEdits: step.fileEdits || undefined,
        })),
        applied: false,
        createdAt: new Date(),
      };
    } catch (error) {
      console.error('Error parsing AI response:', error);
      return this.getFallbackFixPlan(ctx);
    }
  }

  /**
   * Get fallback fix plan when AI fails
   */
  private getFallbackFixPlan(ctx: FixPlanContext): FixPlan {
    const steps: FixStep[] = [];

    // Generate generic steps based on issue types
    for (const issue of ctx.issues) {
      const step: FixStep = {
        id: `step_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        title: `Fix ${issue.kind} error`,
        description: issue.suggestion || `Investigate and fix: ${issue.message}`,
        command: this.getSuggestedCommand(issue),
      };

      steps.push(step);
    }

    return {
      id: `fixplan_${Date.now()}`,
      sopId: '',
      summary: `Fix plan for ${ctx.issues.length} issues in ${ctx.project.name}`,
      confidence: 'low',
      steps,
      applied: false,
      createdAt: new Date(),
    };
  }

  /**
   * Get suggested command based on issue type
   */
  private getSuggestedCommand(issue: any): string | undefined {
    switch (issue.kind) {
      case 'dependency':
        return 'pnpm install';
      case 'typescript':
        return 'pnpm run build';
      case 'lint':
        return 'pnpm run lint';
      case 'node-deprecation':
        return 'node --version && pnpm install';
      default:
        return undefined;
    }
  }

  /**
   * Simple hash function
   */
  private hashCode(str: string): number {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return Math.abs(hash);
  }
}

// Singleton instance
let aiClientInstance: AiClient | null = null;

export function getAiClient(): AiClient {
  if (!aiClientInstance) {
    aiClientInstance = new AiClient(process.env.AI_MODEL || 'gemini-2.0-flash-exp');
  }
  return aiClientInstance;
}
