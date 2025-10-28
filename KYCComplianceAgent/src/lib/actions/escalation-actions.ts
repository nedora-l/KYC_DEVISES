"use server";

import { v4 as uuidv4 } from 'uuid';
import type { EscalationItem, AdminDecision, AdminDecisionType, CustomerApplication, EscalationReason } from '@/lib/complyai-types';
import { updateApplicationStatusAction, getApplicationById } from '@/lib/actions/complyai-actions';

// In-memory stores (reset on server restart)
let escalationsStore: EscalationItem[] = [];
let adminDecisionsStore: AdminDecision[] = [];

export async function enqueueEscalation(application: CustomerApplication, payload: { reason: EscalationReason; details?: string; priority: 'High' | 'Medium' | 'Low'; riskScore?: 'Low' | 'Medium' | 'High'; }): Promise<EscalationItem> {
  const item: EscalationItem = {
    applicationId: application.id,
    customerName: application.customerName,
    reason: payload.reason,
    details: payload.details,
    riskScore: payload.riskScore,
    priority: payload.priority,
    createdAt: new Date().toISOString(),
    status: 'Pending',
  };
  escalationsStore.unshift(item);
  return item;
}

export async function listEscalations(): Promise<EscalationItem[]> {
  return [...escalationsStore];
}

export async function resolveEscalation(applicationId: string, decision: { type: AdminDecisionType; comment?: string; actor?: string; }): Promise<{ updatedApplication?: CustomerApplication; escalation?: EscalationItem; adminDecision: AdminDecision; }> {
  const actor = decision.actor ?? 'Admin';
  const escIndex = escalationsStore.findIndex(e => e.applicationId === applicationId);
  const escalation = escIndex > -1 ? escalationsStore[escIndex] : undefined;

  const adminDecision: AdminDecision = {
    applicationId,
    decision: decision.type,
    comment: decision.comment,
    actor,
    decidedAt: new Date().toISOString(),
  };
  adminDecisionsStore.push(adminDecision);

  if (escalation) {
    escalation.status = 'Resolved';
    escalationsStore[escIndex] = escalation;
  }

  let updatedApplication: CustomerApplication | undefined;
  if (decision.type === 'Approve' || decision.type === 'Reject') {
    const newStatus = decision.type === 'Approve' ? 'Approved' : 'Rejected';
    updatedApplication = await updateApplicationStatusAction(applicationId, newStatus, actor);
  } else if (decision.type === 'RequestMoreInfo') {
    // Keep app in review; optionally we could add a separate status or audit entry only
    updatedApplication = await getApplicationById(applicationId);
  } else if (decision.type === 'Escalate') {
    // Already escalated; no-op except storing decision
    updatedApplication = await getApplicationById(applicationId);
  }

  return { updatedApplication, escalation, adminDecision };
}

export async function getAdminDecisions(): Promise<AdminDecision[]> {
  return [...adminDecisionsStore];
}