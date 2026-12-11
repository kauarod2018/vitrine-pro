import { get as blobGet, put as blobPut } from '@vercel/blob';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import type { StoreLead } from './types';

const BLOB_PATH = 'vitrine-pro/stores.json';
const LOCAL_PATH = path.join(process.cwd(), '.vitrine-data', 'stores.json');

let memoryStores: StoreLead[] | null = null;

export function slugify(text: string): string {
  return (
    text
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'loja'
  );
}

const SEED_STORES: StoreLead[] = [
  {
    id: 'store-bella-hair',
    slug: 'studio-bella-hair',
    name: 'Studio Bella Hair',
    category: 'Salão & Estética',
    city: 'São Paulo - SP',
    whatsapp: '5511999991111',
    status: 'abordado',
    theme: 'minimal-luxe',
    accentColor: '#d97706',
    headline: 'Realce sua beleza natural com atendimento exclusivo',
    subheadline: 'Especialistas em mechas, cronograma capilar e design de sobrancelhas. Agende seu horário em 1 clique pelo WhatsApp.',
    openingHours: 'Ter a Sáb · 09h às 20h',
    address: 'Rua Augusta, 1420 · Jardins, São Paulo',
    pixDiscountPercent: 5,
    products: [
      {
        id: 'p1',
        name: 'Mechas + Tratamento Reconstrutor',
        priceBrl: 380,
        description: 'Técnica personalizada sem danificar os fios, com finalização inclusa.',
        badge: 'Mais Pedido',
      },
      {
        id: 'p2',
        name: 'Escova Modelada + Hidratação',
        priceBrl: 110,
        description: 'Brilho intenso e alinhamento duradouro para eventos ou dia a dia.',
      },
      {
        id: 'p3',
        name: 'Design de Sobrancelhas + Henna',
        priceBrl: 65,
        description: 'Mapeamento facial completo para harmonizar o olhar.',
      },
    ],
    testimonials: [
      { author: 'Camila R.', text: 'Atendimento impecável, meu loiro nunca ficou tão saudável!' },
      { author: 'Fernanda M.', text: 'Agendei pelo WhatsApp e fui atendida na hora marcada.' },
    ],
    whatsappPitch:
      'Olá, equipe do Studio Bella Hair! Vi vocês no Google e montei uma prévia gratuita de como ficaria a vitrine profissional da loja com catálogo e agendamento direto no WhatsApp. Dá uma olhada sem compromisso:',
    setupPriceBrl: 397,
    monthlyPriceBrl: 69,
    createdAt: '2026-12-11T12:00:00.000Z',
    updatedAt: '2026-12-11T12:00:00.000Z',
  },
  {
    id: 'store-burger-bairro',
    slug: 'brasa-urbana-burger',
    name: 'Brasa Urbana Burger',
    category: 'Hamburgueria Artesanal',
    city: 'Curitiba - PR',
    whatsapp: '5541999992222',
    status: 'fechado',
    theme: 'urbano-bold',
    accentColor: '#ea580c',
    headline: 'Smash na brasa de verdade, entregue quente na sua porta',
    subheadline: 'Blend 100% angus moído diariamente, pão brioche selado na manteiga e maionese da casa.',
    openingHours: 'Ter a Dom · 18h às 23h30',
    address: 'Av. Batel, 890 · Curitiba',
    pixDiscountPercent: 5,
    products: [
      {
        id: 'b1',
        name: 'Combo Brasa Duplo + Fritas',
        priceBrl: 44.9,
        description: '2x smash 90g, cheddar inglês, bacon crocante e batata rústica.',
        badge: 'Campeão de Vendas',
      },
      {
        id: 'b2',
        name: 'Classic Cheese Salad',
        priceBrl: 29.9,
        description: 'Burger 150g na brasa, queijo prato, alface americana e tomate.',
      },
      {
        id: 'b3',
        name: 'Milkshake Ovomaltine 400ml',
        priceBrl: 22.0,
        description: 'Cremoso, batido na hora com sorvete artesanal.',
      },
    ],
    testimonials: [
      { author: 'Lucas T.', text: 'Chegou super rápido e quentinho, melhor smash da região.' },
      { author: 'Rafael S.', text: 'Pedir direto pelo WhatsApp sem taxa de app ficou muito mais barato.' },
    ],
    whatsappPitch:
      'Fala, pessoal da Brasa Urbana! Montei um cardápio digital com cara de loja própria para vocês receberem pedidos direto no WhatsApp/Pix sem pagar taxa de aplicativo.',
    setupPriceBrl: 497,
    monthlyPriceBrl: 79,
    createdAt: '2026-12-11T12:00:00.000Z',
    updatedAt: '2026-12-11T12:00:00.000Z',
  },
];

async function readBlob(): Promise<StoreLead[] | null> {
  if (!process.env.BLOB_READ_WRITE_TOKEN) return null;
  try {
    const res = await blobGet(BLOB_PATH, { access: 'private', useCache: false });
    if (!res || res.statusCode !== 200 || !res.stream) return null;
    const text = await new Response(res.stream).text();
    return JSON.parse(text) as StoreLead[];
  } catch {
    return null;
  }
}

async function writeBlob(stores: StoreLead[]): Promise<boolean> {
  if (!process.env.BLOB_READ_WRITE_TOKEN) return false;
  try {
    await blobPut(BLOB_PATH, JSON.stringify(stores), {
      access: 'private',
      contentType: 'application/json',
      addRandomSuffix: false,
      allowOverwrite: true,
    });
    return true;
  } catch {
    return false;
  }
}

async function readLocal(): Promise<StoreLead[] | null> {
  try {
    const raw = await fs.readFile(LOCAL_PATH, 'utf8');
    return JSON.parse(raw) as StoreLead[];
  } catch {
    return null;
  }
}

async function writeLocal(stores: StoreLead[]): Promise<void> {
  try {
    await fs.mkdir(path.dirname(LOCAL_PATH), { recursive: true });
    await fs.writeFile(LOCAL_PATH, JSON.stringify(stores, null, 2), 'utf8');
  } catch {
    // ignore on read-only serverless fs
  }
}

export async function getAllStores(): Promise<StoreLead[]> {
  if (memoryStores) return memoryStores;

  const fromBlob = await readBlob();
  if (fromBlob && fromBlob.length > 0) {
    memoryStores = fromBlob;
    return fromBlob;
  }

  const fromLocal = await readLocal();
  if (fromLocal && fromLocal.length > 0) {
    memoryStores = fromLocal;
    return fromLocal;
  }

  memoryStores = SEED_STORES;
  await saveAllStores(SEED_STORES);
  return SEED_STORES;
}

export async function saveAllStores(stores: StoreLead[]): Promise<StoreLead[]> {
  memoryStores = stores;
  const ok = await writeBlob(stores);
  if (!ok) {
    await writeLocal(stores);
  }
  return stores;
}

export async function getStoreBySlug(slug: string): Promise<StoreLead | null> {
  const all = await getAllStores();
  return all.find((s) => s.slug === slug || s.id === slug) ?? null;
}

export async function upsertStore(store: StoreLead): Promise<StoreLead[]> {
  const all = await getAllStores();
  const idx = all.findIndex((s) => s.slug === store.slug || s.id === store.id);
  const next = [...all];
  if (idx >= 0) {
    next[idx] = store;
  } else {
    next.unshift(store);
  }
  return saveAllStores(next);
}

export async function deleteStore(slugOrId: string): Promise<StoreLead[]> {
  const all = await getAllStores();
  return saveAllStores(all.filter((s) => s.slug !== slugOrId && s.id !== slugOrId));
}
