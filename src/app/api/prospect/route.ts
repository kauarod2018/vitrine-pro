import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { searchLocalProspects } from '@/lib/scraper';


const ProspectSchema = z.object({
  nicho: z.string().min(2),
  cidade: z.string().min(2),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = ProspectSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Informe nicho e cidade.' }, { status: 400 });
    }

    const prospects = await searchLocalProspects(parsed.data.nicho, parsed.data.cidade);
    return NextResponse.json({ prospects });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Erro ao buscar negócios locais' },
      { status: 500 }
    );
  }
}
