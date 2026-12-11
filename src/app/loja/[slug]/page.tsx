import {
  CheckCircle2,
  Clock,
  MapPin,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  Star,
  Store,
} from 'lucide-react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { FadeInUp, InteractiveCard, ScrollReveal } from '@/components/MotionPrimitives';
import { getStoreBySlug } from '@/lib/store';

export const instant = false;


function formatBrl(value: number) {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

export default async function StorefrontPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const store = await getStoreBySlug(slug);

  if (!store) {
    notFound();
  }

  const isDarkTheme = store.theme === 'urbano-bold' || store.theme === 'tech-moderno';
  const waBase = `https://wa.me/${store.whatsapp.replace(/\D/g, '')}`;
  const waHero = `${waBase}?text=${encodeURIComponent(
    `Olá! Vi a vitrine da ${store.name} e gostaria de fazer um pedido / agendamento.`
  )}`;

  return (
    <div
      className={`min-h-screen ${
        isDarkTheme ? 'bg-[#090b10] text-slate-100' : 'bg-[#fafaf9] text-slate-900'
      }`}
    >
      {/* Top Promo / Trust Bar */}
      <div
        className="px-4 py-2 text-center text-xs font-medium text-white"
        style={{ backgroundColor: store.accentColor }}
      >
        ✨ {store.pixDiscountPercent}% de desconto no Pix · Atendimento rápido em {store.city}
      </div>

      {/* Store Header */}
      <header
        className={`sticky top-0 z-30 border-b backdrop-blur-md ${
          isDarkTheme
            ? 'border-white/10 bg-[#090b10]/85'
            : 'border-slate-200 bg-white/85'
        }`}
      >
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3.5">
          <div className="flex items-center gap-2.5">
            <div
              className="flex h-9 w-9 items-center justify-center rounded-xl text-white shadow-sm"
              style={{ backgroundColor: store.accentColor }}
            >
              <Store className="h-5 w-5" />
            </div>
            <div>
              <span className="block text-sm font-bold tracking-tight">{store.name}</span>
              <span
                className={`block text-[11px] ${
                  isDarkTheme ? 'text-slate-400' : 'text-slate-500'
                }`}
              >
                {store.category} · {store.city}
              </span>
            </div>
          </div>

          <a
            href={waHero}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold text-white shadow-md transition hover:opacity-90"
            style={{ backgroundColor: '#16a34a' }}
          >
            <MessageCircle className="h-4 w-4" />
            Chamar no WhatsApp
          </a>
        </div>
      </header>

      {/* Hero Section */}
      <section className="mx-auto max-w-5xl px-4 py-12 sm:py-16">
        <FadeInUp className="max-w-2xl">
          <span
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold"
            style={{
              backgroundColor: `${store.accentColor}20`,
              color: store.accentColor,
            }}
          >
            <Sparkles className="h-3.5 w-3.5" />
            Loja Oficial · {store.category}
          </span>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-5xl">
            {store.headline}
          </h1>
          <p
            className={`mt-4 text-base leading-relaxed sm:text-lg ${
              isDarkTheme ? 'text-slate-300' : 'text-slate-600'
            }`}
          >
            {store.subheadline}
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <a
              href={waHero}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2 rounded-xl px-6 py-3.5 text-sm font-bold text-white shadow-lg transition hover:scale-[1.01]"
              style={{ backgroundColor: store.accentColor }}
            >
              <MessageCircle className="h-4 w-4" />
              Fazer Pedido / Agendar Agora
            </a>
            <a
              href="#catalogo"
              className={`rounded-xl border px-5 py-3.5 text-sm font-semibold transition ${
                isDarkTheme
                  ? 'border-white/15 bg-white/5 text-white hover:bg-white/10'
                  : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50'
              }`}
            >
              Ver Catálogo
            </a>
          </div>
        </FadeInUp>

        {/* Trust Badges */}
        <div className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {[
            { icon: ShieldCheck, title: 'Compra & Atendimento Seguro', desc: 'Direto com a equipe da loja' },
            { icon: CheckCircle2, title: `${store.pixDiscountPercent}% OFF no Pix`, desc: 'Aprovação instantânea' },
            { icon: Clock, title: store.openingHours, desc: store.address },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className={`flex items-start gap-3 rounded-2xl border p-4 ${
                  isDarkTheme
                    ? 'border-white/10 bg-white/[0.03]'
                    : 'border-slate-200 bg-white shadow-sm'
                }`}
              >
                <Icon className="h-5 w-5 shrink-0" style={{ color: store.accentColor }} />
                <div>
                  <p className="text-xs font-bold">{item.title}</p>
                  <p
                    className={`mt-0.5 text-xs ${
                      isDarkTheme ? 'text-slate-400' : 'text-slate-500'
                    }`}
                  >
                    {item.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Catalog Section */}
      <section id="catalogo" className="mx-auto max-w-5xl px-4 py-8">
        <div className="mb-6 flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Destaques do Catálogo</h2>
            <p className={`text-sm ${isDarkTheme ? 'text-slate-400' : 'text-slate-500'}`}>
              Escolha o item desejado e finalize direto no WhatsApp.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {store.products.map((product) => {
            const waItem = `${waBase}?text=${encodeURIComponent(
              `Olá! Tenho interesse em: ${product.name} (${formatBrl(product.priceBrl)})`
            )}`;
            return (
              <div
                key={product.id}
                className={`flex flex-col justify-between rounded-2xl border p-5 transition ${
                  isDarkTheme
                    ? 'border-white/10 bg-[#11151f] hover:border-white/25'
                    : 'border-slate-200 bg-white shadow-sm hover:shadow-md'
                }`}
              >
                <div>
                  {product.badge && (
                    <span
                      className="mb-2 inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white"
                      style={{ backgroundColor: store.accentColor }}
                    >
                      {product.badge}
                    </span>
                  )}
                  <h3 className="text-base font-bold">{product.name}</h3>
                  <p
                    className={`mt-1.5 text-xs leading-relaxed ${
                      isDarkTheme ? 'text-slate-400' : 'text-slate-600'
                    }`}
                  >
                    {product.description}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-current/10">
                  <div className="flex items-baseline justify-between">
                    <span className="text-xl font-extrabold">{formatBrl(product.priceBrl)}</span>
                    <span className="text-[11px] font-medium text-emerald-500">
                      ou {formatBrl(product.priceBrl * (1 - store.pixDiscountPercent / 100))} no Pix
                    </span>
                  </div>
                  <a
                    href={waItem}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white transition hover:bg-emerald-500"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    Pedir no WhatsApp
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Testimonials */}
      <section className="mx-auto max-w-5xl px-4 py-10">
        <h2 className="mb-5 text-xl font-bold tracking-tight">O que nossos clientes dizem</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {store.testimonials.map((t, i) => (
            <div
              key={i}
              className={`rounded-2xl border p-5 ${
                isDarkTheme
                  ? 'border-white/10 bg-white/[0.03]'
                  : 'border-slate-200 bg-white shadow-sm'
              }`}
            >
              <div className="flex gap-1 text-amber-400">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star key={s} className="h-3.5 w-3.5 fill-current" />
                ))}
              </div>
              <p className="mt-2.5 text-sm italic">&ldquo;{t.text}&rdquo;</p>
              <p
                className={`mt-2 text-xs font-semibold ${
                  isDarkTheme ? 'text-slate-400' : 'text-slate-500'
                }`}
              >
                — {t.author}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer
        className={`mt-8 border-t py-8 text-center text-xs ${
          isDarkTheme ? 'border-white/10 text-slate-400' : 'border-slate-200 text-slate-500'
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

      {/* Floating WhatsApp */}
      <a
        href={waHero}
        target="_blank"
        rel="noreferrer"
        aria-label="WhatsApp"
        className="fixed bottom-5 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-600 text-white shadow-2xl transition hover:scale-105 hover:bg-emerald-500"
      >
        <MessageCircle className="h-7 w-7" />
      </a>
    </div>
  );
}
