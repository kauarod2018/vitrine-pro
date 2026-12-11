import * as cheerio from 'cheerio';
import { generateRngStoreStyle } from './rng-style';
import type { LocalProspect, StoreLead, StoreTheme } from './types';
import { slugify } from './store';

/**
 * Searches real local businesses in Brazil using OpenStreetMap Nominatim (100% free, zero API keys).
 * Highlights businesses without a website — the highest-converting leads for "Cara de Loja".
 */
export async function searchLocalProspects(
  nicho: string,
  cidade: string
): Promise<LocalProspect[]> {
  const query = encodeURIComponent(`${nicho} em ${cidade}, Brasil`);
  const url = `https://nominatim.openstreetmap.org/search?q=${query}&format=jsonv2&addressdetails=1&extratags=1&limit=15`;

  const res = await fetch(url, {
    headers: {
      'User-Agent': 'VitrinePro-LeadFinder/1.0 (https://vitrine-pro.vercel.app)',
      'Accept-Language': 'pt-BR,pt;q=0.9',
    },
    signal: AbortSignal.timeout(9000),
  });

  if (!res.ok) {
    throw new Error(`Erro na busca pública (${res.status})`);
  }

  const items = (await res.json()) as Array<{
    place_id: number;
    name?: string;
    display_name: string;
    type?: string;
    extratags?: {
      phone?: string;
      'contact:phone'?: string;
      'contact:whatsapp'?: string;
      website?: string;
      'contact:website'?: string;
    };
  }>;

  return items
    .filter((item) => Boolean(item.name || item.display_name))
    .map((item) => {
      const name = item.name || item.display_name.split(',')[0].trim();
      const website = item.extratags?.website || item.extratags?.['contact:website'] || '';
      const phone =
        item.extratags?.['contact:whatsapp'] ||
        item.extratags?.phone ||
        item.extratags?.['contact:phone'] ||
        '';

      return {
        id: `osm-${item.place_id}`,
        name,
        category: nicho,
        city: cidade,
        address: item.display_name.split(',').slice(0, 3).join(', '),
        phone: phone || undefined,
        website: website || undefined,
        hasWebsite: Boolean(website),
      };
    });
}

export async function extractBasicPageInfo(targetUrl: string): Promise<{
  title: string;
  description: string;
}> {
  const normalized = targetUrl.startsWith('http') ? targetUrl : `https://${targetUrl}`;
  try {
    const res = await fetch(normalized, {
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; VitrinePro/1.0)' },
      signal: AbortSignal.timeout(7000),
    });
    if (!res.ok) return { title: '', description: '' };
    const html = await res.text();
    const $ = cheerio.load(html);
    const title =
      $('meta[property="og:title"]').attr('content') ||
      $('title').text().trim() ||
      '';
    const description =
      $('meta[property="og:description"]').attr('content') ||
      $('meta[name="description"]').attr('content') ||
      '';
    return { title: title.slice(0, 90), description: description.slice(0, 220) };
  } catch {
    return { title: '', description: '' };
  }
}

function pickThemeForCategory(category: string): { theme: StoreTheme; accentColor: string } {
  const lower = category.toLowerCase();
  if (/(salão|estética|beleza|joia|moda|roupa|boutique)/i.test(lower)) {
    return { theme: 'minimal-luxe', accentColor: '#d97706' };
  }
  if (/(burger|lanche|pizza|barbearia|academia|auto|oficina)/i.test(lower)) {
    return { theme: 'urbano-bold', accentColor: '#ea580c' };
  }
  if (/(pet|clinica|saúde|odonto|horta|natural|café)/i.test(lower)) {
    return { theme: 'organico-fresh', accentColor: '#10b981' };
  }
  return { theme: 'tech-moderno', accentColor: '#0ea5e9' };
}

export function buildInstantStorefront(input: {
  name: string;
  category: string;
  city: string;
  whatsapp: string;
  sourceUrl?: string | null;
  extraNotes?: string;
  rngSeed?: number;
  theme?: StoreTheme;
  accentColor?: string;
}): StoreLead {
  const now = new Date().toISOString();
  const slug = `${slugify(input.name)}-${Date.now().toString(36).slice(-4)}`;
  const catStyle = pickThemeForCategory(input.category);
  const rngStyle = generateRngStoreStyle(`${slug}:${input.category}`, input.rngSeed);
  const theme = input.theme ?? (input.rngSeed ? rngStyle.theme : catStyle.theme);
  const accentColor = input.accentColor ?? rngStyle.accentColor;
  const cleanPhone = input.whatsapp.replace(/\D/g, '') || '5511999999999';

  return {
    id: `store-${slug}`,
    slug,
    name: input.name.trim(),
    category: input.category.trim() || 'Comércio Local',
    city: input.city.trim() || 'Brasil',
    whatsapp: cleanPhone,
    sourceUrl: input.sourceUrl ?? null,
    status: 'prospectado',
    theme,
    rngSeed: rngStyle.rngSeed,
    heroPattern: rngStyle.heroPattern,
    accentColor,
    secondaryColor: rngStyle.secondaryColor,
    headline: `${input.name.trim()} — Qualidade e atendimento rápido em ${input.city.trim() || 'sua região'}`,
    subheadline:
      input.extraNotes?.trim() ||
      `Conheça nossos principais serviços e produtos de ${input.category}. Faça seu pedido ou agendamento direto pelo WhatsApp com desconto no Pix.`,
    openingHours: 'Seg a Sáb · 09h às 19h',
    address: input.city.trim() || 'Atendimento Local & Online',
    pixDiscountPercent: rngStyle.pixDiscountPercent,
    products: [
      {
        id: 'item-1',
        name: `Pacote Principal · ${input.category}`,
        priceBrl: 149.9,
        description: 'Nosso serviço/produto mais procurado com garantia de qualidade e atendimento ágil.',
        badge: 'Mais Vendido',
      },
      {
        id: 'item-2',
        name: `Opção Essencial · ${input.name}`,
        priceBrl: 79.9,
        description: 'Ideal para quem busca praticidade e ótimo custo-benefício.',
      },
      {
        id: 'item-3',
        name: 'Atendimento Personalizado / Sob Medida',
        priceBrl: 249.0,
        description: 'Consultoria e entrega dedicada de acordo com a sua necessidade.',
      },
    ],
    testimonials: [
      {
        author: 'Mariana S.',
        text: `Atendimento excelente na ${input.name}, super recomendo!`,
      },
      {
        author: 'Carlos E.',
        text: 'Muito prático falar direto pelo WhatsApp e pagar no Pix.',
      },
    ],
    whatsappPitch: `Olá, tudo bem? Vi a ${input.name} (${input.city}) e montei uma prévia gratuita de como ficaria a vitrine profissional de vocês com catálogo, Pix e botão direto de WhatsApp. Dá uma olhada sem compromisso:`,
    setupPriceBrl: 397,
    monthlyPriceBrl: 69,
    createdAt: now,
    updatedAt: now,
  };
}
