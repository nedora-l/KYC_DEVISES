import { NextResponse } from 'next/server';
import { listEscalations, resolveEscalation } from '@/lib/actions/escalation-actions';

export async function GET() {
  try {
    const items = await listEscalations();
    return NextResponse.json({ items });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || 'Failed to list escalations' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { applicationId, type, comment, actor } = body || {};
    if (!applicationId || !type) {
      return NextResponse.json({ error: 'applicationId and type are required' }, { status: 400 });
    }
    const result = await resolveEscalation(applicationId, { type, comment, actor });
    return NextResponse.json({ result });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || 'Failed to resolve escalation' }, { status: 500 });
  }
}