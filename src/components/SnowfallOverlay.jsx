import { useEffect, useRef } from 'react';

const INTENSITY_CONFIG = {
  light: { desktop: 45, mobile: 24, speedMult: 0.72, crystalChance: 0.14 },
  medium: { desktop: 85, mobile: 44, speedMult: 1.0, crystalChance: 0.2 },
  heavy: { desktop: 145, mobile: 75, speedMult: 1.42, crystalChance: 0.26 },
};

function drawCrystal(ctx, r) {
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const angle = (i * Math.PI) / 3;
    const x = Math.cos(angle) * r;
    const y = Math.sin(angle) * r;
    ctx.moveTo(0, 0);
    ctx.lineTo(x, y);

    // tiny side branches
    const bx = Math.cos(angle) * r * 0.62;
    const by = Math.sin(angle) * r * 0.62;
    const br = r * 0.3;
    ctx.moveTo(bx, by);
    ctx.lineTo(bx + Math.cos(angle + 0.65) * br, by + Math.sin(angle + 0.65) * br);
    ctx.moveTo(bx, by);
    ctx.lineTo(bx + Math.cos(angle - 0.65) * br, by + Math.sin(angle - 0.65) * br);
  }
  ctx.stroke();
}

export default function SnowfallOverlay({ enabled = true, intensity = 'medium' }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!enabled) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let rafId;
    let width = 0;
    let height = 0;

    const preset = INTENSITY_CONFIG[intensity] || INTENSITY_CONFIG.medium;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.max(1, width * dpr);
      canvas.height = Math.max(1, height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const isMobile = width < 768;
    const count = isMobile ? preset.mobile : preset.desktop;

    const createFlake = (randomY = true) => {
      const depth = Math.random(); // 0 = far/small, 1 = close/bright
      const isCrystal = depth > 0.55 && Math.random() < preset.crystalChance;
      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : -14 - Math.random() * 40,
        r: isCrystal ? 3.8 + depth * 4.2 : 1.1 + depth * 2.8,
        speedY: (0.45 + depth * 1.35) * preset.speedMult,
        swayAmp: 0.28 + depth * 0.72,
        swayFreq: 0.008 + Math.random() * 0.015,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.22 + depth * 0.62,
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.018,
        isCrystal,
        icyTint: Math.random() > 0.62,
      };
    };

    const flakes = Array.from({ length: count }, () => createFlake(true));

    let tick = 0;
    const render = () => {
      tick += 1;
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.y += f.speedY;
        f.x += Math.sin(tick * f.swayFreq + f.phase) * f.swayAmp + 0.14;
        f.rotation += f.rotSpeed;

        if (f.y > height + 16 || f.x > width + 20 || f.x < -20) {
          flakes[i] = createFlake(false);
          continue;
        }

        const color = f.icyTint
          ? `rgba(8, 127, 131, ${f.alpha * 0.4})`
          : `rgba(100, 116, 139, ${f.alpha * 0.28})`;

        if (f.isCrystal) {
          ctx.save();
          ctx.translate(f.x, f.y);
          ctx.rotate(f.rotation);
          ctx.strokeStyle = color;
          ctx.lineWidth = 1.1;
          ctx.lineCap = 'round';
          ctx.shadowColor = 'rgba(8, 127, 131, 0.2)';
          ctx.shadowBlur = 4;
          drawCrystal(ctx, f.r);
          ctx.restore();
        } else {
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
          ctx.fillStyle = color;
          if (f.r > 2.4) {
            ctx.shadowColor = 'rgba(8, 127, 131, 0.18)';
            ctx.shadowBlur = 4;
          }
          ctx.fill();
          ctx.shadowBlur = 0;
        }
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [enabled, intensity]);

  if (!enabled) return null;

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-20 h-full w-full"
      aria-hidden="true"
    />
  );
}
