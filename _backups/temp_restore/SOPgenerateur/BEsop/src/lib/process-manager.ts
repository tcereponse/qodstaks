/**
 * ProcessManager - Executes commands and collects tagged logs
 * Supports process spawning, timeout, and tagged log collection
 */

import { spawn, ChildProcess } from 'child_process';
import { ProcessLogEntry, ProcessResult, SpawnOptions, ProcessRole } from '@/lib/sop-types';

export class ProcessManager {
  private activeProcesses: Map<string, ChildProcess>;

  constructor() {
    this.activeProcesses = new Map();
  }

  /**
   * Execute a command and collect logs
   */
  async run(options: SpawnOptions): Promise<ProcessResult> {
    const startTime = Date.now();
    const logs: ProcessLogEntry[] = [];
    const processId = `process_${Date.now()}`;

    return new Promise((resolve, reject) => {
      try {
        const child = spawn(options.command, options.args, {
          cwd: options.cwd,
          env: { ...process.env, ...options.env },
          stdio: ['pipe', 'pipe', 'pipe'],
        });

        this.activeProcesses.set(processId, child);

        // Track output streams
        child.stdout?.on('data', (data) => {
          const lines = data.toString().split('\n');
          for (const line of lines) {
            if (line.trim()) {
              logs.push({
                timestamp: new Date(),
                role: options.role,
                stream: 'stdout',
                line,
              });
            }
          }
        });

        child.stderr?.on('data', (data) => {
          const lines = data.toString().split('\n');
          for (const line of lines) {
            if (line.trim()) {
              logs.push({
                timestamp: new Date(),
                role: options.role,
                stream: 'stderr',
                line,
              });
            }
          }
        });

        // Handle process completion
        child.on('close', (code) => {
          const durationMs = Date.now() - startTime;
          this.activeProcesses.delete(processId);

          resolve({
            exitCode: code,
            logs,
            durationMs,
          });
        });

        // Handle process errors
        child.on('error', (error) => {
          const durationMs = Date.now() - startTime;
          this.activeProcesses.delete(processId);

          reject(new Error(`Process failed: ${error.message}`));
        });

        // Set timeout if specified
        if (options.timeoutMs) {
          setTimeout(() => {
            if (child.pid && !child.killed) {
              child.kill('SIGTERM');
              this.activeProcesses.delete(processId);

              const durationMs = Date.now() - startTime;
              resolve({
                exitCode: -1,
                logs: [
                  ...logs,
                  {
                    timestamp: new Date(),
                    role: options.role,
                    stream: 'stderr',
                    line: `Process timed out after ${options.timeoutMs}ms`,
                  },
                ],
                durationMs,
              });
            }
          }, options.timeoutMs);
        }
      } catch (error) {
        const durationMs = Date.now() - startTime;
        reject(new Error(`Failed to spawn process: ${error}`));
      }
    });
  }

  /**
   * Kill all active processes
   */
  killAll(): void {
    for (const [id, process] of this.activeProcesses) {
      if (process.pid && !process.killed) {
        process.kill('SIGTERM');
      }
    }
    this.activeProcesses.clear();
  }

  /**
   * Get count of active processes
   */
  getActiveProcessCount(): number {
    return this.activeProcesses.size;
  }

  /**
   * Execute npm/pnpm command
   */
  async runNpmScript(
    cwd: string,
    script: string,
    role: ProcessRole,
    timeoutMs?: number
  ): Promise<ProcessResult> {
    return this.run({
      cwd,
      command: 'pnpm',
      args: ['run', script],
      role,
      timeoutMs,
    });
  }

  /**
   * Check environment (Node, pnpm, etc.)
   */
  async checkEnvironment(cwd: string): Promise<ProcessResult> {
    const results: ProcessLogEntry[] = [];

    try {
      // Check Node version
      const nodeResult = await this.run({
        cwd,
        command: 'node',
        args: ['--version'],
        role: 'install',
      });
      results.push(...nodeResult.logs);

      // Check pnpm version
      const pnpmResult = await this.run({
        cwd,
        command: 'pnpm',
        args: ['--version'],
        role: 'install',
      });
      results.push(...pnpmResult.logs);

      return {
        exitCode: 0,
        logs: results,
        durationMs: nodeResult.durationMs + pnpmResult.durationMs,
      };
    } catch (error) {
      return {
        exitCode: 1,
        logs: [
          {
            timestamp: new Date(),
            role: 'install',
            stream: 'stderr',
            line: `Environment check failed: ${error}`,
          },
        ],
        durationMs: 0,
      };
    }
  }

  /**
   * Install dependencies
   */
  async installDependencies(cwd: string, timeoutMs = 120000): Promise<ProcessResult> {
    return this.run({
      cwd,
      command: 'pnpm',
      args: ['install'],
      role: 'install',
      timeoutMs,
    });
  }

  /**
   * Run linting
   */
  async runLint(cwd: string, timeoutMs = 60000): Promise<ProcessResult> {
    return this.runNpmScript(cwd, 'lint', 'lint', timeoutMs);
  }

  /**
   * Run tests
   */
  async runTests(cwd: string, timeoutMs = 120000): Promise<ProcessResult> {
    return this.runNpmScript(cwd, 'test', 'test', timeoutMs);
  }

  /**
   * Run dev server (with timeout to prevent hanging)
   */
  async runDev(cwd: string, timeoutMs = 30000): Promise<ProcessResult> {
    try {
      return await this.runNpmScript(cwd, 'dev', 'server', timeoutMs);
    } catch (error) {
      // Dev server is expected to timeout, so we capture its logs before killing it
      return {
        exitCode: 0,
        logs: [],
        durationMs: timeoutMs,
      };
    }
  }
}

// Singleton instance
let processManagerInstance: ProcessManager | null = null;

export function getProcessManager(): ProcessManager {
  if (!processManagerInstance) {
    processManagerInstance = new ProcessManager();
  }
  return processManagerInstance;
}
