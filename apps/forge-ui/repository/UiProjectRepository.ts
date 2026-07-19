// Repository pour la gestion des projets UI/UX dans Retrofit
import { UiProject } from '../types/ui-project';

// Simule un stockage en mémoire (à remplacer par une vraie DB ou API)
const uiProjects: Record<string, UiProject> = {};

export class UiProjectRepository {
  static async getById(id: string): Promise<UiProject | null> {
    return uiProjects[id] || null;
  }

  static async save(project: UiProject): Promise<void> {
    uiProjects[project.id] = project;
  }

  static async getAll(): Promise<UiProject[]> {
    return Object.values(uiProjects);
  }

  static async delete(id: string): Promise<void> {
    delete uiProjects[id];
  }
}
