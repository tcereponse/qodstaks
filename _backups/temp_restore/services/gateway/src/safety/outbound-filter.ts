export type LeakFindingKind =
  | 'openai_api_key'
  | 'anthropic_api_key'
  | 'google_api_key'
  | 'nearai_session_token'
  | 'jwt_like_token'
  | 'private_key_block';

export type LeakFinding = {
  kind: LeakFindingKind;
  count: number;
};

const summarizeToken = (value: string, head: number = 6, tail: number = 4) => {
  const trimmed = String(value || '');
  if (trimmed.length <= head + tail + 3) return '***REDACTED***';
  return `${trimmed.slice(0, head)}***REDACTED***${trimmed.slice(-tail)}`;
};

const replaceAndCount = (input: string, pattern: RegExp, replacer: (match: string) => string) => {
  let count = 0;
  const next = input.replace(pattern, (match) => {
    count += 1;
    return replacer(match);
  });
  return { text: next, count };
};

export function outboundFilter(text: string): { text: string; findings: LeakFinding[] } {
  let next = String(text ?? '');
  const findings: LeakFinding[] = [];

  // OpenAI-style keys
  {
    const r = replaceAndCount(next, /\bsk-[A-Za-z0-9]{20,}\b/g, (m) => summarizeToken(m));
    next = r.text;
    if (r.count) findings.push({ kind: 'openai_api_key', count: r.count });
  }

  // Anthropic keys (common prefix)
  {
    const r = replaceAndCount(next, /\bsk-ant-[A-Za-z0-9_-]{10,}\b/g, (m) => summarizeToken(m));
    next = r.text;
    if (r.count) findings.push({ kind: 'anthropic_api_key', count: r.count });
  }

  // Google API keys (AIza...)
  {
    const r = replaceAndCount(next, /\bAIza[0-9A-Za-z_-]{30,}\b/g, (m) => summarizeToken(m));
    next = r.text;
    if (r.count) findings.push({ kind: 'google_api_key', count: r.count });
  }

  // NEAR AI session tokens (seen as sess_...)
  {
    const r = replaceAndCount(next, /\bsess_[A-Za-z0-9]{10,}\b/g, (m) => summarizeToken(m));
    next = r.text;
    if (r.count) findings.push({ kind: 'nearai_session_token', count: r.count });
  }

  // JWT-like tokens (broad; may false-positive, so we only redact when it looks substantial)
  {
    const jwtLike = /\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\b/g;
    const r = replaceAndCount(next, jwtLike, (m) => summarizeToken(m, 8, 6));
    next = r.text;
    if (r.count) findings.push({ kind: 'jwt_like_token', count: r.count });
  }

  // Private keys
  {
    const keyBlock = /-----BEGIN[\s\S]{0,40}PRIVATE KEY-----[\s\S]*?-----END[\s\S]{0,40}PRIVATE KEY-----/g;
    const r = replaceAndCount(next, keyBlock, () => '***REDACTED_PRIVATE_KEY***');
    next = r.text;
    if (r.count) findings.push({ kind: 'private_key_block', count: r.count });
  }

  return { text: next, findings };
}
