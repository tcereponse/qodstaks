/**
 * SopStore - Persistence layer for SOP documents
 * Supports local storage and optional Supabase cloud sync with RAG
 */

import { SopDocument, SopSearchResult, EmbeddingVector } from '@/lib/sop-types';
import { db } from '@/lib/db';
import { Prisma } from '@prisma/client';

export class SopStore {
  private supabaseUrl?: string;
  private supabaseKey?: string;

  constructor(config?: { supabaseUrl?: string; supabaseKey?: string }) {
    this.supabaseUrl = config?.supabaseUrl;
    this.supabaseKey = config?.supabaseKey;
  }

  /**
   * Save SOP to local database (and optionally Supabase)
   */
  async saveSop(sop: SopDocument): Promise<void> {
    const stepsJson = JSON.stringify(sop.steps);
    const embeddingJson = sop.embedding ? JSON.stringify(sop.embedding) : null;

    // Save to local database
    await db.sop.upsert({
      where: { id: sop.id },
      update: {
        summary: sop.summary,
        rootCause: sop.rootCause,
        steps: stepsJson,
        version: { increment: 1 },
        updatedAt: new Date(),
      },
      create: {
        id: sop.id,
        projectId: sop.projectId,
        runId: sop.runId,
        summary: sop.summary,
        rootCause: sop.rootCause,
        steps: stepsJson,
        aiModel: sop.aiModel,
        embedding: embeddingJson,
        version: sop.version,
        isDraft: sop.isDraft,
        createdAt: sop.createdAt,
        updatedAt: sop.updatedAt,
      },
    });

    // Sync to Supabase if configured
    if (this.supabaseUrl && this.supabaseKey) {
      await this.syncToSupabase(sop);
    }
  }

  /**
   * Get SOP by project ID
   */
  async getSopByProject(projectId: string): Promise<SopDocument | null> {
    const sop = await db.sop.findFirst({
      where: {
        projectId,
        isDraft: false,
      },
      orderBy: { createdAt: 'desc' },
    });

    if (!sop) {
      return null;
    }

    return this.mapToSopDocument(sop);
  }

  /**
   * Get SOP by ID
   */
  async getSopById(sopId: string): Promise<SopDocument | null> {
    const sop = await db.sop.findUnique({
      where: { id: sopId },
    });

    if (!sop) {
      return null;
    }

    return this.mapToSopDocument(sop);
  }

  /**
   * Get all SOPs for a project
   */
  async getSopsByProject(projectId: string): Promise<SopDocument[]> {
    const sops = await db.sop.findMany({
      where: {
        projectId,
        isDraft: false,
      },
      orderBy: { createdAt: 'desc' },
    });

    return sops.map(s => this.mapToSopDocument(s));
  }

  /**
   * Search SOPs by text (local implementation)
   * For full RAG capabilities, this would use Supabase pgvector
   */
  async searchSimilarSops(queryText: string, limit = 5): Promise<SopSearchResult[]> {
    // Simple text search in local database
    // In production, this would use Supabase pgvector similarity search
    const sops = await db.sop.findMany({
      where: {
        OR: [
          { summary: { contains: queryText } },
          { rootCause: { contains: queryText } },
        ],
        isDraft: false,
      },
      take: limit,
      orderBy: { createdAt: 'desc' },
    });

    return sops.map(sop => ({
      sop: this.mapToSopDocument(sop),
      score: this.calculateSimilarityScore(queryText, sop.summary),
    }));
  }

  /**
   * Delete SOP
   */
  async deleteSop(sopId: string): Promise<void> {
    await db.sop.delete({
      where: { id: sopId },
    });
  }

  /**
   * Get SOP statistics
   */
  async getStats() {
    const total = await db.sop.count({ where: { isDraft: false } });
    const uniqueProjects = await db.sop.groupBy({
      by: ['projectId'],
      where: { isDraft: false },
    });

    return {
      total,
      uniqueProjects: uniqueProjects.length,
    };
  }

  /**
   * Sync SOP to Supabase
   */
  private async syncToSupabase(sop: SopDocument): Promise<void> {
    if (!this.supabaseUrl || !this.supabaseKey) {
      return;
    }

    try {
      const response = await fetch(`${this.supabaseUrl}/rest/v1/sops`, {
        method: sop.version === 1 ? 'POST' : 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'apikey': this.supabaseKey,
          'Authorization': `Bearer ${this.supabaseKey}`,
        },
        body: JSON.stringify({
          id: sop.id,
          project_id: sop.projectId,
          run_id: sop.runId,
          summary: sop.summary,
          root_cause: sop.rootCause,
          steps: sop.steps,
          ai_model: sop.aiModel,
          embedding: sop.embedding,
          version: sop.version,
          is_draft: sop.isDraft,
          created_at: sop.createdAt.toISOString(),
          updated_at: sop.updatedAt.toISOString(),
        }),
      });

      if (!response.ok) {
        console.error('Failed to sync to Supabase:', await response.text());
      }
    } catch (error) {
      console.error('Error syncing to Supabase:', error);
    }
  }

  /**
   * Calculate simple similarity score (cosine similarity placeholder)
   * In production, this would use Supabase pgvector
   */
  private calculateSimilarityScore(query: string, text: string): number {
    const queryWords = query.toLowerCase().split(/\s+/);
    const textWords = text.toLowerCase().split(/\s+/);

    const intersection = queryWords.filter(word => textWords.includes(word));
    const union = new Set([...queryWords, ...textWords]);

    return intersection.length / union.size;
  }

  /**
   * Map database record to SopDocument
   */
  private mapToSopDocument(sop: any): SopDocument {
    return {
      id: sop.id,
      projectId: sop.projectId,
      projectPath: '', // Would need to join with Project table
      runId: sop.runId || undefined,
      summary: sop.summary,
      rootCause: sop.rootCause || undefined,
      steps: JSON.parse(sop.steps),
      issuesIds: [], // Would need to join with Issue table
      aiModel: sop.aiModel || undefined,
      embedding: sop.embedding ? JSON.parse(sop.embedding) : undefined,
      version: sop.version,
      isDraft: sop.isDraft,
      createdAt: sop.createdAt,
      updatedAt: sop.updatedAt,
    };
  }
}

// Singleton instance
let sopStoreInstance: SopStore | null = null;

export function getSopStore(): SopStore {
  if (!sopStoreInstance) {
    sopStoreInstance = new SopStore({
      supabaseUrl: process.env.SUPABASE_URL,
      supabaseKey: process.env.SUPABASE_SERVICE_KEY,
    });
  }
  return sopStoreInstance;
}
