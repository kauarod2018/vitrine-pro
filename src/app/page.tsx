'use client';

import {
  Check,
  Copy,
  ExternalLink,
  Globe,
  MapPin,
  MessageCircle,
  Search,
  Sparkles,
  Store,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { AnimatePresence, motion } from 'motion/react';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { FadeInUp, InteractiveCard } from '@/components/MotionPrimitives';
import type { LeadStatus, LocalProspect, StoreLead } from '@/lib/types';

export default function HomePage() {
  const [stores, setStores] = useState<StoreLead[]>([]);
  const [storageMode, setStorageMode] = useState('initializing');
  const [activeTab, setActiveTab] = useState<'gerador' | 'buscador' | 'crm'>('gerador');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Generator form
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Barbearia');
  const [city, setCity] = useState('São Paulo - SP');
  const [whatsapp, setWhatsapp] = useState('5511999990000');
  const [sourceUrl, setSourceUrl] = useState('');
  const [extraNotes, setExtraNotes] = useState('');
  const [generating, setGenerating] = useState(false);
  const [lastCreated, setLastCreated] = useState<StoreLead | null>(null);

  // Local Prospect Finder
  const [searchNicho, setSearchNicho] = useState('barbearia');
  const [searchCidade, setSearchCidade] = useState('Curitiba');
  const [searching, setSearching] = useState(false);
  const [prospects, setProspects] = useState<LocalProspect[]>([]);
  const [searchError, setSearchError] = useState<string | null>(null);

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

  const copyText = async (id: string, text: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedId(id);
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
        }),
      });
      const data = await res.json();
      if (data.stores) setStores(data.stores);
      if (data.store) {
        setLastCreated(data.store);
        setActiveTab('gerador');
        confetti({
          particleCount: 55,
          spread: 65,
          origin: { y: 0.7 },
        });
      }
    } finally {
      setGenerating(false);
    }
  };

  const handleSearchProspects = async () => {
    setSearching(true);
    setSearchError(null);
    try {
      const res = await fetch('/api/prospect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nicho: searchNicho, cidade: searchCidade }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Erro na busca');
      setProspects(data.prospects ?? []);
    } catch (err) {
      setSearchError(err instanceof Error ? err.message : 'Erro ao buscar');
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
      confetti({ particleCount: 70, spread: 80, origin: { y: 0.65 } });
    }
  };

  const handleDelete = async (slug: string) => {
    const res = await fetch(`/api/stores/${encodeURIComponent(slug)}`, {
      method: 'DELETE',
    });
    const data = await res.json();
    if (data.stores) setStores(data.stores);
  };

  const origin =
    typeof window !== 'undefined' ? window.location.origin : 'https://vitrine-pro.vercel.app';

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#07090d] text-slate-100">
      {/* Motion Graphics Aurora Backdrop */}
      <motion.div
        aria-hidden
        animate={{
          opacity: [0.35, 0.55, 0.35],
          scale: [1, 1.08, 1],
        }}
        transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none fixed -top-40 left-1/2 h-[420px] w-[780px] -translate-x-1/2 rounded-full bg-gradient-to-r from-emerald-500/15 via-sky-500/15 to-amber-500/10 blur-3xl"
      />

      {/* Header */}
      <header className="relative z-20 border-b border-white/10 bg-[#0b0f17]/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3.5">
          <div className="flex items-center gap-3">
            <motion.div
              whileHover={{ rotate: 6, scale: 1.05 }}
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500/25 to-sky-500/20 text-emerald-300 ring-1 ring-emerald-400/35 shadow-lg shadow-emerald-500/10"
            >
              <Store className="h-5 w-5" />
            </motion.div>
            <div>
              <h1 className="text-sm font-bold tracking-wide text-white">
                VITRINE PRO · Fábrica de &ldquo;Cara de Loja&rdquo;
              </h1>
              <p className="text-[11px] font-mono text-slate-400">
                Buscador de Leads + Gerador RNG + Pitch WhatsApp · {storageMode}
              </p>
            </div>
          </div>

          <div className="relative flex items-center gap-1 rounded-xl border border-white/10 bg-[#07090d]/90 p-1 text-xs">
            {(
              [
                { id: 'gerador', label: 'Gerar Vitrine', icon: Sparkles },
                { id: 'buscador', label: 'Buscar Leads Locais', icon: Search },
                { id: 'crm', label: `Pipeline (${stores.length})`, icon: TrendingUp },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative z-10 flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 font-medium transition-colors ${
                    active ? 'text-white' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="activeTabPill"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      className="absolute inset-0 -z-10 rounded-lg bg-gradient-to-r from-emerald-500/25 to-sky-500/25 ring-1 ring-emerald-400/40"
                    />
                  )}
                  <Icon className="h-3.5 w-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-6xl px-4 py-6 space-y-6">
        {/* KPI Strip */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <FadeInUp delay={0.02}>
            <InteractiveCard className="rounded-2xl border border-white/10 bg-[#0d1118]/90 p-4 backdrop-blur-md">
              <span className="text-[11px] font-mono uppercase text-slate-400">Vitrines Criadas</span>
              <p className="mt-1 text-2xl font-bold text-white">{stats.total}</p>
            </InteractiveCard>
          </FadeInUp>
          <FadeInUp delay={0.06}>
            <InteractiveCard className="rounded-2xl border border-white/10 bg-[#0d1118]/90 p-4 backdrop-blur-md">
              <span className="text-[11px] font-mono uppercase text-slate-400">Abordados</span>
              <p className="mt-1 text-2xl font-bold text-amber-300">{stats.abordados}</p>
            </InteractiveCard>
          </FadeInUp>
          <FadeInUp delay={0.1}>
            <InteractiveCard className="rounded-2xl border border-white/10 bg-[#0d1118]/90 p-4 backdrop-blur-md">
              <span className="text-[11px] font-mono uppercase text-slate-400">Clientes Fechados</span>
              <p className="mt-1 text-2xl font-bold text-emerald-400">{stats.fechados}</p>
            </InteractiveCard>
          </FadeInUp>
          <FadeInUp delay={0.14}>
            <InteractiveCard className="rounded-2xl border border-emerald-400/20 bg-gradient-to-br from-[#0d1118] to-emerald-950/25 p-4 backdrop-blur-md">
              <span className="text-[11px] font-mono uppercase text-slate-400">MRR Recorrente</span>
              <p className="mt-1 text-2xl font-bold text-emerald-300">
                R$ {stats.mrr.toFixed(0)}/mês
              </p>
            </InteractiveCard>
          </FadeInUp>
        </div>

        {/* TAB 1: GERADOR INSTANTÂNEO */}
        {activeTab === 'gerador' && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="rounded-2xl border border-white/10 bg-[#0d1118] p-5 lg:col-span-7 space-y-4">
              <div>
                <h2 className="text-base font-bold text-white">
                  1. Gerar &ldquo;Cara de Loja&rdquo; em 10 Segundos
                </h2>
                <p className="text-xs text-slate-400">
                  Cole o link do anúncio/Instagram ou preencha os dados da loja para gerar um link de prévia pronto para mandar no WhatsApp.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[11px] font-mono text-slate-400">
                    Nome da Loja / Negócio
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ex: Barbearia Dom Pedro"
                    className="w-full rounded-xl border border-white/10 bg-[#07090d] px-3 py-2 text-xs text-white focus:border-emerald-400/50 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-mono text-slate-400">
                    Nicho / Categoria
                  </label>
                  <input
                    type="text"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    placeholder="Ex: Barbearia, Pet Shop, Hamburgueria"
                    className="w-full rounded-xl border border-white/10 bg-[#07090d] px-3 py-2 text-xs text-white focus:border-emerald-400/50 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-mono text-slate-400">
                    Cidade / Bairro
                  </label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-[#07090d] px-3 py-2 text-xs text-white focus:border-emerald-400/50 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-mono text-slate-400">
                    WhatsApp da Loja (com DDI/DDD)
                  </label>
                  <input
                    type="text"
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                    placeholder="5511999990000"
                    className="w-full rounded-xl border border-white/10 bg-[#07090d] px-3 py-2 text-xs text-white focus:border-emerald-400/50 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-mono text-slate-400">
                  Link do Anúncio / Site Atual / Instagram (Opcional)
                </label>
                <input
                  type="url"
                  value={sourceUrl}
                  onChange={(e) => setSourceUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full rounded-xl border border-white/10 bg-[#07090d] px-3 py-2 text-xs text-white focus:border-emerald-400/50 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-mono text-slate-400">
                  Diferenciais / Produtos (Opcional)
                </label>
                <textarea
                  rows={2}
                  value={extraNotes}
                  onChange={(e) => setExtraNotes(e.target.value)}
                  placeholder="Ex: Entrega grátis no bairro, corte + barba com 10% no Pix..."
                  className="w-full rounded-xl border border-white/10 bg-[#07090d] p-3 text-xs text-white focus:border-emerald-400/50 focus:outline-none"
                />
              </div>

              <button
                type="button"
                disabled={generating}
                onClick={() => handleGenerate()}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3 text-xs font-bold text-white transition hover:bg-emerald-500 disabled:opacity-50"
              >
                <Sparkles className="h-4 w-4" />
                {generating ? 'Gerando Vitrine...' : 'Gerar Vitrine + Pitch WhatsApp'}
              </button>
            </div>

            {/* Result / Ready Pitch */}
            <div className="rounded-2xl border border-white/10 bg-[#0d1118] p-5 lg:col-span-5 space-y-4">
              <h2 className="text-base font-bold text-white">2. Prévia & Abordagem Pronta</h2>
              {lastCreated ? (
                <div className="space-y-3">
                  <div className="rounded-xl border border-emerald-400/30 bg-emerald-500/10 p-3.5">
                    <span className="text-[10px] font-mono uppercase text-emerald-300">
                      Vitrine Publicada
                    </span>
                    <p className="mt-1 text-sm font-bold text-white">{lastCreated.name}</p>
                    <p className="text-xs text-slate-300">
                      {lastCreated.category} · {lastCreated.city}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <Link
                        href={`/loja/${lastCreated.slug}`}
                        target="_blank"
                        className="flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        Abrir Vitrine Ao Vivo
                      </Link>
                      <button
                        type="button"
                        onClick={() => copyText('url', `${origin}/loja/${lastCreated.slug}`)}
                        className="flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs text-slate-200 hover:bg-white/10"
                      >
                        {copiedId === 'url' ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                        Copiar Link
                      </button>
                    </div>
                  </div>

                  <div className="rounded-xl border border-white/10 bg-[#07090d] p-3.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-mono uppercase text-amber-300">
                        Mensagem de Abordagem (WhatsApp)
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          copyText(
                            'pitch',
                            `${lastCreated.whatsappPitch}\n${origin}/loja/${lastCreated.slug}`
                          )
                        }
                        className="flex items-center gap-1 text-[11px] text-sky-400 hover:underline"
                      >
                        {copiedId === 'pitch' ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                        Copiar Pitch
                      </button>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-slate-300">
                      {lastCreated.whatsappPitch}
                    </p>
                    <p className="mt-1 font-mono text-[11px] text-emerald-400">
                      {origin}/loja/{lastCreated.slug}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-white/10 p-6 text-center text-xs text-slate-500">
                  Preencha os dados ao lado ou busque um negócio local na aba{' '}
                  <strong className="text-slate-300">Buscar Leads Locais</strong> para gerar sua primeira prévia.
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: BUSCADOR DE LEADS LOCAIS */}
        {activeTab === 'buscador' && (
          <div className="rounded-2xl border border-white/10 bg-[#0d1118] p-5 space-y-4">
            <div>
              <h2 className="text-base font-bold text-white">
                Buscador Gratuito de Negócios Locais (OpenStreetMap)
              </h2>
              <p className="text-xs text-slate-400">
                Encontre estabelecimentos reais por nicho e cidade. Negócios marcados como{' '}
                <span className="text-amber-300 font-semibold">Sem Site</span> são os melhores leads para abordar.
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <input
                type="text"
                value={searchNicho}
                onChange={(e) => setSearchNicho(e.target.value)}
                placeholder="Nicho (ex: barbearia, pizzaria, pet shop)"
                className="flex-1 min-w-[180px] rounded-xl border border-white/10 bg-[#07090d] px-3 py-2 text-xs text-white focus:border-emerald-400/50 focus:outline-none"
              />
              <input
                type="text"
                value={searchCidade}
                onChange={(e) => setSearchCidade(e.target.value)}
                placeholder="Cidade (ex: Curitiba, Campinas, Goiânia)"
                className="flex-1 min-w-[180px] rounded-xl border border-white/10 bg-[#07090d] px-3 py-2 text-xs text-white focus:border-emerald-400/50 focus:outline-none"
              />
              <button
                type="button"
                disabled={searching}
                onClick={handleSearchProspects}
                className="flex items-center gap-1.5 rounded-xl bg-sky-600 px-5 py-2 text-xs font-bold text-white hover:bg-sky-500 disabled:opacity-50"
              >
                <Search className="h-3.5 w-3.5" />
                {searching ? 'Buscando...' : 'Buscar Leads'}
              </button>
            </div>

            {searchError && (
              <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-200">
                {searchError}
              </div>
            )}

            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {prospects.map((p) => (
                <div
                  key={p.id}
                  className="flex flex-col justify-between rounded-xl border border-white/10 bg-[#07090d] p-4"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-bold text-white">{p.name}</h3>
                      <span
                        className={`shrink-0 rounded-full px-2 py-0.5 font-mono text-[10px] ${
                          p.hasWebsite
                            ? 'bg-slate-700/40 text-slate-300'
                            : 'bg-amber-500/20 text-amber-300 ring-1 ring-amber-400/30'
                        }`}
                      >
                        {p.hasWebsite ? 'Tem site' : 'Sem Site (Lead Quente)'}
                      </span>
                    </div>
                    <p className="mt-1 flex items-center gap-1 text-xs text-slate-400">
                      <MapPin className="h-3 w-3 shrink-0" />
                      {p.address}
                    </p>
                    {p.phone && (
                      <p className="mt-1 font-mono text-[11px] text-emerald-400">
                        Tel/Whats: {p.phone}
                      </p>
                    )}
                    {p.website && (
                      <p className="mt-1 flex items-center gap-1 truncate font-mono text-[11px] text-sky-400">
                        <Globe className="h-3 w-3 shrink-0" />
                        {p.website}
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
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
                    className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-lg border border-emerald-400/35 bg-emerald-500/15 py-2 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/25"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    Gerar &ldquo;Cara de Loja&rdquo; para este Lead
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: PIPELINE CRM */}
        {activeTab === 'crm' && (
          <div className="space-y-3">
            {stores.map((s) => (
              <div
                key={s.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-[#0d1118] p-4"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="truncate text-sm font-bold text-white">{s.name}</h3>
                    <span className="rounded bg-white/5 px-2 py-0.5 font-mono text-[10px] text-slate-300">
                      {s.category}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-400">
                    {s.city} · Setup R$ {s.setupPriceBrl} + R$ {s.monthlyPriceBrl}/mês
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={s.status}
                    onChange={(e) => handleStatusChange(s.slug, e.target.value as LeadStatus)}
                    className="rounded-lg border border-white/10 bg-[#07090d] px-2.5 py-1.5 text-xs text-white focus:outline-none"
                  >
                    <option value="prospectado">Prospectado</option>
                    <option value="abordado">Abordado</option>
                    <option value="fechado">Fechado (Pagando)</option>
                  </select>

                  <Link
                    href={`/loja/${s.slug}`}
                    target="_blank"
                    className="flex items-center gap-1 rounded-lg border border-sky-400/30 bg-sky-500/15 px-3 py-1.5 text-xs font-medium text-sky-200 hover:bg-sky-500/25"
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
                    className="flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    Abordar
                  </a>

                  <button
                    type="button"
                    onClick={() => handleDelete(s.slug)}
                    className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-500/10 hover:text-rose-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
