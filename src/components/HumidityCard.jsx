import { useEffect, useRef } from 'react';
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  Droplets,
  Minus,
} from 'lucide-react';
import { Area, AreaChart, ResponsiveContainer } from 'recharts';
import { computeTrend, getHumidityState } from '../utils/climateState';

export default function HumidityCard({ telemetry, history }) {
  const canvasRef = useRef(null);
  const orbCanvasRef = useRef(null);
  const humidity = telemetry.humidity;
  const hasHumidity = typeof humidity === 'number';
  const state = getHumidityState(humidity);
  const trend = computeTrend(history, 'humidity');
  const pct = hasHumidity ? Math.max(0, Math.min(100, humidity)) : 0;

  // Ambient card floating bubbles & mist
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

    const dropletCount =
      state.key === 'dry'
        ? 10
        : state.key === 'light'
        ? 20
        : state.key === 'moderate'
        ? 30
        : state.key === 'humid'
        ? 44
        : state.key === 'critical'
        ? 62
        : 0;

    const droplets = Array.from({ length: dropletCount }, () => ({
      x: Math.random() * (width || 300),
      y: Math.random() * (height || 260),
      r: 2 + Math.random() * (state.key === 'critical' ? 4 : 3.2),
      speed: 0.25 + Math.random() * (state.key === 'critical' ? 1.8 : 0.7),
      alpha: 0.2 + Math.random() * 0.45,
      wobble: Math.random() * Math.PI * 2,
    }));

    let t = 0;
    const render = () => {
      t += 0.025;
      ctx.clearRect(0, 0, width, height);

      if (state.key === 'humid' || state.key === 'critical') {
        const mistGrad = ctx.createLinearGradient(0, height * 0.52, 0, height);
        mistGrad.addColorStop(0, 'rgba(14, 165, 233, 0)');
        mistGrad.addColorStop(
          1,
          state.key === 'critical' ? 'rgba(37, 99, 235, 0.28)' : 'rgba(6, 182, 212, 0.2)'
        );
        ctx.fillStyle = mistGrad;
        ctx.fillRect(0, height * 0.52, width, height * 0.48);
      }

      for (const d of droplets) {
        if (state.key === 'critical') {
          d.y += d.speed * 1.4;
          d.x += Math.sin(t + d.wobble) * 0.4;
          if (d.y > height + 12) {
            d.y = -12;
            d.x = Math.random() * width;
          }
        } else {
          d.y -= d.speed * 0.45;
          d.x += Math.sin(t * 0.9 + d.wobble) * 0.6;
          if (d.y < -12) {
            d.y = height + 12;
            d.x = Math.random() * width;
          }
        }

        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(56, 189, 248, ${d.alpha * 0.55})`;
        ctx.strokeStyle = `rgba(186, 230, 253, ${d.alpha * 0.85})`;
        ctx.lineWidth = 0.8;
        ctx.fill();
        ctx.stroke();
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [state.key]);

  // Orbiting water droplets around the circular Water World gauge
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
    const count = hasHumidity ? Math.max(8, Math.round((pct / 100) * 18)) : 0;
    const orbiters = Array.from({ length: count }, (_, i) => ({
      angle: (i / Math.max(count, 1)) * Math.PI * 2,
      r: 74 + (i % 3) * 5,
      speed: 0.012 + (i % 3) * 0.004,
      size: 2 + (i % 3) * 0.9,
    }));

    const draw = () => {
      ctx.clearRect(0, 0, size, size);
      for (const p of orbiters) {
        p.angle += p.speed * (state.key === 'critical' ? 1.8 : 1);
        const x = cx + Math.cos(p.angle) * p.r;
        const y = cy + Math.sin(p.angle) * p.r;

        // Teardrop orbiter pointing along orbit tangent
        ctx.beginPath();
        ctx.arc(x, y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = state.key === 'critical' ? '#60a5fa' : '#38bdf8';
        ctx.shadowColor = '#0ea5e9';
        ctx.shadowBlur = 10;
        ctx.fill();
        ctx.shadowBlur = 0;

        // Highlight glint
        ctx.beginPath();
        ctx.arc(x - p.size * 0.3, y - p.size * 0.3, p.size * 0.32, 0, Math.PI * 2);
        ctx.fillStyle = '#e0f2fe';
        ctx.fill();
      }
      rafId = requestAnimationFrame(draw);
    };
    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [hasHumidity, pct, state.key]);

  const TrendIcon =
    trend === 'rising' ? ArrowUpRight : trend === 'falling' ? ArrowDownRight : Minus;
  const radius = 60;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - pct / 100);

  return (
    <section
      className="glass-card rounded-3xl p-5 overflow-hidden transition-all duration-500 flex flex-col justify-between gap-4"
      style={{
        borderColor:
          state.key === 'critical'
            ? 'rgba(59, 130, 246, 0.6)'
            : 'rgba(56, 189, 248, 0.38)',
        boxShadow: `0 16px 44px -16px ${state.glow}, inset 0 1px 0 rgba(255,255,255,0.1)`,
      }}
    >
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            state.key === 'critical'
              ? 'radial-gradient(circle at 50% 42%, rgba(37,99,235,0.3), rgba(6,182,212,0.12) 60%, transparent 80%)'
              : 'radial-gradient(circle at 50% 42%, rgba(14,165,233,0.22), rgba(34,211,238,0.08) 60%, transparent 82%)',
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
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-sky-400/40 bg-sky-500/18 text-sky-200 shadow-[0_0_18px_rgba(14,165,233,0.35)]">
              <Droplets className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-sky-200/75">
                Water World Orb
              </p>
              <h3 className="text-sm font-bold text-white">SHT31 Humidity</h3>
            </div>
          </div>

          <span
            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${state.badgeClass}`}
          >
            {state.shortLabel}
          </span>
        </div>

        {/* Glowing Blue Circular Water World Gauge */}
        <div className="flex flex-col items-center justify-center py-1">
          <div className="relative flex h-[186px] w-[186px] items-center justify-center">
            {/* Expanding water ripples */}
            {hasHumidity && (
              <>
                <div className="absolute h-28 w-28 rounded-full border border-sky-400/40 animate-ripple-expand" />
                <div
                  className="absolute h-28 w-28 rounded-full border border-cyan-300/35 animate-ripple-expand"
                  style={{ animationDelay: '1.4s' }}
                />
              </>
            )}

            {/* Rotating outer dashed halo */}
            <div className="absolute inset-0 rounded-full border border-dashed border-sky-400/35 animate-orb-spin" />

            {/* Orbiting water droplets canvas */}
            <canvas
              ref={orbCanvasRef}
              className="pointer-events-none absolute inset-0 h-full w-full"
              aria-hidden="true"
            />

            {/* Liquid Filled Inner Glass Sphere */}
            <div className="absolute h-[108px] w-[108px] overflow-hidden rounded-full border border-sky-300/25 bg-[#041022]/85 shadow-[inset_0_0_24px_rgba(14,165,233,0.28)]">
              <div
                className="absolute inset-x-0 bottom-0 transition-all duration-700 ease-out"
                style={{
                  height: `${pct}%`,
                  background:
                    state.key === 'critical'
                      ? 'linear-gradient(180deg, rgba(56,189,248,0.58), rgba(37,99,235,0.75))'
                      : 'linear-gradient(180deg, rgba(103,232,249,0.42), rgba(2,132,199,0.62))',
                }}
              >
                <div className="absolute -top-1.5 inset-x-0 h-3 rounded-full bg-cyan-200/40 blur-[2px] animate-orb-breathe" />
              </div>
            </div>

            {/* SVG Circular Progress Ring */}
            <svg viewBox="0 0 156 156" className="relative h-[156px] w-[156px] -rotate-90">
              <defs>
                <linearGradient id="humOrbGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#67e8f9" />
                  <stop offset="50%" stopColor="#0ea5e9" />
                  <stop offset="100%" stopColor="#3b82f6" />
                </linearGradient>
                <filter id="humOrbGlow" x="-40%" y="-40%" width="180%" height="180%">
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
                fill="none"
                stroke="rgba(255, 255, 255, 0.08)"
                strokeWidth="10"
              />
              <circle
                cx="78"
                cy="78"
                r={radius}
                fill="none"
                stroke="url(#humOrbGrad)"
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                filter="url(#humOrbGlow)"
                style={{ transition: 'stroke-dashoffset 0.7s cubic-bezier(0.22,1,0.36,1)' }}
              />
            </svg>

            {/* Center Humidity Percentage */}
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="font-mono font-tabular text-3xl font-extrabold text-white drop-shadow-[0_2px_10px_rgba(4,9,22,0.9)]">
                {hasHumidity ? Math.round(humidity) : '--'}
                <span className="text-base text-cyan-200">%</span>
              </span>
              <span className="mt-0.5 flex items-center gap-0.5 text-[10px] font-semibold uppercase tracking-wider text-sky-100">
                <TrendIcon className="h-3 w-3" />
                {trend}
              </span>
              <span className="mt-0.5 text-[9px] uppercase tracking-widest text-sky-200/75">
                Relative RH
              </span>
            </div>
          </div>
        </div>

        {/* Mini Sparkline */}
        <div className="rounded-xl border border-white/8 bg-slate-950/45 p-2.5">
          <div className="mb-1 flex items-center justify-between text-[10px]">
            <span className="font-semibold text-sky-100">{state.label}</span>
            <span className="text-slate-400">SHT31</span>
          </div>
          <div className="h-10 w-full">
            {history.length > 2 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={history.slice(-14)}>
                  <defs>
                    <linearGradient id="humSpark" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.5} />
                      <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <Area
                    type="monotone"
                    dataKey="humidity"
                    stroke="#38bdf8"
                    strokeWidth={2}
                    fill="url(#humSpark)"
                    isAnimationActive={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-[10px] text-slate-500">
                Waiting for trend...
              </div>
            )}
          </div>
        </div>

        {state.warning && state.warningText && (
          <div className="flex items-center gap-2 rounded-xl border border-blue-400/45 bg-blue-500/20 px-3 py-2 text-[11px] font-medium text-blue-100">
            <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-cyan-300" />
            <span>{state.warningText}</span>
          </div>
        )}
      </div>
    </section>
  );
}
