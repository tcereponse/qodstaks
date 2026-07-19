import type { ActionKind, ActionContext } from '../actions/action-policy';
import { actionAuditLog, hashRequesterKey } from './action-audit';

export function recordActionDecision(args: {
  ctx: ActionContext;
  kind: ActionKind;
  allowed: boolean;
  reason?: string;
  payload?: Record<string, unknown>;
}): void {
  const { ctx, kind, allowed, reason, payload } = args;
  actionAuditLog.add({
    channel: ctx.channel,
    kind,
    allowed,
    reason,
    role: ctx.role,
    requesterKeyHash: hashRequesterKey(ctx.requesterKey),
    payload,
  });
}

export function recordSkillExecution(args: {
  ctx: ActionContext;
  skillName: string;
  allowed: boolean;
  reason?: string;
}): void {
  const { ctx, skillName, allowed, reason } = args;
  actionAuditLog.add({
    channel: ctx.channel,
    kind: 'skill_execute',
    allowed,
    reason,
    role: ctx.role,
    requesterKeyHash: hashRequesterKey(ctx.requesterKey),
    payload: { skillName },
  });
}

export function recordSocketCommand(args: {
  ctx: ActionContext;
  command: string;
  allowed: boolean;
  reason?: string;
  payload?: Record<string, unknown>;
}): void {
  const { ctx, command, allowed, reason, payload } = args;
  actionAuditLog.add({
    channel: ctx.channel,
    kind: 'socket_command',
    allowed,
    reason,
    role: ctx.role,
    requesterKeyHash: hashRequesterKey(ctx.requesterKey),
    payload: { command, ...(payload ?? {}) },
  });
}
