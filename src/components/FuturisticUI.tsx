'use client';

import NumberFlow from '@number-flow/react';
import { clsx, type ClassValue } from 'clsx';
import { motion } from 'motion/react';
import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

type ShimmerVariant = 'emerald' | 'cyan' | 'amber' | 'ghost';

const VARIANT_CLASSES: Record<ShimmerVariant, string> = {
  emerald:
    'border-emerald-400/50 bg-gradient-to-r from-emerald-600 via-emerald-500 to-teal-500 text-white shadow-[0_0_28px_rgba(16,185,129,0.28)] hover:shadow-[0_0_36px_rgba(16,185,129,0.45)]',
  cyan:
    'border-sky-400/45 bg-gradient-to-r from-sky-600 via-cyan-500 to-blue-600 text-white shadow-[0_0_24px_rgba(56,189,248,0.24)] hover:shadow-[0_0_34px_rgba(56,189,248,0.42)]',
  amber:
    'border-amber-400/45 bg-gradient-to-r from-amber-500/25 via-orange-500/20 to-amber-500/25 text-amber-200 hover:border-amber-300/70 hover:text-white',
  ghost:
    'border-white/12 bg-white/[0.04] text-slate-200 hover:border-sky-400/40 hover:bg-white/[0.08] hover:text-white',
};

export function ShimmerButton({
  children,
  variant = 'emerald',
  className,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ShimmerVariant;
  children: ReactNode;
}) {
  return (
    <motion.button
      whileHover={{ scale: 1.015, y: -1 }}
      whileTap={{ scale: 0.975 }}
      transition={{ type: 'spring', stiffness: 420, damping: 25 }}
      className={cn(
        'group relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-xl border px-4 py-2.5 text-xs font-bold tracking-wide transition-all disabled:pointer-events-none disabled:opacity-50 cursor-pointer',
        VARIANT_CLASSES[variant],
        className
      )}
      {...(props as Record<string, unknown>)}
    >
      {/* Kinetic light beam sweep */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 group-hover:translate-x-full"
      />
      <span className="relative z-10 flex items-center gap-2">{children}</span>
    </motion.button>
  );
}

export function HoloCard({
  children,
  className,
  glowColor = 'emerald',
}: {
  children: ReactNode;
  className?: string;
  glowColor?: 'emerald' | 'cyan' | 'amber';
}) {
  const borderGlow =
    glowColor === 'cyan'
      ? 'hover:border-sky-400/35'
      : glowColor === 'amber'
      ? 'hover:border-amber-400/35'
      : 'hover:border-emerald-400/35';

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        'relative overflow-hidden rounded-2xl border border-white/10 bg-[#0a0f18]/80 backdrop-blur-xl transition-colors duration-300 shadow-[0_16px_48px_rgba(0,0,0,0.45)]',
        borderGlow,
        className
      )}
    >
      {/* Specular top edge */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent"
      />
      {/* Corner HUD brackets */}
      <span
        aria-hidden
        className="pointer-events-none absolute left-2 top-2 h-2.5 w-2.5 border-l border-t border-white/20"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute right-2 top-2 h-2.5 w-2.5 border-r border-t border-white/20"
      />
      {children}
    </motion.div>
  );
}

export function AnimatedMetric({
  value,
  prefix = '',
  suffix = '',
  className,
}: {
  value: number;
  prefix?: string;
  suffix?: string;
  className?: string;
}) {
  return (
    <span className={cn('inline-flex items-baseline font-mono tabular-nums', className)}>
      {prefix && <span>{prefix}</span>}
      <NumberFlow value={value} />
      {suffix && <span className="ml-1 text-xs font-sans opacity-75">{suffix}</span>}
    </span>
  );
}
