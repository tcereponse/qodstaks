/**
 * LogAnalyzer - Analyzes logs and extracts structured issues
 * Detects TypeScript, ESLint, Metro, Webpack, Node deprecation, and runtime errors
 */

import {
  AnalyzedIssue,
  ProcessLogEntry,
  IssueSeverity,
  IssueKind,
} from '@/lib/sop-types';

export class LogAnalyzer {
  private patterns: ErrorPattern[];

  constructor() {
    this.patterns = this.buildPatterns();
  }

  /**
   * Analyze log entries and extract issues
   */
  analyzeLogs(logs: ProcessLogEntry[]): AnalyzedIssue[] {
    const issues: AnalyzedIssue[] = [];
    const seen = new Set<string>();

    for (const log of logs) {
      // Only analyze stderr and error logs
      if (log.stream === 'stderr' || log.line.toLowerCase().includes('error')) {
        const detectedIssues = this.detectIssues(log);
        for (const issue of detectedIssues) {
          const key = `${issue.kind}:${issue.message}`;
          if (!seen.has(key)) {
            seen.add(key);
            issues.push(issue);
          }
        }
      }
    }

    return issues;
  }

  /**
   * Detect issues in a single log entry
   */
  private detectIssues(log: ProcessLogEntry): AnalyzedIssue[] {
    const issues: AnalyzedIssue[] = [];

    for (const pattern of this.patterns) {
      const match = log.line.match(pattern.regex);
      if (match) {
        issues.push({
          id: this.generateIssueId(log, pattern.kind),
          severity: pattern.severity,
          kind: pattern.kind,
          message: match[1] || log.line,
          suggestion: pattern.suggestion,
          rawSnippet: log.line,
          sourceProcess: log.role,
          createdAt: new Date(),
        });
      }
    }

    return issues;
  }

  /**
   * Build error patterns for different tools
   */
  private buildPatterns(): ErrorPattern[] {
    return [
      // TypeScript errors
      {
        kind: 'typescript',
        severity: 'error',
        regex: /(?:error TS(\d+):\s*)?(.+)/i,
        suggestion: 'Check TypeScript types and imports',
      },
      {
        kind: 'typescript',
        severity: 'error',
        regex: /Cannot find module ['"](.+?)['"]/,
        suggestion: 'Install missing dependency or check import path',
      },
      {
        kind: 'typescript',
        severity: 'error',
        regex: /Module ['"](.+?)['"] has no exported member/,
        suggestion: 'Check import statement and module exports',
      },

      // ESLint errors
      {
        kind: 'eslint',
        severity: 'error',
        regex: /✖\s+(\d+:\d+)\s+(.+)/,
        suggestion: 'Fix ESLint issues or disable specific rules',
      },
      {
        kind: 'eslint',
        severity: 'warning',
        regex: /⚠\s+(\d+:\d+)\s+(.+)/,
        suggestion: 'Consider fixing ESLint warnings',
      },

      // Metro bundler errors (Expo/React Native)
      {
        kind: 'metro',
        severity: 'error',
        regex: /Unable to resolve module ['"](.+?)['"]/,
        suggestion: 'Check Metro bundler configuration and module resolution',
      },
      {
        kind: 'metro',
        severity: 'error',
        regex: /Metro Bundler has encountered an error:\s*(.+)/i,
        suggestion: 'Check Metro configuration and restart bundler',
      },
      {
        kind: 'metro',
        severity: 'error',
        regex: /Failed to build bundle:\s*(.+)/i,
        suggestion: 'Check bundle configuration and dependencies',
      },

      // Webpack errors
      {
        kind: 'webpack',
        severity: 'error',
        regex: /Module not found: Can't resolve ['"](.+?)['"]/,
        suggestion: 'Install missing module or check import path',
      },
      {
        kind: 'webpack',
        severity: 'error',
        regex: /Failed to compile[\s\S]*?(.+Error: .+)/,
        suggestion: 'Check Webpack configuration and build errors',
      },
      {
        kind: 'webpack',
        severity: 'error',
        regex: /chunk\s+\w+\s+\[.+\]\s+(.+)/,
        suggestion: 'Check Webpack chunk configuration',
      },

      // Node deprecation warnings
      {
        kind: 'node-deprecation',
        severity: 'warning',
        regex: /DeprecationWarning:\s*(.+)/,
        suggestion: 'Update code to use non-deprecated APIs',
      },
      {
        kind: 'node-deprecation',
        severity: 'warning',
        regex: /util\._extend\(\)/,
        suggestion: 'Use Object.assign() instead of util._extend()',
      },

      // Dependency errors
      {
        kind: 'dependency',
        severity: 'error',
        regex: /ERR_MODULE_NOT_FOUND:\s*(.+)/,
        suggestion: 'Install missing dependency',
      },
      {
        kind: 'dependency',
        severity: 'error',
        regex: /Cannot find package ['"](.+?)['"]/,
        suggestion: 'Install missing package with npm/pnpm install',
      },
      {
        kind: 'dependency',
        severity: 'error',
        regex: /peer dep missing:\s*(.+)/,
        suggestion: 'Install missing peer dependency',
      },

      // Runtime errors
      {
        kind: 'runtime',
        severity: 'error',
        regex: /ReferenceError:\s*(.+)/,
        suggestion: 'Check for undefined variables and scope issues',
      },
      {
        kind: 'runtime',
        severity: 'error',
        regex: /TypeError:\s*(.+)/,
        suggestion: 'Check type mismatches and null/undefined values',
      },
      {
        kind: 'runtime',
        severity: 'error',
        regex: /SyntaxError:\s*(.+)/,
        suggestion: 'Check syntax errors in code',
      },
      {
        kind: 'runtime',
        severity: 'error',
        regex: /Error:\s*(.+is not defined)/,
        suggestion: 'Define the variable or check import',
      },
      {
        kind: 'runtime',
        severity: 'error',
        regex: /Cannot read propert(?:y|ies)\s+['"](.+?)['"] of (?:undefined|null)/,
        suggestion: 'Check if object is initialized before accessing property',
      },
    ];
  }

  /**
   * Generate unique issue ID
   */
  private generateIssueId(log: ProcessLogEntry, kind: IssueKind): string {
    const hash = this.hashCode(`${kind}:${log.line}`);
    return `issue_${hash}`;
  }

  /**
   * Simple hash function
   */
  private hashCode(str: string): string {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return Math.abs(hash).toString(16);
  }
}

// Pattern interface
interface ErrorPattern {
  kind: IssueKind;
  severity: IssueSeverity;
  regex: RegExp;
  suggestion: string;
}

// Singleton instance
let analyzerInstance: LogAnalyzer | null = null;

export function getLogAnalyzer(): LogAnalyzer {
  if (!analyzerInstance) {
    analyzerInstance = new LogAnalyzer();
  }
  return analyzerInstance;
}
