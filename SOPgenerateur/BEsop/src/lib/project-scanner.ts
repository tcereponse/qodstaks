/**
 * ProjectScanner - Detects and analyzes local projects
 * Supports Expo, React Web, Electron, and Node/TS projects
 */

import { ProjectType, ProjectMetadata, ScanOptions } from '@/lib/sop-types';
import { readdir, readFile, stat } from 'fs/promises';
import { join } from 'path';

export class ProjectScanner {
  private readonly maxDepth: number;

  constructor(options?: { maxDepth?: number }) {
    this.maxDepth = options?.maxDepth || 4;
  }

  /**
   * Scan multiple root paths for projects
   */
  async scan(options: ScanOptions = {}): Promise<ProjectMetadata[]> {
    const roots = options.rootPaths || this.getDefaultRoots();
    const projects: ProjectMetadata[] = [];

    for (const rootPath of roots) {
      try {
        const found = await this.scanDirectory(rootPath, 0, options);
        projects.push(...found);
      } catch (error) {
        console.error(`Failed to scan ${rootPath}:`, error);
      }
    }

    return projects;
  }

  /**
   * Scan a single directory for a project
   */
  async scanSingle(rootPath: string): Promise<ProjectMetadata | null> {
    try {
      const metadata = await this.detectProject(rootPath);
      return metadata;
    } catch (error) {
      console.error(`Failed to scan ${rootPath}:`, error);
      return null;
    }
  }

  /**
   * Recursively scan a directory
   */
  private async scanDirectory(
    dirPath: string,
    depth: number,
    options: ScanOptions
  ): Promise<ProjectMetadata[]> {
    if (depth > this.maxDepth) {
      return [];
    }

    // Check if this directory is a project root
    const project = await this.detectProject(dirPath);
    if (project) {
      return [project];
    }

    // Check if we should skip this directory
    const skipDirs = ['node_modules', '.git', '.next', 'dist', 'build', 'coverage'];
    const baseName = dirPath.split('/').pop();

    if (baseName && skipDirs.includes(baseName)) {
      return [];
    }

    // Recursively scan subdirectories
    const projects: ProjectMetadata[] = [];
    try {
      const entries = await readdir(dirPath, { withFileTypes: true });

      for (const entry of entries) {
        if (entry.isDirectory()) {
          const fullPath = join(dirPath, entry.name);
          const subProjects = await this.scanDirectory(fullPath, depth + 1, options);
          projects.push(...subProjects);
        }
      }
    } catch (error) {
      // Skip directories we can't read
    }

    return projects;
  }

  /**
   * Detect if a directory contains a project and analyze it
   */
  private async detectProject(dirPath: string): Promise<ProjectMetadata | null> {
    const packageJsonPath = join(dirPath, 'package.json');

    try {
      const packageStat = await stat(packageJsonPath);
      if (!packageStat.isFile()) {
        return null;
      }

      const packageContent = await readFile(packageJsonPath, 'utf-8');
      const packageJson = JSON.parse(packageContent);

      const hasTsConfig = await this.fileExists(join(dirPath, 'tsconfig.json'));
      const hasExpoConfig = await this.hasExpoConfig(dirPath);

      const projectType = this.determineProjectType(packageJson, hasExpoConfig, hasTsConfig);

      return {
        id: this.generateId(dirPath),
        name: packageJson.name || dirPath.split('/').pop() || 'Unknown',
        rootPath: dirPath,
        type: projectType,
        packageJsonPath,
        hasTsConfig,
        hasExpoConfig,
        scripts: packageJson.scripts || {},
        lastScanAt: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
      };
    } catch (error) {
      return null;
    }
  }

  /**
   * Determine project type based on package.json and configs
   */
  private determineProjectType(
    packageJson: any,
    hasExpoConfig: boolean,
    hasTsConfig: boolean
  ): ProjectType {
    // Check for Expo
    if (hasExpoConfig || this.hasDependency(packageJson, 'expo')) {
      return 'expo';
    }

    // Check for Electron
    if (this.hasDependency(packageJson, 'electron')) {
      return 'electron';
    }

    // Check for React Web (has react, react-dom)
    if (
      this.hasDependency(packageJson, 'react') &&
      this.hasDependency(packageJson, 'react-dom')
    ) {
      return 'react-web';
    }

    // Check for Node/TS
    if (hasTsConfig) {
      return 'node-ts';
    }

    return 'unknown';
  }

  /**
   * Check if package has a specific dependency
   */
  private hasDependency(packageJson: any, depName: string): boolean {
    return (
      (packageJson.dependencies && packageJson.dependencies[depName]) ||
      (packageJson.devDependencies && packageJson.devDependencies[depName]) ||
      (packageJson.peerDependencies && packageJson.peerDependencies[depName])
    );
  }

  /**
   * Check if directory has Expo config
   */
  private async hasExpoConfig(dirPath: string): Promise<boolean> {
    const expoFiles = ['app.json', 'app.config.js', 'app.config.ts', 'app.config.json'];
    for (const file of expoFiles) {
      if (await this.fileExists(join(dirPath, file))) {
        return true;
      }
    }
    return false;
  }

  /**
   * Check if file exists
   */
  private async fileExists(filePath: string): Promise<boolean> {
    try {
      const stats = await stat(filePath);
      return stats.isFile();
    } catch {
      return false;
    }
  }

  /**
   * Generate ID from path
   */
  private generateId(path: string): string {
    // Create a simple hash from the path
    let hash = 0;
    const str = path.toLowerCase();
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32bit integer
    }
    return `proj_${Math.abs(hash).toString(16)}`;
  }

  /**
   * Get default root paths to scan
   */
  private getDefaultRoots(): string[] {
    // In a real implementation, this would be configurable
    // For now, return current directory
    return [process.cwd()];
  }
}

// Singleton instance
let scannerInstance: ProjectScanner | null = null;

export function getProjectScanner(): ProjectScanner {
  if (!scannerInstance) {
    scannerInstance = new ProjectScanner();
  }
  return scannerInstance;
}
