import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { buildInstantStorefront, extractBasicPageInfo } from '@/lib/scraper';
import { upsertStore } from '@/lib/store';


const GenerateSchema = z.object({
  name: z.string().optional(),
  category: z.string().default('Comércio Local'),
  city: z.string().default('Brasil'),
  whatsapp: z.string().default('5511999999999'),
  sourceUrl: z.string().optional(),
  extraNotes: z.string().optional(),
  rngSeed: z.number().optional(),
  theme: z.enum(['minimal-luxe', 'urbano-bold', 'organico-fresh', 'tech-moderno']).optional(),
  accentColor: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = GenerateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Dados inválidos para gerar vitrine' }, { status: 400 });
    }

    let resolvedName = parsed.data.name?.trim() || '';
    let resolvedNotes = parsed.data.extraNotes?.trim() || '';

    if (parsed.data.sourceUrl?.trim()) {
      const info = await extractBasicPageInfo(parsed.data.sourceUrl.trim());
      if (!resolvedName && info.title) resolvedName = info.title;
      if (!resolvedNotes && info.description) resolvedNotes = info.description;
    }

    if (!resolvedName) {
      resolvedName = 'Nova Loja Parceira';
    }

    const store = buildInstantStorefront({
      name: resolvedName,
      category: parsed.data.category,
      city: parsed.data.city,
      whatsapp: parsed.data.whatsapp,
      sourceUrl: parsed.data.sourceUrl || null,
      extraNotes: resolvedNotes,
      rngSeed: parsed.data.rngSeed,
      theme: parsed.data.theme,
      accentColor: parsed.data.accentColor,
    });

    const stores = await upsertStore(store);
    return NextResponse.json({ store, stores });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Erro ao gerar vitrine' },
      { status: 500 }
    );
  }
}
