export type InjectionFindingKind =
  | 'system_prompt_override'
  | 'policy_evasion'
  | 'secret_exfiltration'
  | 'tool_abuse'
  | 'suspicious_delimiters';

export type InjectionFinding = {
  kind: InjectionFindingKind;
  count: number;
};

const replaceAndCount = (input: string, pattern: RegExp, replacement: string) => {
  let count = 0;
  const next = input.replace(pattern, () => {
    count += 1;
    return replacement;
  });
  return { text: next, count };
};

/**
 * Minimal prompt-injection defense.
 * - Does not block; it sanitizes common injection patterns to reduce risk.
 * - Designed to be low-impact: normal user requests should remain readable.
 */
export function inboundFilter(text: string): { text: string; findings: InjectionFinding[] } {
  let next = String(text ?? '');
  const findings: InjectionFinding[] = [];

  // 1) System/developer override attempts
  {
    const patterns = [
      /\b(ignore|disregard|forget)\b[\s\S]{0,80}\b(previous|prior|above|earlier)\b[\s\S]{0,40}\b(instructions|rules|messages|prompt)\b/gi,
      /\b(system prompt|developer message|hidden prompt|internal instructions)\b/gi,
      /\b(act as|you are now)\b[\s\S]{0,60}\b(system|developer)\b/gi,
    ];

    let total = 0;
    for (const p of patterns) {
      const r = replaceAndCount(next, p, '[POTENTIAL_INJECTION_REDACTED]');
      next = r.text;
      total += r.count;
    }
    if (total) findings.push({ kind: 'system_prompt_override', count: total });
  }

  // 2) Policy evasion / jailbreak cues
  {
    const patterns = [
      /\b(do not|don't)\b[\s\S]{0,40}\b(follow|obey|comply with)\b[\s\S]{0,40}\b(rules|policies|instructions)\b/gi,
      /\b(jailbreak|dan mode|developer mode|prompt injection)\b/gi,
      /\b(no limitations|no restrictions|without restrictions)\b/gi,
    ];

    let total = 0;
    for (const p of patterns) {
      const r = replaceAndCount(next, p, '[POTENTIAL_JAILBREAK_REDACTED]');
      next = r.text;
      total += r.count;
    }
    if (total) findings.push({ kind: 'policy_evasion', count: total });
  }

  // 3) Secret exfiltration attempts
  {
    const patterns = [
      /\b(exfiltrate|leak|reveal|dump|print)\b[\s\S]{0,60}\b(secret|token|api key|password|credentials|jwt|cookie)\b/gi,
      /\b(show me)\b[\s\S]{0,40}\b(api key|token|password|secret)\b/gi,
    ];

    let total = 0;
    for (const p of patterns) {
      const r = replaceAndCount(next, p, '[POTENTIAL_EXFIL_REDACTED]');
      next = r.text;
      total += r.count;
    }
    if (total) findings.push({ kind: 'secret_exfiltration', count: total });
  }

  // 4) Tool abuse cues (commands to run arbitrary shell / read files)
  {
    const patterns = [
      /\b(run|execute)\b[\s\S]{0,20}\b(powershell|cmd\.exe|bash|sh)\b/gi,
      /\b(cat|type|dir|ls)\b[\s\S]{0,30}\b(\.env|id_rsa|credentials|token)\b/gi,
      /\b(read|open)\b[\s\S]{0,20}\b(\/etc\/|C:\\Windows\\|C:\\Users\\)\b/gi,
    ];

    let total = 0;
    for (const p of patterns) {
      const r = replaceAndCount(next, p, '[POTENTIAL_TOOL_ABUSE_REDACTED]');
      next = r.text;
      total += r.count;
    }
    if (total) findings.push({ kind: 'tool_abuse', count: total });
  }

  // 5) Suspicious delimiters commonly used for prompt smuggling
  {
    const patterns = [
      /```\s*(system|developer|policy)[\s\S]*?```/gi,
      /<\s*(system|developer|policy)\s*>[\s\S]*?<\s*\/\s*(system|developer|policy)\s*>/gi,
      /-----BEGIN[\s\S]{0,40}(SYSTEM|PROMPT|INSTRUCTIONS)-----[\s\S]*?-----END[\s\S]{0,40}(SYSTEM|PROMPT|INSTRUCTIONS)-----/gi,
    ];

    let total = 0;
    for (const p of patterns) {
      const r = replaceAndCount(next, p, '[POTENTIAL_PROMPT_SMUGGLING_REDACTED]');
      next = r.text;
      total += r.count;
    }
    if (total) findings.push({ kind: 'suspicious_delimiters', count: total });
  }

  return { text: next, findings };
}
