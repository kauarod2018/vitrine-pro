'use client';

import NumberFlow from '@number-flow/react';
import Lenis from 'lenis';
import {
  CheckCircle2,
  Clock,
  Dices,
  MapPin,
  MessageCircle,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Store,
  Trash2,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { generateRngStoreStyle, hashStr } from '@/lib/rng-style';
import type { HeroPattern, StoreLead, StoreProduct, StoreTheme } from '@/lib/types';

function formatBrl(value: number) {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function HeroMotionGraphics({
  pattern,
  accent,
  secondary,
}: {
  pattern: HeroPattern;
  accent: string;
  secondary: string;
}) {
  if (pattern === 'orbital-rings') {
    return (
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 48, repeat: Infinity, ease: 'linear' }}
          className="absolute -right-24 -top-24 h-[460px] w-[460px] rounded-full border border-dashed opacity-25"
          style={{ borderColor: accent }}
        />
        <motion.div
          animate={{ rotate: -360 }}
          transition={{ duration: 34, repeat: Infinity, ease: 'linear' }}
          className="absolute -right-8 -top-8 h-[330px] w-[330px] rounded-full border opacity-20"
          style={{ borderColor: secondary }}
        />
        <div
          className="absolute right-12 top-12 h-64 w-64 rounded-full blur-3xl opacity-25"
          style={{ background: `radial-gradient(circle, ${accent}, transparent 70%)` }}
        />
      </div>
    );
  }

  if (pattern === 'laser-mesh') {
    return (
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        <motion.div
          animate={{ x: ['-15%', '15%', '-15%'], opacity: [0.18, 0.32, 0.18] }}
          transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -top-32 left-1/3 h-80 w-[620px] rounded-full blur-3xl"
          style={{ background: `linear-gradient(120deg, ${accent}, ${secondary})` }}
        />
        <div
          className="absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage: `linear-gradient(${accent} 1px, transparent 1px), linear-gradient(90deg, ${accent} 1px, transparent 1px)`,
            backgroundSize: '44px 44px',
          }}
        />
      </div>
    );
  }

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <motion.div
        animate={{ scale: [1, 1.15, 1], rotate: [0, 8, 0] }}
        transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -top-28 right-0 h-96 w-96 rounded-full blur-3xl opacity-25"
        style={{ background: `conic-gradient(from 90deg, ${accent}, ${secondary}, transparent)` }}
      />
    </div>
  );
}

export function StorefrontExperience({ store }: { store: StoreLead }) {
  const [liveSeed, setLiveSeed] = useState<number>(
    store.rngSeed ?? hashStr(store.slug)
  );
  const [theme, setTheme] = useState<StoreTheme>(store.theme);
  const [accent, setAccent] = useState<string>(store.accentColor);
  const [secondary, setSecondary] = useState<string>(
    store.secondaryColor ?? '#38bdf8'
  );
  const [pattern, setPattern] = useState<HeroPattern>(
    store.heroPattern ?? 'orbital-rings'
  );

  const [cart, setCart] = useState<Array<{ product: StoreProduct; qty: number }>>([]);
  const [cartOpen, setCartOpen] = useState(false);

  useEffect(() => {
    const lenis = new Lenis({ duration: 1.05, smoothWheel: true });
    let raf = 0;
    const loop = (time: number) => {
      lenis.raf(time);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      lenis.destroy();
    };
  }, []);

  const isDark = theme === 'urbano-bold' || theme === 'tech-moderno';
  const waBase = `https://wa.me/${store.whatsapp.replace(/\D/g, '')}`;
  const waHero = `${waBase}?text=${encodeURIComponent(
    `Olá! Vi a vitrine da ${store.name} e gostaria de fazer um pedido / agendamento.`
  )}`;

  const rollDemoRng = () => {
    const nextSeed = Math.floor(Math.random() * 99999999);
    const preset = generateRngStoreStyle(store.slug, nextSeed);
    setLiveSeed(preset.rngSeed);
    setTheme(preset.theme);
    setAccent(preset.accentColor);
    setSecondary(preset.secondaryColor);
    setPattern(preset.heroPattern);
  };

  const addToCart = (product: StoreProduct) => {
    setCart((prev) => {
      const idx = prev.findIndex((i) => i.product.id === product.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], qty: next[idx].qty + 1 };
        return next;
      }
      return [...prev, { product, qty: 1 }];
    });
    setCartOpen(true);
  };

  const removeFromCart = (id: string) => {
    setCart((prev) => prev.filter((i) => i.product.id !== id));
  };

  const cartTotals = useMemo(() => {
    const subtotal = cart.reduce((sum, i) => sum + i.product.priceBrl * i.qty, 0);
    const pixTotal = subtotal * (1 - store.pixDiscountPercent / 100);
    const count = cart.reduce((sum, i) => sum + i.qty, 0);
    return { subtotal, pixTotal, count };
  }, [cart, store.pixDiscountPercent]);

  const checkoutWaUrl = useMemo(() => {
    const lines = cart
      .map((i) => `• ${i.qty}x ${i.product.name} (${formatBrl(i.product.priceBrl * i.qty)})`)
      .join('\n');
    const msg = `Olá, ${store.name}! Gostaria de finalizar meu pedido:\n${lines}\n\nTotal com ${store.pixDiscountPercent}% OFF no Pix: ${formatBrl(cartTotals.pixTotal)}`;
    return `${waBase}?text=${encodeURIComponent(msg)}`;
  }, [cart, store.name, store.pixDiscountPercent, cartTotals.pixTotal, waBase]);

  return (
    <div
      className={`relative min-h-screen transition-colors duration-500 ${
        isDark ? 'bg-[#06080d] text-slate-100' : 'bg-[#f8fafc] text-slate-900'
      }`}
    >
      {/* Top Promo Marquee */}
      <div
        className="overflow-hidden py-2 text-xs font-semibold text-white"
        style={{ background: `linear-gradient(90deg, ${accent}, ${secondary})` }}
      >
        <motion.div
          animate={{ x: ['0%', '-50%'] }}
          transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
          className="flex w-max gap-10 whitespace-nowrap px-4"
        >
          {[1, 2].map((loop) => (
            <span key={loop} className="flex items-center gap-8">
              <span>⚡ {store.pixDiscountPercent}% DE DESCONTO NO PIX</span>
              <span>★ ATENDIMENTO VERIFICADO EM {store.city.toUpperCase()}</span>
              <span>💬 PEDIDO DIRETO NO WHATSAPP SEM TAXAS</span>
              <span>🕒 {store.openingHours.toUpperCase()}</span>
            </span>
          ))}
        </motion.div>
      </div>

      {/* Futuristic Glass Header */}
      <header
        className={`sticky top-0 z-30 border-b backdrop-blur-xl ${
          isDark ? 'border-white/10 bg-[#06080d]/80' : 'border-slate-200/80 bg-white/80'
        }`}
      >
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3.5">
          <div className="flex items-center gap-3">
            <div
              className="flex h-10 w-10 items-center justify-center rounded-xl text-white shadow-lg"
              style={{
                background: `linear-gradient(135deg, ${accent}, ${secondary})`,
              }}
            >
              <Store className="h-5 w-5" />
            </div>
            <div>
              <span className="block text-sm font-extrabold tracking-tight">
                {store.name}
              </span>
              <span className={`block text-[11px] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                {store.category} · {store.city}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {cartTotals.count > 0 && (
              <button
                type="button"
                onClick={() => setCartOpen(true)}
                className="flex items-center gap-1.5 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-3 py-1.5 text-xs font-bold text-emerald-400"
              >
                <ShoppingBag className="h-3.5 w-3.5" />
                {cartTotals.count}
              </button>
            )}
            <a
              href={waHero}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1.5 rounded-full bg-emerald-600 px-4 py-2 text-xs font-bold text-white shadow-lg shadow-emerald-600/25 transition hover:scale-[1.03] hover:bg-emerald-500"
            >
              <MessageCircle className="h-4 w-4" />
              WhatsApp Direto
            </a>
          </div>
        </div>
      </header>

      {/* Hero Section with RNG Motion Graphics */}
      <section className="relative overflow-hidden">
        <HeroMotionGraphics pattern={pattern} accent={accent} secondary={secondary} />

        <div className="relative z-10 mx-auto max-w-5xl px-4 py-14 sm:py-20">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-2xl"
          >
            <span
              className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold backdrop-blur-md"
              style={{
                borderColor: `${accent}55`,
                backgroundColor: `${accent}18`,
                color: accent,
              }}
            >
              <Sparkles className="h-3.5 w-3.5" />
              Vitrine Oficial · {store.category}
            </span>

            <h1 className="mt-5 text-3xl font-black tracking-tight sm:text-5xl leading-[1.08]">
              {store.headline}
            </h1>
            <p
              className={`mt-4 text-base leading-relaxed sm:text-lg ${
                isDark ? 'text-slate-300' : 'text-slate-600'
              }`}
            >
              {store.subheadline}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <motion.a
                whileHover={{ scale: 1.025, y: -1 }}
                whileTap={{ scale: 0.98 }}
                href={waHero}
                target="_blank"
                rel="noreferrer"
                className="group relative inline-flex items-center gap-2 overflow-hidden rounded-xl px-6 py-3.5 text-sm font-bold text-white shadow-xl"
                style={{
                  background: `linear-gradient(135deg, ${accent}, ${secondary})`,
                }}
              >
                <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
                <MessageCircle className="h-4 w-4" />
                Fazer Pedido / Agendar Agora
              </motion.a>
              <a
                href="#catalogo"
                className={`rounded-xl border px-5 py-3.5 text-sm font-semibold backdrop-blur-md transition ${
                  isDark
                    ? 'border-white/15 bg-white/5 text-white hover:bg-white/10'
                    : 'border-slate-300 bg-white/80 text-slate-800 hover:bg-white'
                }`}
              >
                Explorar Catálogo
              </a>
            </div>
          </motion.div>

          {/* Trust HUD Cards */}
          <div className="mt-12 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {[
              { icon: ShieldCheck, title: 'Atendimento Verificado', desc: 'Compra direta com a equipe' },
              { icon: CheckCircle2, title: `${store.pixDiscountPercent}% OFF no Pix`, desc: 'Desconto aplicado na hora' },
              { icon: Clock, title: store.openingHours, desc: store.address },
            ].map((item, idx) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 + idx * 0.06 }}
                  className={`flex items-start gap-3 rounded-2xl border p-4 backdrop-blur-md ${
                    isDark
                      ? 'border-white/10 bg-[#0d121c]/80'
                      : 'border-slate-200 bg-white/85 shadow-sm'
                  }`}
                >
                  <Icon className="h-5 w-5 shrink-0" style={{ color: accent }} />
                  <div>
                    <p className="text-xs font-bold">{item.title}</p>
                    <p className={`mt-0.5 text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                      {item.desc}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Catalog Section */}
      <section id="catalogo" className="mx-auto max-w-5xl px-4 py-10">
        <div className="mb-6 flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-black tracking-tight">Catálogo Interativo</h2>
            <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              Adicione itens ao pedido rápido ou chame direto no WhatsApp.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
          {store.products.map((product, idx) => {
            const pixPrice = Number(
              (product.priceBrl * (1 - store.pixDiscountPercent / 100)).toFixed(2)
            );
            const waItem = `${waBase}?text=${encodeURIComponent(
              `Olá! Tenho interesse em: ${product.name} (${formatBrl(pixPrice)} no Pix)`
            )}`;
            return (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 + idx * 0.06 }}
                whileHover={{ y: -4 }}
                className={`group relative flex flex-col justify-between overflow-hidden rounded-2xl border p-5 transition ${
                  isDark
                    ? 'border-white/10 bg-[#0d121c] hover:border-white/25'
                    : 'border-slate-200 bg-white shadow-sm hover:shadow-xl'
                }`}
              >
                <div>
                  {product.badge && (
                    <span
                      className="mb-2.5 inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white"
                      style={{
                        background: `linear-gradient(90deg, ${accent}, ${secondary})`,
                      }}
                    >
                      {product.badge}
                    </span>
                  )}
                  <h3 className="text-base font-bold">{product.name}</h3>
                  <p
                    className={`mt-1.5 text-xs leading-relaxed ${
                      isDark ? 'text-slate-400' : 'text-slate-600'
                    }`}
                  >
                    {product.description}
                  </p>
                </div>

                <div className="mt-6 border-t border-current/10 pt-4">
                  <div className="flex items-baseline justify-between">
                    <span className="text-xl font-black">{formatBrl(product.priceBrl)}</span>
                    <span className="text-[11px] font-bold text-emerald-500">
                      Pix R$ <NumberFlow value={pixPrice} />
                    </span>
                  </div>

                  <div className="mt-3 flex gap-2">
                    <button
                      type="button"
                      onClick={() => addToCart(product)}
                      className={`flex items-center justify-center gap-1 rounded-xl border px-3 py-2.5 text-xs font-bold transition ${
                        isDark
                          ? 'border-white/15 bg-white/5 hover:bg-white/10'
                          : 'border-slate-300 bg-slate-50 hover:bg-slate-100'
                      }`}
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Sacola
                    </button>
                    <a
                      href={waItem}
                      target="_blank"
                      rel="noreferrer"
                      className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white transition hover:bg-emerald-500"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      Pedir Agora
                    </a>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Testimonials */}
      <section className="mx-auto max-w-5xl px-4 py-10">
        <h2 className="mb-5 text-xl font-bold tracking-tight">Avaliações de Clientes</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {store.testimonials.map((t, i) => (
            <div
              key={i}
              className={`rounded-2xl border p-5 ${
                isDark
                  ? 'border-white/10 bg-[#0d121c]'
                  : 'border-slate-200 bg-white shadow-sm'
              }`}
            >
              <div className="flex gap-1 text-amber-400">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star key={s} className="h-3.5 w-3.5 fill-current" />
                ))}
              </div>
              <p className="mt-2.5 text-sm italic">&ldquo;{t.text}&rdquo;</p>
              <p className={`mt-2 text-xs font-semibold ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                — {t.author}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer
        className={`mt-8 border-t py-8 text-center text-xs ${
          isDark ? 'border-white/10 text-slate-400' : 'border-slate-200 text-slate-500'
        }`}
      >
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-3 px-4 sm:flex-row">
          <span className="flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5" />
            {store.name} · {store.address}
          </span>
          <Link href="/" className="font-medium underline hover:opacity-80">
            Criado com VitrinePro
          </Link>
        </div>
      </footer>

      {/* Live RNG Style Demo Pill (for showcasing styles to clients!) */}
      <button
        type="button"
        onClick={rollDemoRng}
        title="Sortear outro estilo RNG ao vivo para mostrar ao cliente"
        className="fixed bottom-5 left-5 z-40 flex items-center gap-2 rounded-full border border-white/15 bg-[#090d14]/90 px-3.5 py-2 text-[11px] font-mono text-slate-200 shadow-2xl backdrop-blur-md transition hover:border-emerald-400/50 hover:text-white"
      >
        <Dices className="h-3.5 w-3.5 text-amber-400" />
        RNG #{liveSeed.toString().slice(-4)} · Trocar Estilo
      </button>

      {/* Floating WhatsApp */}
      <a
        href={waHero}
        target="_blank"
        rel="noreferrer"
        aria-label="WhatsApp"
        className="fixed bottom-5 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-600 text-white shadow-2xl shadow-emerald-600/35 transition hover:scale-105 hover:bg-emerald-500"
      >
        <MessageCircle className="h-7 w-7" />
      </a>

      {/* Quick Cart Drawer */}
      <AnimatePresence>
        {cartOpen && cart.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 24 }}
            className="fixed bottom-24 right-5 z-50 w-80 rounded-2xl border border-emerald-400/35 bg-[#0a0f18]/95 p-4 text-slate-100 shadow-2xl backdrop-blur-xl"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
              <span className="flex items-center gap-1.5 text-xs font-bold">
                <ShoppingBag className="h-4 w-4 text-emerald-400" />
                Pedido Rápido ({cartTotals.count})
              </span>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                className="rounded p-1 text-slate-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-2.5 max-h-48 space-y-2 overflow-y-auto">
              {cart.map((item) => (
                <div key={item.product.id} className="flex items-center justify-between text-xs">
                  <div className="min-w-0">
                    <p className="truncate font-medium">
                      {item.qty}x {item.product.name}
                    </p>
                    <p className="text-[11px] text-slate-400">
                      {formatBrl(item.product.priceBrl * item.qty)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeFromCart(item.product.id)}
                    className="p-1 text-slate-500 hover:text-rose-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
            <div className="mt-3 border-t border-white/10 pt-3">
              <div className="flex justify-between text-xs text-slate-400">
                <span>Subtotal</span>
                <span className="line-through">{formatBrl(cartTotals.subtotal)}</span>
              </div>
              <div className="mt-1 flex justify-between text-sm font-bold text-emerald-400">
                <span>Total no Pix (-{store.pixDiscountPercent}%)</span>
                <span>{formatBrl(cartTotals.pixTotal)}</span>
              </div>
              <a
                href={checkoutWaUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white hover:bg-emerald-500"
              >
                <MessageCircle className="h-4 w-4" />
                Enviar Pedido no WhatsApp
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
