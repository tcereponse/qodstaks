
import * as fs from 'fs/promises';
import * as path from 'path';
import { execFile } from 'child_process';

// --- V5 : Smart Cache Algorithm ---
class AdaptiveCache<T> {
    private cache = new Map<string, { value: T, timestamp: number }>();
    private ttl: number;

    constructor(ttlSeconds: number = 60) {
        this.ttl = ttlSeconds * 1000;
    }

    get(key: string): T | null {
        const item = this.cache.get(key);
        if (!item) return null;
        if (Date.now() - item.timestamp > this.ttl) {
            this.cache.delete(key);
            return null;
        }
        return item.value;
    }

    set(key: string, value: T) {
        this.cache.set(key, { value, timestamp: Date.now() });
    }

    clear() {
        this.cache.clear();
    }
}

export class ProjectManager {
    private baseDir: string = String(process.env.PROJECTS_BASE_DIR || 'E:/QoD/projects');
    private projectCache = new AdaptiveCache<any[]>(30); // Cache de 30 secondes

    async listProjects() {
        // V5 : Vérification du cache
        const cached = this.projectCache.get('projects_list');
        if (cached) {
            console.log("⚡ [ProjectManager] V5: Smart Cache Hit");
            return cached;
        }

        try {
            console.log("🔍 [ProjectManager] V5: Smart Cache Miss, scanning disk...");
            const items = await fs.readdir(this.baseDir, { withFileTypes: true });
            const ignored = ['$RECYCLE.BIN', 'System Volume Information', 'node_modules', '.pnpm-store', 'Config.Msi', 'msdownld.tmp'];

            const projects = [];
            for (const item of items) {
                if (item.isDirectory() && !item.name.startsWith('.') && !ignored.includes(item.name)) {
                    projects.push({
                        id: item.name,
                        name: item.name,
                        path: path.join(this.baseDir, item.name).replace(/\\/g, '/'),
                        status: 'active'
                    });
                }
            }

            // Mise en cache
            this.projectCache.set('projects_list', projects);
            return projects;
        } catch (error) {
            console.error('Error listing projects:', error);
            return [];
        }
    }

    async openInIde(projectPath: string, ide: 'vscode' | 'cursor' | 'antigravity') {
        const command = ide === 'vscode' ? 'code' : ide === 'cursor' ? 'cursor' : 'antigravity';
        const resolved = this.resolveProjectPath(projectPath);
        if (!resolved) {
            throw new Error('Refusing to open IDE outside PROJECTS_BASE_DIR');
        }

        await new Promise<void>((resolve) => {
            execFile(command, [resolved], { windowsHide: true }, () => resolve());
        });
    }

    async writeFile(filePath: string, content: string) {
        try {
            // V5 FIX: Strip 'projects/' prefix if already present to avoid double-nesting
            const cleanPath = filePath.replace(/^projects[\/\\]/, '');
            if (path.isAbsolute(cleanPath)) {
                throw new Error('Absolute paths are not allowed for WRITE_FILE');
            }
            const absolutePath = this.resolveProjectPath(cleanPath);
            if (!absolutePath) {
                throw new Error('Refusing to write outside PROJECTS_BASE_DIR');
            }
            await fs.mkdir(path.dirname(absolutePath), { recursive: true });
            await fs.writeFile(absolutePath, content, 'utf8');
            console.log(`💾 [ProjectManager] File written: ${absolutePath}`);
            return { success: true, path: absolutePath };
        } catch (error: any) {
            console.error(`❌ [ProjectManager] Failed to write file: ${error.message}`);
            throw error;
        }
    }

    private resolveProjectPath(relativeOrAbsolute: string): string | null {
        const raw = String(relativeOrAbsolute || '').trim();
        if (!raw) return null;

        const base = path.resolve(this.baseDir);
        const resolved = path.resolve(base, raw);

        // Ensure resolved is within base dir.
        if (resolved === base) return resolved;
        if (!resolved.startsWith(base + path.sep)) return null;
        return resolved;
    }
}
