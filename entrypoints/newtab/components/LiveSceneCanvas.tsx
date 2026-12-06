import { useEffect, useRef } from 'react';
import type { LiveSceneId } from '@/utils/ui-settings';

interface LiveSceneCanvasProps {
  scene: LiveSceneId;
  accent: string;
  secondary: string;
  paused: boolean;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  phase: number;
  useSecondary: boolean;
}

/** Lightweight 60fps HTML5 canvas renderer for built-in live wallpaper animations. */
export function LiveSceneCanvas({
  scene,
  accent,
  secondary,
  paused,
}: LiveSceneCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (scene === 'none') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const count = scene === 'starfield' ? 110 : scene === 'bokeh' ? 28 : 5;
    const particles: Particle[] = Array.from({ length: count }, (_, idx) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx:
        scene === 'starfield'
          ? (Math.random() - 0.5) * 0.25
          : (Math.random() - 0.5) * 0.4,
      vy:
        scene === 'starfield'
          ? -(0.2 + Math.random() * 0.45)
          : (Math.random() - 0.5) * 0.35,
      size:
        scene === 'starfield'
          ? 0.9 + Math.random() * 1.9
          : scene === 'bokeh'
            ? 24 + Math.random() * 68
            : 180 + idx * 45,
      alpha:
        scene === 'starfield'
          ? 0.25 + Math.random() * 0.7
          : scene === 'bokeh'
            ? 0.06 + Math.random() * 0.12
            : 0.14,
      phase: Math.random() * Math.PI * 2,
      useSecondary: idx % 2 === 1,
    }));

    let t = 0;

    const drawFrame = () => {
      ctx.clearRect(0, 0, width, height);
      if (!paused) t += 0.016;

      if (scene === 'aurora-wave') {
        for (let i = 0; i < particles.length; i += 1) {
          const band = particles[i]!;
          const color = band.useSecondary ? secondary : accent;
          const yCenter =
            height * (0.25 + i * 0.14) + Math.sin(t * 0.7 + band.phase) * 48;

          const grad = ctx.createLinearGradient(0, yCenter - 120, width, yCenter + 120);
          grad.addColorStop(0, 'transparent');
          grad.addColorStop(0.5, color);
          grad.addColorStop(1, 'transparent');

          ctx.save();
          ctx.globalAlpha = 0.16;
          ctx.filter = 'blur(48px)';
          ctx.beginPath();
          ctx.moveTo(0, yCenter);
          for (let x = 0; x <= width; x += 64) {
            const waveY =
              yCenter +
              Math.sin(x * 0.004 + t * 0.9 + band.phase) * 55 +
              Math.cos(x * 0.002 - t * 0.5) * 32;
            ctx.lineTo(x, waveY);
          }
          ctx.lineTo(width, yCenter + 160);
          ctx.lineTo(0, yCenter + 160);
          ctx.closePath();
          ctx.fillStyle = grad;
          ctx.fill();
          ctx.restore();
        }
      } else {
        for (const p of particles) {
          if (!paused) {
            p.x += p.vx;
            p.y += p.vy;
            if (p.x < -p.size) p.x = width + p.size;
            if (p.x > width + p.size) p.x = -p.size;
            if (p.y < -p.size) p.y = height + p.size;
            if (p.y > height + p.size) p.y = -p.size;
          }

          const pulse = 0.7 + 0.3 * Math.sin(t * 1.8 + p.phase);
          const color = p.useSecondary ? secondary : accent;

          ctx.save();
          ctx.globalAlpha = p.alpha * pulse;
          if (scene === 'bokeh') {
            const rad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size);
            rad.addColorStop(0, color);
            rad.addColorStop(1, 'transparent');
            ctx.fillStyle = rad;
          } else {
            ctx.fillStyle = p.useSecondary ? color : '#ffffff';
          }
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      rafId = window.requestAnimationFrame(drawFrame);
    };

    rafId = window.requestAnimationFrame(drawFrame);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [scene, accent, secondary, paused]);

  if (scene === 'none') return null;

  return (
    <canvas
      ref={canvasRef}
      className="live-scene-canvas"
      aria-hidden="true"
    />
  );
}
