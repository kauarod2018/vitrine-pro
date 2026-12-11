'use client';

import confetti from 'canvas-confetti';
import {
  Check,
  Copy,
  Cpu,
  Dices,
  ExternalLink,
  Globe,
  Layers,
  MapPin,
  MessageCircle,
  Search,
  Sparkles,
  Store,
  Terminal,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { CommandMenu } from '@/components/CommandMenu';
import { CyberBackdrop } from '@/components/CyberBackdrop';
import { AnimatedMetric, HoloCard, ShimmerButton } from '@/components/FuturisticUI';
import { LeadGlobe } from '@/components/LeadGlobe';
import { generateRngStoreStyle } from '@/lib/rng-style';
import type { LeadStatus, LocalProspect, StoreLead } from '@/lib/types';

type DashboardTab = 'gerador' | 'buscador' | 'crm' | 'stack';

const PRESETS = [
  { label: 'Barbearia VIP', name: 'Barbearia Dom Pedro', cat: 'Barbearia', city: 'São Paulo - SP' },
  { label: 'Hamburgueria', name: 'Smash & Brasa', cat: 'Hamburgueria Artesanal', city: 'Curitiba - PR' },
  { label: 'Estética', name: 'Clínica Lumière', cat: 'Estética & Beleza', city: 'Belo Horizonte - MG' },
  { label: 'Pet Shop', name: 'Villa Pet Care', cat: 'Pet Shop & Banho', city: 'Campinas - SP' },
];

const OPEN_SOURCE_REPOS = [
  {
    name: 'mrdoob/three.js',
    role: 'Motor WebGL 3D (CyberBackdrop 60 FPS)',
    url: 'https://github.com/mrdoob/three.js',
    license: 'MIT',
  },
  {
    name: 'motiondivision/motion',
    role: 'Animações Spring, layoutId & Motion Graphics',
    url: 'https://github.com/motiondivision/motion',
    license: 'MIT',
  },
  {
    name: 'shuding/cobe',
    role: 'Globo WebGL 3D Interativo (Radar de Leads)',
    url: 'https://github.com/shuding/cobe',
    license: 'MIT',
  },
  {
    name: 'barvian/number-flow',
    role: 'Contadores Numéricos Cinéticos (MRR & Pix)',
    url: 'https://github.com/barvian/number-flow',
    license: 'MIT',
  },
  {
    name: 'pacocoursey/cmdk',
    role: 'Command Palette Rápida (Ctrl+K / ⌘K)',
    url: 'https://github.com/pacocoursey/cmdk',
    license: 'MIT',
  },
  {
    name: 'darkroomengineering/lenis',
    role: 'Scroll Cinético Suave nas Vitrines /loja/[slug]',
    url: 'https://github.com/darkroomengineering/lenis',
    license: 'MIT',
  },
  {
    name: 'emilkowalski/sonner',
    role: 'Notificações Toast Futuristas',
    url: 'https://github.com/emilkowalski/sonner',
    license: 'MIT',
  },
  {
    name: 'cheeriojs/cheerio + catdad/canvas-confetti',
    role: 'Extração HTML & Celebração de Conversões',
    url: 'https://github.com/cheeriojs/cheerio',
    license: 'MIT',
  },
];

export default function HomePage() {
  const [stores, setStores] = useState<StoreLead[]>([]);
  const [storageMode, setStorageMode] = useState('initializing');
  const [activeTab, setActiveTab] = useState<DashboardTab>('gerador');
  const [commandOpen, setCommandOpen] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Generator + RNG Studio state
  const [name, setName] = useState('Barbearia Dom Pedro');
  const [category, setCategory] = useState('Barbearia');
  const [city, setCity] = useState('São Paulo - SP');
  const [whatsapp, setWhatsapp] = useState('5511999990000');
  const [sourceUrl, setSourceUrl] = useState('');
  const [extraNotes, setExtraNotes] = useState('');
  const [rngSeed, setRngSeed] = useState<number>(84210945);
  const [generating, setGenerating] = useState(false);
  const [lastCreated, setLastCreated] = useState<StoreLead | null>(null);

  // Prospect Radar state
  const [searchNicho, setSearchNicho] = useState('barbearia');
  const [searchCidade, setSearchCidade] = useState('Curitiba');
  const [searching, setSearching] = useState(false);
  const [prospects, setProspects] = useState<LocalProspect[]>([]);

  const rngPreview = useMemo(
    () => generateRngStoreStyle(`${name}:${category}`, rngSeed),
    [name, category, rngSeed]
  );

  useEffect(() => {
    fetch('/api/stores', { cache: 'no-store' })
      .then((r) => r.json())
      .then((data) => {
        if (data.stores) setStores(data.stores);
        if (data.storageMode) setStorageMode(data.storageMode);
      })
      .catch(() => {});
  }, []);

  const stats = useMemo(() => {
    const abordados = stores.filter((s) => s.status === 'abordado').length;
    const fechados = stores.filter((s) => s.status === 'fechado').length;
    const mrr = stores
      .filter((s) => s.status === 'fechado')
      .reduce((acc, s) => acc + s.monthlyPriceBrl, 0);
    return { total: stores.length, abordados, fechados, mrr };
  }, [stores]);

  const rollSeed = () => {
    const next = Math.floor(10000000 + Math.random() * 89999999);
    setRngSeed(next);
    toast.success(`Seed RNG #${next} sorteada!`);
  };

  const copyText = async (id: string, text: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedId(id);
    toast.success('Copiado para a área de transferência!');
    setTimeout(() => setCopiedId(null), 1800);
  };

  const handleGenerate = async (override?: {
    name?: string;
    category?: string;
    city?: string;
    whatsapp?: string;
    sourceUrl?: string;
  }) => {
    setGenerating(true);
    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: override?.name ?? name,
          category: override?.category ?? category,
          city: override?.city ?? city,
          whatsapp: override?.whatsapp ?? whatsapp,
          sourceUrl: override?.sourceUrl ?? sourceUrl,
          extraNotes,
          rngSeed,
          theme: rngPreview.theme,
          accentColor: rngPreview.accentColor,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Erro ao gerar');
      if (data.stores) setStores(data.stores);
      if (data.store) {
        setLastCreated(data.store);
        setActiveTab('gerador');
        toast.success(`Vitrine "${data.store.name}" publicada!`);
        confetti({ particleCount: 65, spread: 70, origin: { y: 0.7 } });
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Falha ao gerar vitrine');
    } finally {
      setGenerating(false);
    }
  };

  const handleSearchProspects = async () => {
    setSearching(true);
    try {
      const res = await fetch('/api/prospect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nicho: searchNicho, cidade: searchCidade }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Erro na busca');
      setProspects(data.prospects ?? []);
      toast.success(`${(data.prospects ?? []).length} estabelecimentos encontrados!`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Erro ao buscar');
    } finally {
      setSearching(false);
    }
  };

  const handleStatusChange = async (slug: string, status: LeadStatus) => {
    const res = await fetch(`/api/stores/${encodeURIComponent(slug)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    const data = await res.json();
    if (data.stores) setStores(data.stores);
    if (status === 'fechado') {
      toast.success('Cliente fechado! MRR atualizado.');
      confetti({ particleCount: 80, spread: 85, origin: { y: 0.65 } });
    }
  };

  const handleDelete = async (slug: string) => {
    const res = await fetch(`/api/stores/${encodeURIComponent(slug)}`, {
      method: 'DELETE',
    });
    const data = await res.json();
    if (data.stores) setStores(data.stores);
    toast('Vitrine removida do pipeline');
  };

  const origin =
    typeof window !== 'undefined' ? window.location.origin : 'https://vitrine-pro-one.vercel.app';

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#05070b] text-slate-100">
      {/* Three.js 60 FPS WebGL Cyber Backdrop */}
      <CyberBackdrop />

      {/* Futuristic Glass Header */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#070a10]/80 backdrop-blur-2xl">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-3">
            <motion.div
              whileHover={{ rotate: 8, scale: 1.06 }}
              className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-400/40 bg-gradient-to-br from-emerald-500/25 via-cyan-500/15 to-transparent text-emerald-300 shadow-[0_0_24px_rgba(16,185,129,0.28)]"
            >
              <Store className="h-5 w-5" />
            </motion.div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-sm font-extrabold tracking-wider text-white">
                  VITRINE<span className="text-emerald-400">PRO</span>
                </h1>
                <span className="rounded-full border border-emerald-400/30 bg-emerald-500/10 px-2 py-0.5 font-mono text-[9px] uppercase text-emerald-300">
                  STUDIO v2 · RNG
                </span>
              </div>
              <p className="text-[10px] font-mono text-slate-400">
                WebGL Radar + Gerador &ldquo;Cara de Loja&rdquo; · {storageMode}
              </p>
            </div>
          </div>

          {/* Animated HUD Tabs */}
          <div className="flex items-center gap-2">
            <nav className="relative flex items-center gap-1 rounded-xl border border-white/10 bg-[#05070b]/90 p-1 text-xs">
              {(
                [
                  { id: 'gerador', label: 'Estúdio RNG', icon: Sparkles },
                  { id: 'buscador', label: 'Radar 3D Leads', icon: Search },
                  { id: 'crm', label: `Pipeline (${stores.length})`, icon: TrendingUp },
                  { id: 'stack', label: 'Repos & Stack', icon: Layers },
                ] as const
              ).map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`relative z-10 flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 font-semibold transition-colors cursor-pointer ${
                      active ? 'text-white' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="hudActiveTab"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-0 -z-10 rounded-lg border border-emerald-400/45 bg-gradient-to-r from-emerald-500/25 via-cyan-500/20 to-emerald-500/20 shadow-[0_0_20px_rgba(16,185,129,0.22)]"
                      />
                    )}
                    <Icon className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">{tab.label}</span>
                  </button>
                );
              })}
            </nav>

            <ShimmerButton
              type="button"
              variant="ghost"
              onClick={() => setCommandOpen(true)}
              className="px-2.5 py-2"
              title="Paleta de Comandos (Ctrl+K)"
            >
              <Terminal className="h-3.5 w-3.5 text-sky-400" />
              <kbd className="hidden font-mono text-[10px] text-slate-400 md:inline">⌘K</kbd>
            </ShimmerButton>
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-6xl px-4 py-6 space-y-6">
        {/* Telemetry KPI Strip */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <HoloCard className="p-4" glowColor="cyan">
            <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
              Vitrines Ativas
            </span>
            <div className="mt-1 text-2xl font-black text-white">
              <AnimatedMetric value={stats.total} />
            </div>
          </HoloCard>
          <HoloCard className="p-4" glowColor="amber">
            <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
              Leads Abordados
            </span>
            <div className="mt-1 text-2xl font-black text-amber-300">
              <AnimatedMetric value={stats.abordados} />
            </div>
          </HoloCard>
          <HoloCard className="p-4" glowColor="emerald">
            <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
              Clientes Fechados
            </span>
            <div className="mt-1 text-2xl font-black text-emerald-400">
              <AnimatedMetric value={stats.fechados} />
            </div>
          </HoloCard>
          <HoloCard className="border-emerald-400/25 p-4" glowColor="emerald">
            <span className="text-[10px] font-mono uppercase tracking-wider text-emerald-300/80">
              MRR Recorrente
            </span>
            <div className="mt-1 text-2xl font-black text-emerald-300">
              <AnimatedMetric value={stats.mrr} prefix="R$ " suffix="/mês" />
            </div>
          </HoloCard>
        </div>

        {/* Animated Tab Views */}
        <AnimatePresence mode="wait">
          {activeTab === 'gerador' && (
            <motion.div
              key="tab-gerador"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              className="grid grid-cols-1 gap-6 lg:grid-cols-12"
            >
              {/* Generator Controls */}
              <HoloCard className="p-5 lg:col-span-7 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-base font-bold text-white">
                      1. Estúdio RNG &ldquo;Cara de Loja&rdquo;
                    </h2>
                    <p className="text-xs text-slate-400">
                      Sorteie estilos únicos via RNG ou cole o link da loja para gerar a prévia de venda.
                    </p>
                  </div>
                  <ShimmerButton
                    type="button"
                    variant="amber"
                    onClick={rollSeed}
                    className="px-3 py-1.5 text-[11px]"
                  >
                    <Dices className="h-3.5 w-3.5" />
                    Sortear RNG #{rngSeed.toString().slice(-4)}
                  </ShimmerButton>
                </div>

                {/* Quick Presets */}
                <div className="flex flex-wrap gap-1.5">
                  {PRESETS.map((p) => (
                    <button
                      key={p.label}
                      type="button"
                      onClick={() => {
                        setName(p.name);
                        setCategory(p.cat);
                        setCity(p.city);
                        rollSeed();
                      }}
                      className="rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1 text-[11px] text-slate-300 transition hover:border-emerald-400/40 hover:bg-emerald-500/10 hover:text-white cursor-pointer"
                    >
                      ⚡ {p.label}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-[10px] font-mono uppercase text-slate-400">
                      Nome da Loja
                    </label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full rounded-xl border border-white/10 bg-[#05070b] px-3 py-2 text-xs text-white focus:border-emerald-400/60 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[10px] font-mono uppercase text-slate-400">
                      Categoria / Nicho
                    </label>
                    <input
                      type="text"
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full rounded-xl border border-white/10 bg-[#05070b] px-3 py-2 text-xs text-white focus:border-emerald-400/60 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[10px] font-mono uppercase text-slate-400">
                      Cidade / Região
                    </label>
                    <input
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full rounded-xl border border-white/10 bg-[#05070b] px-3 py-2 text-xs text-white focus:border-emerald-400/60 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[10px] font-mono uppercase text-slate-400">
                      WhatsApp (DDD + Número)
                    </label>
                    <input
                      type="text"
                      value={whatsapp}
                      onChange={(e) => setWhatsapp(e.target.value)}
                      className="w-full rounded-xl border border-white/10 bg-[#05070b] px-3 py-2 text-xs text-white focus:border-emerald-400/60 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-[10px] font-mono uppercase text-slate-400">
                    Link Atual / Instagram / Anúncio (Opcional)
                  </label>
                  <input
                    type="url"
                    value={sourceUrl}
                    onChange={(e) => setSourceUrl(e.target.value)}
                    placeholder="https://..."
                    className="w-full rounded-xl border border-white/10 bg-[#05070b] px-3 py-2 text-xs text-white focus:border-emerald-400/60 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[10px] font-mono uppercase text-slate-400">
                    Oferta / Diferenciais
                  </label>
                  <textarea
                    rows={2}
                    value={extraNotes}
                    onChange={(e) => setExtraNotes(e.target.value)}
                    placeholder="Ex: Corte + Barba com hora marcada e desconto no Pix..."
                    className="w-full rounded-xl border border-white/10 bg-[#05070b] p-3 text-xs text-white focus:border-emerald-400/60 focus:outline-none"
                  />
                </div>

                {/* RNG Telemetry Bar */}
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#05070b]/90 px-3 py-2 font-mono text-[10px] text-slate-300">
                  <span className="flex items-center gap-1.5">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: rngPreview.accentColor }}
                    />
                    Tema: <strong className="text-white">{rngPreview.theme}</strong>
                  </span>
                  <span>Motion: {rngPreview.heroPattern}</span>
                  <span className="text-emerald-400">Pix -{rngPreview.pixDiscountPercent}%</span>
                </div>

                <ShimmerButton
                  type="button"
                  disabled={generating}
                  onClick={() => handleGenerate()}
                  className="w-full py-3.5 text-sm"
                >
                  <Sparkles className="h-4 w-4" />
                  {generating ? 'Gerando Vitrine Futurista...' : 'Publicar Vitrine + Gerar Pitch'}
                </ShimmerButton>
              </HoloCard>

              {/* Live Preview + WhatsApp Pitch */}
              <HoloCard className="p-5 lg:col-span-5 space-y-4" glowColor="cyan">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-bold text-white">
                    2. Preview Ao Vivo & Pitch
                  </h2>
                  <span className="rounded-full border border-sky-400/30 bg-sky-500/10 px-2 py-0.5 font-mono text-[10px] text-sky-300">
                    RNG #{rngSeed.toString().slice(-4)}
                  </span>
                </div>

                {/* Live Phone Simulator Preview */}
                <div className="relative overflow-hidden rounded-2xl border border-white/15 bg-[#05070b] p-4 shadow-inner">
                  <div
                    className="mb-3 rounded-lg px-2.5 py-1 text-center text-[10px] font-bold text-white"
                    style={{
                      background: `linear-gradient(90deg, ${rngPreview.accentColor}, ${rngPreview.secondaryColor})`,
                    }}
                  >
                    ⚡ {rngPreview.pixDiscountPercent}% OFF NO PIX · {city || 'BRASIL'}
                  </div>
                  <div className="flex items-center gap-2">
                    <div
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-white"
                      style={{ backgroundColor: rngPreview.accentColor }}
                    >
                      <Store className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-white">
                        {name || 'Sua Loja Aqui'}
                      </p>
                      <p className="text-[10px] text-slate-400">
                        {category} · {rngPreview.heroPattern}
                      </p>
                    </div>
                  </div>
                  <p className="mt-3 text-sm font-extrabold leading-snug text-white">
                    {name || 'Sua Loja'} — Qualidade e atendimento em 1 clique
                  </p>
                  <div className="mt-3 flex gap-2">
                    <span
                      className="rounded-lg px-3 py-1.5 text-[10px] font-bold text-white"
                      style={{ backgroundColor: rngPreview.accentColor }}
                    >
                      Pedir no WhatsApp
                    </span>
                    <span className="rounded-lg border border-white/15 px-3 py-1.5 text-[10px] text-slate-300">
                      Ver Catálogo
                    </span>
                  </div>
                </div>

                {lastCreated && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.97 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="space-y-3"
                  >
                    <div className="rounded-xl border border-emerald-400/35 bg-emerald-500/10 p-3.5">
                      <span className="text-[10px] font-mono uppercase text-emerald-300">
                        Link Pronto para Enviar
                      </span>
                      <p className="mt-1 text-sm font-bold text-white">{lastCreated.name}</p>
                      <div className="mt-2.5 flex flex-wrap gap-2">
                        <Link
                          href={`/loja/${lastCreated.slug}`}
                          target="_blank"
                          className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-500"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                          Abrir Loja
                        </Link>
                        <ShimmerButton
                          type="button"
                          variant="ghost"
                          onClick={() => copyText('url', `${origin}/loja/${lastCreated.slug}`)}
                          className="px-3 py-1.5 text-xs"
                        >
                          {copiedId === 'url' ? (
                            <Check className="h-3.5 w-3.5 text-emerald-400" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                          Copiar Link
                        </ShimmerButton>
                      </div>
                    </div>

                    <div className="rounded-xl border border-white/10 bg-[#05070b] p-3">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-mono uppercase text-amber-300">
                          Pitch WhatsApp
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            copyText(
                              'pitch',
                              `${lastCreated.whatsappPitch}\n${origin}/loja/${lastCreated.slug}`
                            )
                          }
                          className="flex items-center gap-1 text-[11px] text-sky-400 hover:underline cursor-pointer"
                        >
                          <Copy className="h-3 w-3" />
                          Copiar
                        </button>
                      </div>
                      <p className="mt-1.5 text-xs text-slate-300">{lastCreated.whatsappPitch}</p>
                    </div>
                  </motion.div>
                )}
              </HoloCard>
            </motion.div>
          )}

          {activeTab === 'buscador' && (
            <motion.div
              key="tab-buscador"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              className="grid grid-cols-1 gap-6 lg:grid-cols-12"
            >
              <HoloCard className="flex flex-col items-center justify-center p-5 lg:col-span-4" glowColor="cyan">
                <span className="mb-2 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[10px] text-emerald-300">
                  RADAR WEBGL · BRASIL
                </span>
                <LeadGlobe />
                <p className="mt-2 text-center text-xs text-slate-400">
                  Varredura em tempo real no OpenStreetMap priorizando lojas{' '}
                  <strong className="text-amber-300">Sem Site</strong>.
                </p>
              </HoloCard>

              <HoloCard className="p-5 lg:col-span-8 space-y-4">
                <div>
                  <h2 className="text-base font-bold text-white">
                    Buscador Gratuito de Leads Locais
                  </h2>
                  <p className="text-xs text-slate-400">
                    Digite o segmento e a cidade para encontrar estabelecimentos reais e gerar a vitrine em 1 clique.
                  </p>
                </div>

                <div className="flex flex-wrap gap-2.5">
                  <input
                    type="text"
                    value={searchNicho}
                    onChange={(e) => setSearchNicho(e.target.value)}
                    placeholder="Nicho (ex: barbearia, pizzaria, clínica)"
                    className="flex-1 min-w-[160px] rounded-xl border border-white/10 bg-[#05070b] px-3 py-2 text-xs text-white focus:border-sky-400/60 focus:outline-none"
                  />
                  <input
                    type="text"
                    value={searchCidade}
                    onChange={(e) => setSearchCidade(e.target.value)}
                    placeholder="Cidade (ex: Curitiba, São Paulo)"
                    className="flex-1 min-w-[160px] rounded-xl border border-white/10 bg-[#05070b] px-3 py-2 text-xs text-white focus:border-sky-400/60 focus:outline-none"
                  />
                  <ShimmerButton
                    type="button"
                    variant="cyan"
                    disabled={searching}
                    onClick={handleSearchProspects}
                  >
                    <Search className="h-3.5 w-3.5" />
                    {searching ? 'Varrendo...' : 'Buscar Leads'}
                  </ShimmerButton>
                </div>

                <div className="grid grid-cols-1 gap-3 md:grid-cols-2 max-h-[420px] overflow-y-auto pr-1">
                  {prospects.map((p) => (
                    <div
                      key={p.id}
                      className="flex flex-col justify-between rounded-xl border border-white/10 bg-[#05070b]/90 p-3.5"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-sm font-bold text-white">{p.name}</h3>
                          <span
                            className={`shrink-0 rounded-full px-2 py-0.5 font-mono text-[9px] ${
                              p.hasWebsite
                                ? 'bg-slate-800 text-slate-300'
                                : 'bg-amber-500/20 text-amber-300 ring-1 ring-amber-400/40'
                            }`}
                          >
                            {p.hasWebsite ? 'Tem site' : 'Sem Site (Quente)'}
                          </span>
                        </div>
                        <p className="mt-1 flex items-center gap-1 text-[11px] text-slate-400">
                          <MapPin className="h-3 w-3 shrink-0" />
                          {p.address}
                        </p>
                        {p.phone && (
                          <p className="mt-1 font-mono text-[11px] text-emerald-400">{p.phone}</p>
                        )}
                        {p.website && (
                          <p className="mt-1 flex items-center gap-1 truncate font-mono text-[10px] text-sky-400">
                            <Globe className="h-3 w-3 shrink-0" />
                            {p.website}
                          </p>
                        )}
                      </div>

                      <ShimmerButton
                        type="button"
                        variant="emerald"
                        disabled={generating}
                        onClick={() =>
                          handleGenerate({
                            name: p.name,
                            category: p.category,
                            city: p.city,
                            whatsapp: p.phone || whatsapp,
                            sourceUrl: p.website,
                          })
                        }
                        className="mt-3 w-full py-2 text-[11px]"
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        Gerar Vitrine RNG
                      </ShimmerButton>
                    </div>
                  ))}
                </div>
              </HoloCard>
            </motion.div>
          )}

          {activeTab === 'crm' && (
            <motion.div
              key="tab-crm"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              className="space-y-3"
            >
              {stores.map((s) => (
                <HoloCard key={s.id} className="flex flex-wrap items-center justify-between gap-4 p-4">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: s.accentColor }}
                      />
                      <h3 className="truncate text-sm font-bold text-white">{s.name}</h3>
                      <span className="rounded bg-white/5 px-2 py-0.5 font-mono text-[10px] text-slate-300">
                        {s.category}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-400">
                      {s.city} · Setup R$ {s.setupPriceBrl} + R$ {s.monthlyPriceBrl}/mês ·{' '}
                      <span className="font-mono text-slate-500">{s.theme}</span>
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={s.status}
                      onChange={(e) => handleStatusChange(s.slug, e.target.value as LeadStatus)}
                      className="rounded-xl border border-white/10 bg-[#05070b] px-2.5 py-2 text-xs text-white focus:outline-none"
                    >
                      <option value="prospectado">Prospectado</option>
                      <option value="abordado">Abordado</option>
                      <option value="fechado">Fechado (Pagando)</option>
                    </select>

                    <Link
                      href={`/loja/${s.slug}`}
                      target="_blank"
                      className="inline-flex items-center gap-1 rounded-xl border border-sky-400/35 bg-sky-500/15 px-3 py-2 text-xs font-semibold text-sky-200 hover:bg-sky-500/25"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      Preview
                    </Link>

                    <a
                      href={`https://wa.me/${s.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(
                        `${s.whatsappPitch}\n${origin}/loja/${s.slug}`
                      )}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-500"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      Abordar
                    </a>

                    <button
                      type="button"
                      onClick={() => handleDelete(s.slug)}
                      className="rounded-lg p-2 text-slate-500 hover:bg-rose-500/10 hover:text-rose-400 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </HoloCard>
              ))}
            </motion.div>
          )}

          {activeTab === 'stack' && (
            <motion.div
              key="tab-stack"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
            >
              <HoloCard className="p-5 space-y-4" glowColor="cyan">
                <div className="flex items-center gap-2">
                  <Cpu className="h-5 w-5 text-sky-400" />
                  <div>
                    <h2 className="text-base font-bold text-white">
                      Repositórios Open Source Integrados (GitHub)
                    </h2>
                    <p className="text-xs text-slate-400">
                      Todas as bibliotecas abaixo estão instaladas e rodando no painel e nas vitrines para vender.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {OPEN_SOURCE_REPOS.map((repo) => (
                    <a
                      key={repo.name}
                      href={repo.url}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center justify-between rounded-xl border border-white/10 bg-[#05070b]/90 p-3.5 transition hover:border-emerald-400/40"
                    >
                      <div>
                        <span className="block text-xs font-bold text-white">{repo.name}</span>
                        <span className="block text-[11px] text-slate-400">{repo.role}</span>
                      </div>
                      <span className="rounded bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] text-emerald-300">
                        {repo.license}
                      </span>
                    </a>
                  ))}
                </div>
              </HoloCard>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <CommandMenu
        open={commandOpen}
        onOpenChange={setCommandOpen}
        stores={stores}
        onSwitchTab={setActiveTab}
        onRollSeed={rollSeed}
      />
    </div>
  );
}
