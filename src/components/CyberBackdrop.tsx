'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';

/**
 * 60 FPS Three.js WebGL Particle & Kinetic Energy Field Backdrop
 */
export function CyberBackdrop() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let animId = 0;
    let renderer: THREE.WebGLRenderer | null = null;

    try {
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(
        55,
        window.innerWidth / window.innerHeight,
        0.1,
        100
      );
      camera.position.z = 14;

      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
      renderer.setSize(window.innerWidth, window.innerHeight);
      container.appendChild(renderer.domElement);

      // Particle wave field
      const count = 900;
      const positions = new Float32Array(count * 3);
      const colors = new Float32Array(count * 3);
      const palette = [
        new THREE.Color('#10b981'),
        new THREE.Color('#38bdf8'),
        new THREE.Color('#f59e0b'),
      ];

      for (let i = 0; i < count; i++) {
        const i3 = i * 3;
        positions[i3] = (Math.random() - 0.5) * 34;
        positions[i3 + 1] = (Math.random() - 0.5) * 20;
        positions[i3 + 2] = (Math.random() - 0.5) * 18;
        const col = palette[i % palette.length];
        colors[i3] = col.r;
        colors[i3 + 1] = col.g;
        colors[i3 + 2] = col.b;
      }

      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

      const mat = new THREE.PointsMaterial({
        size: 0.085,
        vertexColors: true,
        transparent: true,
        opacity: 0.65,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });

      const points = new THREE.Points(geo, mat);
      scene.add(points);

      // Subtle wireframe geodesic core
      const icoGeo = new THREE.IcosahedronGeometry(5.5, 2);
      const icoMat = new THREE.MeshBasicMaterial({
        color: '#0ea5e9',
        wireframe: true,
        transparent: true,
        opacity: 0.06,
      });
      const sphere = new THREE.Mesh(icoGeo, icoMat);
      sphere.position.set(6.5, -1.5, -4);
      scene.add(sphere);

      let targetX = 0;
      let targetY = 0;

      const onMouseMove = (e: MouseEvent) => {
        targetX = (e.clientX / window.innerWidth - 0.5) * 1.4;
        targetY = -(e.clientY / window.innerHeight - 0.5) * 0.9;
      };

      const onResize = () => {
        if (!renderer) return;
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
      };

      window.addEventListener('mousemove', onMouseMove, { passive: true });
      window.addEventListener('resize', onResize);

      const clock = new THREE.Clock();
      const animate = () => {
        animId = requestAnimationFrame(animate);
        const t = clock.getElapsedTime();
        points.rotation.y = t * 0.03 + targetX * 0.15;
        points.rotation.x = Math.sin(t * 0.08) * 0.08 + targetY * 0.12;
        sphere.rotation.y = -t * 0.06;
        sphere.rotation.x = t * 0.03;
        camera.position.x += (targetX * 0.6 - camera.position.x) * 0.04;
        camera.position.y += (targetY * 0.4 - camera.position.y) * 0.04;
        renderer?.render(scene, camera);
      };
      animate();

      return () => {
        cancelAnimationFrame(animId);
        window.removeEventListener('mousemove', onMouseMove);
        window.removeEventListener('resize', onResize);
        geo.dispose();
        mat.dispose();
        icoGeo.dispose();
        icoMat.dispose();
        if (renderer) {
          renderer.dispose();
          if (renderer.domElement.parentNode === container) {
            container.removeChild(renderer.domElement);
          }
        }
      };
    } catch {
      return undefined;
    }
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden
      className="pointer-events-none fixed inset-0 z-0 opacity-85"
    />
  );
}
