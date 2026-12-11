'use client';

import { Command } from 'cmdk';
import { Dices, ExternalLink, Search, Sparkles, Store, TrendingUp } from 'lucide-react';
import { useEffect } from 'react';
import type { StoreLead } from '@/lib/types';

export function CommandMenu({
  open,
  onOpenChange,
  stores,
  onSwitchTab,
  onRollSeed,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  stores: StoreLead[];
  onSwitchTab: (tab: 'gerador' | 'buscador' | 'crm' | 'stack') => void;
  onRollSeed: () => void;
}) {
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        onOpenChange(!open);
      }
      if (e.key === 'Escape') onOpenChange(false);
    };
    window.addEventListener('keydown', down);
    return () => window.removeEventListener('keydown', down);
  }, [open, onOpenChange]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/75 pt-24 px-4 backdrop-blur-md"
      onClick={() => onOpenChange(false)}
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-2xl border border-emerald-400/30 bg-[#0a0f18] shadow-[0_0_60px_rgba(16,185,129,0.2)]"
        onClick={(e) => e.stopPropagation()}
      >
        <Command className="text-slate-100">
          <div className="flex items-center border-b border-white/10 px-3.5">
            <Search className="mr-2.5 h-4 w-4 text-emerald-400" />
            <Command.Input
              autoFocus
              placeholder="Comando rápido: navegar abas, sortear Seed RNG, abrir loja..."
              className="w-full bg-transparent py-3.5 text-sm text-white placeholder:text-slate-500 focus:outline-none"
            />
            <kbd className="rounded border border-white/10 bg-white/5 px-1.5 py-0.5 font-mono text-[10px] text-slate-400">
              ESC
            </kbd>
          </div>
          <Command.List className="max-h-80 overflow-y-auto p-2 space-y-1">
            <Command.Empty className="py-6 text-center text-xs text-slate-500">
              Nenhum comando encontrado.
            </Command.Empty>

            <Command.Group
              heading="Navegação & RNG"
              className="px-2 py-1 text-[10px] font-mono uppercase text-slate-500"
            >
              <Command.Item
                onSelect={() => {
                  onRollSeed();
                  onSwitchTab('gerador');
                  onOpenChange(false);
                }}
                className="flex cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-xs aria-selected:bg-emerald-500/20 aria-selected:text-white"
              >
                <Dices className="h-4 w-4 text-amber-400" />
                Sortear Nova Seed RNG Visual
              </Command.Item>
              <Command.Item
                onSelect={() => {
                  onSwitchTab('gerador');
                  onOpenChange(false);
                }}
                className="flex cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-xs aria-selected:bg-emerald-500/20 aria-selected:text-white"
              >
                <Sparkles className="h-4 w-4 text-emerald-400" />
                Estúdio Gerador de Vitrines
              </Command.Item>
              <Command.Item
                onSelect={() => {
                  onSwitchTab('buscador');
                  onOpenChange(false);
                }}
                className="flex cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-xs aria-selected:bg-emerald-500/20 aria-selected:text-white"
              >
                <Search className="h-4 w-4 text-sky-400" />
                Radar 3D de Leads Locais
              </Command.Item>
              <Command.Item
                onSelect={() => {
                  onSwitchTab('crm');
                  onOpenChange(false);
                }}
                className="flex cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-xs aria-selected:bg-emerald-500/20 aria-selected:text-white"
              >
                <TrendingUp className="h-4 w-4 text-emerald-300" />
                Pipeline & MRR Recorrente
              </Command.Item>
            </Command.Group>

            <Command.Group
              heading="Vitrines Geradas"
              className="px-2 py-1 text-[10px] font-mono uppercase text-slate-500"
            >
              {stores.map((s) => (
                <Command.Item
                  key={s.id}
                  value={`${s.name} ${s.category} ${s.city}`}
                  onSelect={() => {
                    window.open(`/loja/${s.slug}`, '_blank');
                    onOpenChange(false);
                  }}
                  className="flex cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 text-xs aria-selected:bg-sky-500/20 aria-selected:text-white"
                >
                  <span className="flex items-center gap-2 truncate">
                    <Store className="h-3.5 w-3.5 text-sky-400" />
                    <span className="truncate">{s.name}</span>
                  </span>
                  <ExternalLink className="h-3 w-3 text-slate-400" />
                </Command.Item>
              ))}
            </Command.Group>
          </Command.List>
        </Command>
      </div>
    </div>
  );
}
