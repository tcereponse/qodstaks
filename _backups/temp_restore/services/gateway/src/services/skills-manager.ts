
import * as fs from 'fs/promises';
import { existsSync } from 'fs';
import * as path from 'path';
import { execFile } from 'child_process';
import { promisify } from 'util';
import type { SkillDescriptor, SkillTrust } from './skill-trust';

const execFileAsync = promisify(execFile);

const envPath = (name: string): string | undefined => {
    const raw = String(process.env[name] ?? '').trim();
    return raw ? raw : undefined;
};

const isSafeSkillName = (name: string): boolean => /^[a-zA-Z0-9_-]+$/.test(name);

const findWorkspaceRoot = (startDir: string): string => {
    let current = path.resolve(startDir);
    for (let i = 0; i < 10; i++) {
        const pnpmWorkspace = path.join(current, 'pnpm-workspace.yaml');
        const openclawJson = path.join(current, 'openclaw.json');

        if (existsSync(pnpmWorkspace) || existsSync(openclawJson)) {
            return current;
        }

        const parent = path.dirname(current);
        if (parent === current) break;
        current = parent;
    }
    return path.resolve(startDir);
};

export class SkillsManager {
    private readonly workspaceRoot: string;
    private readonly trustedSkillsPath: string;
    private readonly installedSkillsPath: string;

    constructor() {
        // Prefer cwd (dev/prod), then fall back to __dirname.
        this.workspaceRoot = findWorkspaceRoot(process.cwd()) ?? findWorkspaceRoot(__dirname);
        this.trustedSkillsPath = envPath('SKILLS_TRUSTED_DIR') ?? path.join(this.workspaceRoot, 'skills');
        this.installedSkillsPath = envPath('SKILLS_INSTALLED_DIR') ?? path.join(this.workspaceRoot, 'installed_skills');
    }

    async listSkills() {
        const detailed = await this.listSkillsDetailed();
        return detailed.map(s => s.name);
    }

    async listSkillsDetailed(): Promise<SkillDescriptor[]> {
        const trusted = await this.listFromDir(this.trustedSkillsPath, 'trusted');
        const installed = await this.listFromDir(this.installedSkillsPath, 'installed');

        // De-duplicate by name; trusted wins.
        const byName = new Map<string, SkillDescriptor>();
        for (const s of installed) byName.set(s.name, s);
        for (const s of trusted) byName.set(s.name, s);
        return Array.from(byName.values()).sort((a, b) => a.name.localeCompare(b.name));
    }

    async executeSkill(skillName: string, args: string[]) {
        const safeName = String(skillName || '').trim();
        if (!isSafeSkillName(safeName)) {
            return { success: false, error: 'Invalid skill name' };
        }

        const resolved = await this.resolveSkillScript(safeName);
        if (!resolved) {
            return { success: false, error: `Skill not found: ${safeName}` };
        }

        if (resolved.trust !== 'trusted') {
            return {
                success: false,
                error: `Skill execution blocked (trust=${resolved.trust}). Only trusted skills can execute.`
            };
        }

        const safeArgs = Array.isArray(args) ? args.map(a => String(a)) : [];

        try {
            const { stdout, stderr } = await execFileAsync('node', [resolved.scriptPath, ...safeArgs], {
                cwd: this.workspaceRoot,
                timeout: 60_000,
                windowsHide: true,
                maxBuffer: 5 * 1024 * 1024,
            });
            return { success: true, output: stdout, error: stderr };
        } catch (error: any) {
            return { success: false, error: error.message };
        }
    }

    private async listFromDir(dirPath: string, trust: SkillTrust): Promise<SkillDescriptor[]> {
        try {
            const items = await fs.readdir(dirPath, { withFileTypes: true });
            const candidates = items
                .filter(item => !item.name.startsWith('.'))
                .filter(item => item.isDirectory() || item.name.endsWith('.js'))
                .map(item => ({
                    item,
                    name: item.isDirectory() ? item.name : item.name.replace(/\.js$/i, ''),
                    sourcePath: path.join(dirPath, item.name),
                }))
                .filter(c => isSafeSkillName(c.name));

            const resolved = await Promise.all(
                candidates.map(async (c) => {
                    if (!c.item.isDirectory()) {
                        return { ok: true, name: c.name, trust, sourcePath: c.sourcePath } as const;
                    }

                    const script = path.join(dirPath, c.name, 'scripts', 'execute.js');
                    try {
                        await fs.access(script);
                        return { ok: true, name: c.name, trust, sourcePath: c.sourcePath } as const;
                    } catch {
                        return { ok: false } as const;
                    }
                })
            );

            return resolved
                .filter(r => r.ok)
                .map(r => ({ name: r.name, trust: r.trust, sourcePath: r.sourcePath }));
        } catch {
            return [];
        }
    }

    private async resolveSkillScript(skillName: string): Promise<{ trust: SkillTrust; scriptPath: string } | null> {
        const candidates: Array<{ trust: SkillTrust; baseDir: string }> = [
            { trust: 'trusted', baseDir: this.trustedSkillsPath },
            { trust: 'installed', baseDir: this.installedSkillsPath },
        ];

        for (const c of candidates) {
            // Directory-based: <skill>/scripts/execute.js
            const dirScript = path.join(c.baseDir, skillName, 'scripts', 'execute.js');
            try {
                await fs.access(dirScript);
                return { trust: c.trust, scriptPath: dirScript };
            } catch {
                // ignore
            }

            // Single-file: <skill>.js
            const fileScript = path.join(c.baseDir, `${skillName}.js`);
            try {
                await fs.access(fileScript);
                return { trust: c.trust, scriptPath: fileScript };
            } catch {
                // ignore
            }
        }

        return null;
    }
}
