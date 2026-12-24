import { useEffect, useRef } from 'react';
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  Minus,
  Snowflake,
  Thermometer,
} from 'lucide-react';
import { Area, AreaChart, ResponsiveContainer } from 'recharts';
import { computeTrend, getTemperatureState } from '../utils/climateState';

export default function TemperatureCard({ telemetry, history }) {
  const canvasRef = useRef(null);
  const orbCanvasRef = useRef(null);
  const temp = telemetry.temperature;
  const state = getTemperatureState(temp);
  const trend = computeTrend(history, 'temperature');
  const hasTemp = typeof temp === 'number';

  // Background ambient weather canvas (snowflakes / cool cyan breeze / orange heat waves)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let rafId;
    let width = 0;
    let height = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, width * dpr);
      canvas.height = Math.max(1, height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const count =
      state.key === 'cold'
        ? 46
        : state.key === 'hot'
        ? 54
        : state.key === 'warm'
        ? 40
        : state.key === 'cool'
        ? 30
        : state.key === 'comfort'
        ? 26
        : 0;

    const particles = Array.from({ length: count }, () => ({
      x: Math.random() * (width || 300),
      y: Math.random() * (height || 260),
      r: 1.4 + Math.random() * 2.8,
      speed: 0.4 + Math.random() * 0.9,
      alpha: 0.28 + Math.random() * 0.52,
      wobble: Math.random() * Math.PI * 2,
    }));

    let tick = 0;
    const draw = () => {
      tick += 0.028;
      ctx.clearRect(0, 0, width, height);

      if (state.key === 'cold') {
        for (const p of particles) {
          p.y += p.speed * 1.15;
          p.x += Math.sin(tick * 1.2 + p.wobble) * 0.55;
          if (p.y > height + 8) {
            p.y = -8;
            p.x = Math.random() * width;
          }
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * 0.85, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(186, 230, 253, ${p.alpha})`;
          ctx.shadowColor = '#38bdf8';
          ctx.shadowBlur = 7;
          ctx.fill();
          ctx.shadowBlur = 0;
        }
      } else if (state.key === 'cool') {
        for (const p of particles) {
          p.x += p.speed * 1.45;
          p.y += Math.sin(tick + p.wobble) * 0.35;
          if (p.x > width + 16) {
            p.x = -16;
            p.y = Math.random() * height;
          }
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * 0.8, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(103, 232, 249, ${p.alpha})`;
          ctx.shadowColor = '#22d3ee';
          ctx.shadowBlur = 6;
          ctx.fill();
          ctx.shadowBlur = 0;
        }
      } else if (state.key === 'comfort') {
        for (const p of particles) {
          p.y -= p.speed * 0.4;
          p.x += Math.sin(tick * 0.9 + p.wobble) * 0.5;
          if (p.y < -10) {
            p.y = height + 10;
            p.x = Math.random() * width;
          }
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * 0.9, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(251, 191, 36, ${p.alpha * 0.78})`;
          ctx.shadowColor = '#f59e0b';
          ctx.shadowBlur = 9;
          ctx.fill();
          ctx.shadowBlur = 0;
        }
      } else if (state.key === 'warm' || state.key === 'hot') {
        const waveCount = state.key === 'hot' ? 4 : 3;
        for (let w = 0; w < waveCount; w++) {
          ctx.beginPath();
          const baseY = height * (0.28 + w * 0.22);
          for (let x = 0; x <= width; x += 14) {
            const wy =
              baseY + Math.sin(x * 0.032 + tick * (state.key === 'hot' ? 2.5 : 1.6) + w) * 6;
            if (x === 0) ctx.moveTo(x, wy);
            else ctx.lineTo(x, wy);
          }
          ctx.strokeStyle =
            state.key === 'hot'
              ? `rgba(255, 85, 0, ${0.26 + w * 0.04})`
              : `rgba(249, 115, 22, ${0.2 + w * 0.04})`;
          ctx.lineWidth = state.key === 'hot' ? 2.2 : 1.6;
          ctx.stroke();
        }

        for (const p of particles) {
          p.y -= p.speed * (state.key === 'hot' ? 2.1 : 1.3);
          p.x += Math.sin(tick * 1.4 + p.wobble) * 0.75;
          if (p.y < -10) {
            p.y = height + 10;
            p.x = Math.random() * width;
          }
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle =
            state.key === 'hot'
              ? `rgba(255, 110, 40, ${p.alpha})`
              : `rgba(251, 146, 60, ${p.alpha})`;
          ctx.shadowColor = state.key === 'hot' ? '#ef4444' : '#f97316';
          ctx.shadowBlur = state.key === 'hot' ? 14 : 10;
          ctx.fill();
          ctx.shadowBlur = 0;
        }
      }

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [state.key]);

  // Orbiting glowing particles around the 3D Climate Orb
  useEffect(() => {
    const canvas = orbCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let rafId;
    const size = 186;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const cx = size / 2;
    const cy = size / 2;
    const orbitColor =
      state.key === 'cold'
        ? '#38bdf8'
        : state.key === 'cool'
        ? '#22d3ee'
        : state.key === 'hot'
        ? '#ef4444'
        : '#fb923c';

    const orbiters = Array.from({ length: 18 }, (_, i) => ({
      angle: (i / 18) * Math.PI * 2,
      r: 72 + (i % 3) * 6,
      speed: (0.011 + (i % 4) * 0.004) * (i % 2 === 0 ? 1 : -1),
      size: 1.5 + (i % 3) * 0.9,
      gold: i % 2 === 0,
    }));

    const draw = () => {
      ctx.clearRect(0, 0, size, size);
      if (hasTemp) {
        for (const p of orbiters) {
          p.angle += p.speed * (state.key === 'hot' ? 1.8 : 1);
          const x = cx + Math.cos(p.angle) * p.r;
          const y = cy + Math.sin(p.angle) * p.r;
          const color =
            state.key === 'cold' || state.key === 'cool'
              ? p.gold
                ? '#bae6fd'
                : orbitColor
              : p.gold
              ? '#fbbf24'
              : orbitColor;
          ctx.beginPath();
          ctx.arc(x, y, p.size, 0, Math.PI * 2);
          ctx.fillStyle = color;
          ctx.shadowColor = color;
          ctx.shadowBlur = 10;
          ctx.fill();
          ctx.shadowBlur = 0;
        }
      }
      rafId = requestAnimationFrame(draw);
    };
    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [state.key, hasTemp]);

  const pct = hasTemp ? Math.max(0, Math.min(1, (temp - 10) / 35)) : 0;
  const radius = 60;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - pct * 0.78);
  const TrendIcon =
    trend === 'rising' ? ArrowUpRight : trend === 'falling' ? ArrowDownRight : Minus;

  return (
    <section
      className="glass-card rounded-3xl p-5 overflow-hidden transition-all duration-500 flex flex-col justify-between gap-4"
      style={{
        borderColor:
          state.key === 'hot'
            ? 'rgba(239, 68, 68, 0.58)'
            : state.key === 'cold'
            ? 'rgba(56, 189, 248, 0.5)'
            : 'rgba(251, 146, 60, 0.45)',
        boxShadow: `0 16px 44px -16px ${state.glow}, inset 0 1px 0 rgba(255,255,255,0.1)`,
      }}
    >
      {/* Dynamic tinted backdrop */}
      <div
        className="pointer-events-none absolute inset-0 transition-all duration-700"
        style={{
          background:
            state.key === 'cold'
              ? 'radial-gradient(circle at 50% 42%, rgba(56,189,248,0.24), rgba(10,18,36,0.1) 62%, transparent 80%)'
              : state.key === 'cool'
              ? 'radial-gradient(circle at 50% 42%, rgba(34,211,238,0.2), rgba(249,115,22,0.1) 65%, transparent 82%)'
              : state.key === 'hot'
              ? 'radial-gradient(circle at 50% 42%, rgba(239,68,68,0.32), rgba(249,115,22,0.2) 52%, transparent 80%)'
              : 'radial-gradient(circle at 50% 42%, rgba(251,146,60,0.26), rgba(245,158,11,0.1) 58%, transparent 82%)',
        }}
      />

      <canvas
        ref={canvasRef}
        className="pointer-events-none absolute inset-0 h-full w-full"
        aria-hidden="true"
      />

      <div className="relative z-10 flex h-full flex-col justify-between gap-3">
        {/* Header */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div
              className="flex h-10 w-10 items-center justify-center rounded-xl border shadow-[0_0_18px_rgba(249,115,22,0.35)]"
              style={{
                borderColor: state.key === 'cold' ? 'rgba(56,189,248,0.45)' : 'rgba(251,146,60,0.48)',
                background: state.key === 'cold' ? 'rgba(14,165,233,0.18)' : 'rgba(249,115,22,0.2)',
              }}
            >
              {state.key === 'cold' ? (
                <Snowflake className="h-5 w-5 text-sky-200" />
              ) : (
                <Thermometer className="h-5 w-5 text-amber-200" />
              )}
            </div>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-orange-200/75">
                Temperature Orb
              </p>
              <h3 className="text-sm font-bold text-white">SHT31 Climate</h3>
            </div>
          </div>

          <span
            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${state.badgeClass}`}
          >
            {state.shortLabel}
          </span>
        </div>

        {/* 3D Holographic Circular Climate Orb */}
        <div className="flex flex-col items-center justify-center py-1">
          <div className="relative flex h-[186px] w-[186px] items-center justify-center">
            {/* Rotating outer holographic rings */}
            <div
              className="absolute inset-0 rounded-full border border-dashed animate-orb-spin-reverse"
              style={{
                borderColor:
                  state.key === 'cold'
                    ? 'rgba(56,189,248,0.45)'
                    : state.key === 'cool'
                    ? 'rgba(34,211,238,0.4)'
                    : 'rgba(251,191,36,0.45)',
              }}
            />
            <div
              className="absolute inset-3 rounded-full border animate-orb-spin"
              style={{
                borderColor:
                  state.key === 'hot' ? 'rgba(239,68,68,0.45)' : 'rgba(251,146,60,0.35)',
              }}
            />
            {/* Inner pulsing glow sphere */}
            <div
              className="absolute h-28 w-28 rounded-full blur-xl animate-orb-breathe"
              style={{
                background:
                  state.key === 'cold'
                    ? 'radial-gradient(circle, rgba(56,189,248,0.45), transparent 70%)'
                    : state.key === 'hot'
                    ? 'radial-gradient(circle, rgba(239,68,68,0.52), rgba(249,115,22,0.3) 55%, transparent 75%)'
                    : 'radial-gradient(circle, rgba(251,191,36,0.35), rgba(249,115,22,0.28) 55%, transparent 75%)',
              }}
            />

            {/* Orbiting particles canvas */}
            <canvas
              ref={orbCanvasRef}
              className="pointer-events-none absolute inset-0 h-full w-full"
              aria-hidden="true"
            />

            {/* Main SVG Gauge Ring */}
            <svg viewBox="0 0 156 156" className="relative h-[156px] w-[156px] -rotate-[230deg]">
              <defs>
                <linearGradient id="tempOrbGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  {state.key === 'cold' ? (
                    <>
                      <stop offset="0%" stopColor="#bae6fd" />
                      <stop offset="50%" stopColor="#38bdf8" />
                      <stop offset="100%" stopColor="#0284c7" />
                    </>
                  ) : state.key === 'cool' ? (
                    <>
                      <stop offset="0%" stopColor="#67e8f9" />
                      <stop offset="55%" stopColor="#fbbf24" />
                      <stop offset="100%" stopColor="#f97316" />
                    </>
                  ) : state.key === 'hot' ? (
                    <>
                      <stop offset="0%" stopColor="#fbbf24" />
                      <stop offset="45%" stopColor="#f97316" />
                      <stop offset="100%" stopColor="#ef4444" />
                    </>
                  ) : (
                    <>
                      <stop offset="0%" stopColor="#fde047" />
                      <stop offset="50%" stopColor="#fb923c" />
                      <stop offset="100%" stopColor="#ea580c" />
                    </>
                  )}
                </linearGradient>
                <filter id="tempOrbGlow" x="-40%" y="-40%" width="180%" height="180%">
                  <feGaussianBlur stdDeviation="3.5" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>
              <circle
                cx="78"
                cy="78"
                r={radius}
                fill="rgba(10, 14, 28, 0.78)"
                stroke="rgba(255, 255, 255, 0.08)"
                strokeWidth="10"
                strokeDasharray={`${circumference * 0.78} ${circumference}`}
                strokeLinecap="round"
              />
              <circle
                cx="78"
                cy="78"
                r={radius}
                fill="none"
                stroke="url(#tempOrbGrad)"
                strokeWidth="10"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                strokeLinecap="round"
                filter="url(#tempOrbGlow)"
                style={{ transition: 'stroke-dashoffset 0.7s cubic-bezier(0.22,1,0.36,1)' }}
              />
            </svg>

            {/* Center Temperature Readout */}
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="font-mono font-tabular text-3xl font-extrabold text-white">
                {hasTemp ? temp.toFixed(1) : '--'}
                <span className="text-base text-amber-300">°C</span>
              </span>
              <span className="mt-0.5 flex items-center gap-0.5 text-[10px] font-semibold uppercase tracking-wider text-orange-200">
                <TrendIcon className="h-3 w-3" />
                {trend}
              </span>
              <span className="mt-0.5 text-[9px] uppercase tracking-widest text-slate-400">
                Room Temp
              </span>
            </div>
          </div>
        </div>

        {/* Mini Sparkline & Description */}
        <div className="rounded-xl border border-white/8 bg-slate-950/45 p-2.5">
          <div className="mb-1 flex items-center justify-between text-[10px]">
            <span className="font-semibold text-orange-100">{state.label}</span>
            <span className="text-slate-400">SHT31</span>
          </div>
          <div className="h-10 w-full">
            {history.length > 2 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={history.slice(-14)}>
                  <defs>
                    <linearGradient id="tempSpark" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#fb923c" stopOpacity={0.5} />
                      <stop offset="95%" stopColor="#fbbf24" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <Area
                    type="monotone"
                    dataKey="temperature"
                    stroke="#fbbf24"
                    strokeWidth={2}
                    fill="url(#tempSpark)"
                    isAnimationActive={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-[10px] text-slate-500">
                Collecting trend...
              </div>
            )}
          </div>
        </div>

        {state.warning && state.warningText && (
          <div className="flex items-center gap-2 rounded-xl border border-orange-400/45 bg-orange-500/20 px-3 py-2 text-[11px] font-medium text-orange-100">
            <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-orange-300" />
            <span>{state.warningText}</span>
          </div>
        )}
      </div>
    </section>
  );
}
