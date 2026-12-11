'use client';

import createGlobe from 'cobe';
import { useEffect, useRef } from 'react';

/**
 * 3D WebGL Interactive Lead Radar Globe (shuding/cobe) focused on Brazil
 */
export function LeadGlobe() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let phi = 4.2;
    let width = canvas.offsetWidth || 240;

    const onResize = () => {
      if (canvas) width = canvas.offsetWidth || 240;
    };
    window.addEventListener('resize', onResize);

    let globe: ReturnType<typeof createGlobe> | null = null;
    try {
      globe = createGlobe(canvas, {
        devicePixelRatio: 2,
        width: width * 2,
        height: width * 2,
        phi,
        theta: -0.35,
        dark: 1,
        diffuse: 1.4,
        mapSamples: 12000,
        mapBrightness: 6,
        baseColor: [0.08, 0.14, 0.22],
        markerColor: [0.06, 0.85, 0.55],
        glowColor: [0.05, 0.55, 0.75],
        markers: [
          { location: [-23.5505, -46.6333], size: 0.08 }, // São Paulo
          { location: [-25.4284, -49.2733], size: 0.07 }, // Curitiba
          { location: [-22.9068, -43.1729], size: 0.07 }, // Rio
          { location: [-19.9167, -43.9345], size: 0.06 }, // BH
          { location: [-16.6869, -49.2648], size: 0.06 }, // Goiânia
          { location: [-8.0476, -34.877], size: 0.06 },   // Recife
        ],
      });

      let raf = 0;
      const tick = () => {
        phi += 0.0045;
        globe?.update({ phi });
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);

      return () => {
        cancelAnimationFrame(raf);
        window.removeEventListener('resize', onResize);
        globe?.destroy();
      };
    } catch {
      window.removeEventListener('resize', onResize);
      return undefined;
    }
  }, []);

  return (
    <div className="relative mx-auto aspect-square w-full max-w-[230px]">
      <canvas
        ref={canvasRef}
        className="h-full w-full"
        style={{ contain: 'layout paint size' }}
      />
      <div className="pointer-events-none absolute inset-0 rounded-full ring-1 ring-emerald-400/20 shadow-[inset_0_0_40px_rgba(16,185,129,0.12)]" />
    </div>
  );
}
