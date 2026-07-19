
import { create } from 'zustand';
import { Project } from '../types';
import { gatewayService } from '../services/gatewayService';

interface ProjectState {
    projects: Project[];
    isLoading: boolean;
    fetchProjects: () => Promise<void>;
    openInIde: (projectPath: string, ide: 'vscode' | 'cursor' | 'antigravity') => void;
}

export const useProjectStore = create<ProjectState>((set) => ({
    projects: [],
    isLoading: false,
    fetchProjects: async () => {
        set({ isLoading: true });
        try {
            const projects = await gatewayService.getProjects();
            set({ projects, isLoading: false });
        } catch (error) {
            console.error('Failed to fetch projects', error);
            set({ isLoading: false });
        }
    },
    openInIde: (projectPath, ide) => {
        gatewayService.sendIdeCommand(projectPath, ide);
    }
}));
