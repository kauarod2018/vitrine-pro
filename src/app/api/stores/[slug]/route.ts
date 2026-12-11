import { NextRequest, NextResponse } from 'next/server';
import { deleteStore, getStoreBySlug, upsertStore } from '@/lib/store';
import type { LeadStatus, StoreLead } from '@/lib/types';


export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const store = await getStoreBySlug(slug);
  if (!store) {
    return NextResponse.json({ error: 'Vitrine não encontrada' }, { status: 404 });
  }
  return NextResponse.json({ store });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const existing = await getStoreBySlug(slug);
  if (!existing) {
    return NextResponse.json({ error: 'Vitrine não encontrada' }, { status: 404 });
  }
  const patch = (await req.json()) as Partial<StoreLead> & { status?: LeadStatus };
  const updated: StoreLead = {
    ...existing,
    ...patch,
    updatedAt: new Date().toISOString(),
  };
  const stores = await upsertStore(updated);
  return NextResponse.json({ store: updated, stores });
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const stores = await deleteStore(slug);
  return NextResponse.json({ deleted: slug, stores });
}
