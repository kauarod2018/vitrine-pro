import { NextRequest, NextResponse } from 'next/server';
import { getAllStores, upsertStore } from '@/lib/store';
import type { StoreLead } from '@/lib/types';


export async function GET() {
  const stores = await getAllStores();
  return NextResponse.json({
    stores,
    storageMode: process.env.BLOB_READ_WRITE_TOKEN ? 'vercel-blob-private' : 'local-filesystem',
  });
}

export async function POST(req: NextRequest) {
  const body = (await req.json()) as StoreLead;
  if (!body?.slug || !body?.name) {
    return NextResponse.json({ error: 'Dados inválidos' }, { status: 400 });
  }
  const stores = await upsertStore({
    ...body,
    updatedAt: new Date().toISOString(),
  });
  return NextResponse.json({ stores, store: body });
}
