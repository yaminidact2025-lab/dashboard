import { useEffect, useRef } from 'react';
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Activity, AlertTriangle, Bolt, Zap } from 'lucide-react';

export default function EnergyHeroCard({
  telemetry,
  history,
  dailyReferenceKwh,
  energyAlertThresholdKwh,
  isDemo,
  connectionStatus,
  electricityRate,
  currencySymbol,
}) {
  const orbCanvasRef = useRef(null);
  const bgCanvasRef = useRef(null);

  const energyKwh = telemetry.energy_kwh;
  const hasEnergy = typeof energyKwh === 'number';
  const hasLiveWatts = typeof telemetry.ac_power_watts === 'number';
  const totalWatts = hasLiveWatts
    ? Math.round(telemetry.ac_power_watts)
    : hasEnergy
    ? Math.round((energyKwh / Math.max(dailyReferenceKwh, 1)) * 1650)
    : 0;

  const pct = hasEnergy
    ? Math.min(100, (energyKwh / Math.max(dailyReferenceKwh, 0.1)) * 100)
    : 0;
  const rawPct = hasEnergy ? ((energyKwh / Math.max(dailyReferenceKwh, 0.1)) * 100).toFixed(1) : '--';
  const isAlert = hasEnergy && energyKwh >= energyAlertThresholdKwh;

  // Dynamic glow & speed scaling 0..1 based on live power draw
  const intensity = hasEnergy ? Math.min(1, Math.max(0.18, totalWatts / 2200)) : 0;

  // Circular energy orb canvas: orbiting lightning particles + flowing plasma arcs
  useEffect(() => {
    const canvas = orbCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let rafId;
    const size = 232;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const cx = size / 2;
    const cy = size / 2;
    const ringRadius = 86;

    const palette = ['#10b981', '#00f5d4', '#22d3ee', '#8b5cf6', '#38bdf8'];
    const orbiters = Array.from({ length: 28 }, (_, i) => ({
      angle: (i / 28) * Math.PI * 2,
      radiusOffset: (Math.random() - 0.5) * 14,
      speed: (0.012 + Math.random() * 0.018) * (i % 4 === 0 ? -1 : 1),
      size: 1.5 + Math.random() * 2.4,
      color: palette[i % palette.length],
    }));

    const sparks = Array.from({ length: 14 }, () => ({
      angle: Math.random() * Math.PI * 2,
      r: ringRadius + (Math.random() - 0.5) * 10,
      life: Math.random(),
      color: Math.random() > 0.45 ? '#00f5d4' : '#a78bfa',
    }));

    let tick = 0;
    const draw = () => {
      tick += 0.03 + intensity * 0.05;
      ctx.clearRect(0, 0, size, size);

      if (intensity > 0) {
        // Subtle electric lightning arcs crawling along the circular ring
        const arcCount = isAlert ? 4 : Math.max(2, Math.round(intensity * 3.5));
        for (let a = 0; a < arcCount; a++) {
          const startAngle = tick * (0.9 + a * 0.35) + a * 1.9;
          const arcSpan = 0.55 + intensity * 0.55;
          ctx.beginPath();
          const steps = 10;
          for (let s = 0; s <= steps; s++) {
            const frac = s / steps;
            const ang = startAngle + frac * arcSpan;
            const jitter =
              s === 0 || s === steps
                ? 0
                : Math.sin(tick * 12 + s * 2.7 + a * 4) * (2.5 + intensity * 5.2);
            const r = ringRadius + jitter;
            const px = cx + Math.cos(ang) * r;
            const py = cy + Math.sin(ang) * r;
            if (s === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.strokeStyle =
            isAlert && a % 2 === 0
              ? 'rgba(251, 146, 60, 0.92)'
              : a % 2 === 0
              ? 'rgba(0, 245, 212, 0.9)'
              : 'rgba(167, 139, 250, 0.85)';
          ctx.lineWidth = 1.6 + intensity * 1.2;
          ctx.shadowColor = isAlert ? '#f97316' : a % 2 === 0 ? '#00f5d4' : '#8b5cf6';
          ctx.shadowBlur = 10 + intensity * 12;
          ctx.stroke();
          ctx.shadowBlur = 0;
        }

        // Flowing electricity particles orbiting around the circular ring
        for (const p of orbiters) {
          p.angle += p.speed * (0.65 + intensity * 1.85);
          const r = ringRadius + p.radiusOffset + Math.sin(tick * 2 + p.angle * 3) * 2.5;
          const x = cx + Math.cos(p.angle) * r;
          const y = cy + Math.sin(p.angle) * r;

          // Comet tail
          const tailAng = p.angle - Math.sign(p.speed) * (0.12 + intensity * 0.2);
          const tx = cx + Math.cos(tailAng) * r;
          const ty = cy + Math.sin(tailAng) * r;
          const grad = ctx.createLinearGradient(tx, ty, x, y);
          grad.addColorStop(0, 'rgba(0,0,0,0)');
          grad.addColorStop(1, isAlert ? '#fb923c' : p.color);
          ctx.beginPath();
          ctx.moveTo(tx, ty);
          ctx.lineTo(x, y);
          ctx.strokeStyle = grad;
          ctx.lineWidth = p.size;
          ctx.lineCap = 'round';
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(x, y, p.size * 0.72, 0, Math.PI * 2);
          ctx.fillStyle = '#ffffff';
          ctx.shadowColor = isAlert ? '#f97316' : p.color;
          ctx.shadowBlur = 8 + intensity * 10;
          ctx.fill();
          ctx.shadowBlur = 0;
        }

        // Crisp electric micro-sparks radiating outward
        for (const sp of sparks) {
          sp.life += 0.02 + intensity * 0.025;
          if (sp.life > 1) {
            sp.life = 0;
            sp.angle = Math.random() * Math.PI * 2;
            sp.r = ringRadius - 4;
          }
          const dist = sp.r + sp.life * (18 + intensity * 14);
          const sx = cx + Math.cos(sp.angle) * dist;
          const sy = cy + Math.sin(sp.angle) * dist;
          ctx.beginPath();
          ctx.arc(sx, sy, (1 - sp.life) * 2.2, 0, Math.PI * 2);
          ctx.fillStyle = isAlert ? '#fdba74' : sp.color;
          ctx.globalAlpha = (1 - sp.life) * (0.45 + intensity * 0.45);
          ctx.fill();
          ctx.globalAlpha = 1;
        }
      }

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [intensity, isAlert]);

  // Ambient card background energy conduit streams
  useEffect(() => {
    const canvas = bgCanvasRef.current;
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

    const nodes = Array.from({ length: 24 }, (_, i) => ({
      x: Math.random() * (width || 600),
      y: Math.random() * (height || 260),
      vx: (0.4 + Math.random() * 0.9),
      color: i % 3 === 0 ? '#00f5d4' : i % 3 === 1 ? '#38bdf8' : '#a78bfa',
      size: 1.4 + Math.random() * 1.8,
    }));

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      if (intensity > 0) {
        for (const n of nodes) {
          n.x += n.vx * (0.6 + intensity * 2.2);
          if (n.x > width + 20) {
            n.x = -20;
            n.y = Math.random() * height;
          }
          const grad = ctx.createLinearGradient(n.x - 28, n.y, n.x, n.y);
          grad.addColorStop(0, 'rgba(0,0,0,0)');
          grad.addColorStop(1, isAlert ? 'rgba(251,146,60,0.45)' : `${n.color}70`);
          ctx.beginPath();
          ctx.moveTo(n.x - 28, n.y);
          ctx.lineTo(n.x, n.y);
          ctx.strokeStyle = grad;
          ctx.lineWidth = n.size;
          ctx.lineCap = 'round';
          ctx.stroke();
        }
      }
      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [intensity, isAlert]);

  const ringRadius = 78;
  const ringCirc = 2 * Math.PI * ringRadius;
  const ringOffset = ringCirc * (1 - pct / 100);
  const estCost = hasEnergy ? (energyKwh * electricityRate).toFixed(2) : '--';
  const activeMonitoring = isDemo || connectionStatus === 'connected';

  return (
    <section
      className="relative overflow-hidden rounded-3xl border p-5 sm:p-7 transition-all duration-500"
      style={{
        background: isAlert
          ? 'linear-gradient(145deg, rgba(60, 26, 20, 0.9) 0%, rgba(20, 22, 48, 0.94) 55%, rgba(8, 16, 32, 0.96) 100%)'
          : 'linear-gradient(145deg, rgba(11, 56, 68, 0.85) 0%, rgba(14, 34, 62, 0.9) 48%, rgba(22, 18, 52, 0.94) 100%)',
        borderColor: isAlert ? 'rgba(249, 115, 22, 0.5)' : 'rgba(0, 245, 212, 0.34)',
        boxShadow: isAlert
          ? '0 20px 54px -18px rgba(249, 115, 22, 0.5), inset 0 1px 0 rgba(255,255,255,0.12)'
          : `0 20px 54px -18px rgba(0, 245, 212, ${0.26 + intensity * 0.25}), 0 0 60px -28px rgba(139, 92, 246, 0.55), inset 0 1px 0 rgba(255,255,255,0.12)`,
        backdropFilter: 'blur(22px)',
      }}
    >
      {/* Ambient electricity flow canvas */}
      <canvas
        ref={bgCanvasRef}
        className="pointer-events-none absolute inset-0 h-full w-full opacity-60"
        aria-hidden="true"
      />

      {/* Multi-hue Nebula Glows */}
      <div
        className="pointer-events-none absolute -top-24 -left-16 h-64 w-64 rounded-full blur-3xl animate-orb-breathe"
        style={{
          background: 'radial-gradient(circle, rgba(16,185,129,0.34), transparent 70%)',
        }}
      />
      <div
        className="pointer-events-none absolute -bottom-24 -right-12 h-72 w-72 rounded-full blur-3xl animate-orb-breathe"
        style={{
          background: 'radial-gradient(circle, rgba(139,92,246,0.32), rgba(34,211,238,0.16) 45%, transparent 72%)',
          animationDelay: '1.2s',
        }}
      />

      <div className="relative z-10 flex flex-col gap-6">
        {/* Header Row */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-teal-200/85">
              Total Energy Consumption · Holographic Meter
            </p>
            <div className="mt-1 flex flex-wrap items-center gap-2.5">
              <h2 className="text-xl font-bold tracking-tight text-white sm:text-2xl">
                AC Energy Usage
              </h2>
              {isAlert && (
                <span className="inline-flex items-center gap-1 rounded-full border border-orange-400/50 bg-orange-500/22 px-2.5 py-0.5 text-[11px] font-semibold text-orange-100">
                  <AlertTriangle className="h-3 w-3" />
                  High Load Alert
                </span>
              )}
            </div>
          </div>

          <div
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border backdrop-blur-md"
            style={{
              background: isAlert
                ? 'linear-gradient(135deg, rgba(249,115,22,0.28), rgba(239,68,68,0.2))'
                : 'linear-gradient(135deg, rgba(0,245,212,0.22), rgba(139,92,246,0.22))',
              borderColor: isAlert ? 'rgba(251,146,60,0.5)' : 'rgba(45,212,191,0.4)',
              boxShadow: isAlert
                ? '0 0 24px rgba(249,115,22,0.45)'
                : '0 0 24px rgba(0,245,212,0.38)',
            }}
          >
            <Zap className={`h-6 w-6 ${isAlert ? 'text-orange-200' : 'text-teal-200'}`} />
          </div>
        </div>

        {/* Centerpiece: Glowing Circular Energy Ring + Stats + Chart */}
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12 xl:items-center">
          {/* Holographic Circular Energy Orb */}
          <div className="flex flex-col items-center justify-center xl:col-span-4">
            <div className="relative flex h-[232px] w-[232px] items-center justify-center">
              {/* Outer spinning dashed purple/cyan halo */}
              <div
                className="absolute inset-1 rounded-full border border-dashed border-purple-400/35 animate-orb-spin-reverse"
              />
              <div
                className="absolute inset-4 rounded-full border border-teal-300/25 animate-orb-spin"
                style={{
                  background:
                    'radial-gradient(circle, rgba(0,245,212,0.1) 0%, rgba(139,92,246,0.08) 55%, transparent 72%)',
                }}
              />

              {/* Breathing inner plasma glow */}
              <div
                className="absolute h-40 w-40 rounded-full blur-2xl animate-orb-breathe"
                style={{
                  background: isAlert
                    ? 'radial-gradient(circle, rgba(249,115,22,0.45), transparent 70%)'
                    : 'radial-gradient(circle, rgba(0,245,212,0.35), rgba(139,92,246,0.28) 55%, transparent 75%)',
                  opacity: hasEnergy ? 0.55 + intensity * 0.45 : 0.2,
                }}
              />

              {/* SVG Multi-Gradient Progress Ring */}
              <svg viewBox="0 0 200 200" className="absolute h-[200px] w-[200px] -rotate-90">
                <defs>
                  <linearGradient id="energyRingMulti" x1="0%" y1="0%" x2="100%" y2="100%">
                    {isAlert ? (
                      <>
                        <stop offset="0%" stopColor="#fbbf24" />
                        <stop offset="50%" stopColor="#f97316" />
                        <stop offset="100%" stopColor="#a855f7" />
                      </>
                    ) : (
                      <>
                        <stop offset="0%" stopColor="#10b981" />
                        <stop offset="36%" stopColor="#00f5d4" />
                        <stop offset="70%" stopColor="#22d3ee" />
                        <stop offset="100%" stopColor="#a78bfa" />
                      </>
                    )}
                  </linearGradient>
                  <filter id="energyRingGlow" x="-40%" y="-40%" width="180%" height="180%">
                    <feGaussianBlur stdDeviation="4" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>
                <circle
                  cx="100"
                  cy="100"
                  r={ringRadius}
                  fill="rgba(4, 12, 26, 0.72)"
                  stroke="rgba(148, 163, 184, 0.16)"
                  strokeWidth="12"
                />
                <circle
                  cx="100"
                  cy="100"
                  r={ringRadius}
                  fill="none"
                  stroke="url(#energyRingMulti)"
                  strokeWidth="12"
                  strokeLinecap="round"
                  strokeDasharray={ringCirc}
                  strokeDashoffset={ringOffset}
                  filter="url(#energyRingGlow)"
                  style={{ transition: 'stroke-dashoffset 0.75s cubic-bezier(0.22,1,0.36,1)' }}
                />
              </svg>

              {/* Canvas Lightning & Orbiting Electricity Particles */}
              <canvas
                ref={orbCanvasRef}
                className="pointer-events-none absolute inset-0 h-full w-full"
                aria-hidden="true"
              />

              {/* Center Live Readout */}
              <div className="relative z-10 flex flex-col items-center text-center">
                <Zap
                  className={`mb-1 h-4 w-4 ${isAlert ? 'text-orange-300' : 'text-teal-300'}`}
                />
                <div className="flex items-baseline gap-1">
                  <span className="font-mono font-tabular text-3xl font-extrabold tracking-tight text-white">
                    {hasEnergy ? energyKwh.toFixed(2) : '--'}
                  </span>
                  <span className="text-xs font-semibold text-teal-200">kWh</span>
                </div>
                <span className="mt-1 rounded-full border border-white/12 bg-slate-950/75 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-cyan-200">
                  {hasLiveWatts ? `${totalWatts} W` : 'W: N/A'}
                </span>
                <span className="mt-1 text-[10px] font-medium uppercase tracking-widest text-purple-200/80">
                  {hasEnergy ? `${rawPct}% of ref` : 'Offline'}
                </span>
              </div>
            </div>
          </div>

          {/* Right Column: Metrics, Glowing Progress Bar, Live Chart */}
          <div className="flex flex-col gap-4 xl:col-span-8">
            {/* Multi-gradient progress bar */}
            <div className="rounded-2xl border border-white/10 bg-[#050e1c]/65 p-4">
              <div className="mb-2 flex items-center justify-between text-xs">
                <span className="text-teal-100/80">
                  Daily reference: <strong className="text-white">{dailyReferenceKwh} kWh</strong>
                </span>
                <span className="font-mono font-bold bg-gradient-to-r from-emerald-300 via-cyan-300 to-purple-300 bg-clip-text text-transparent">
                  {hasEnergy ? `${rawPct}%` : '--%'}
                </span>
              </div>
              <div className="h-3 w-full overflow-hidden rounded-full bg-slate-950/90 ring-1 ring-white/10">
                <div
                  className="relative h-full rounded-full transition-all duration-700 ease-out"
                  style={{
                    width: `${pct}%`,
                    background: isAlert
                      ? 'linear-gradient(90deg, #fbbf24, #f97316, #a855f7)'
                      : 'linear-gradient(90deg, #10b981, #00f5d4, #22d3ee, #8b5cf6)',
                    boxShadow: isAlert
                      ? '0 0 18px rgba(249, 115, 22, 0.7)'
                      : '0 0 18px rgba(0, 245, 212, 0.65)',
                  }}
                >
                  <div
                    className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent"
                    style={{ animation: 'shimmer 2.1s infinite' }}
                  />
                </div>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    Energy Status
                  </p>
                  <p className="mt-1 text-xs font-bold text-emerald-200">
                    {activeMonitoring ? 'Monitoring Active' : 'Sensor Offline'}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    Monitoring Type
                  </p>
                  <p className="mt-1 text-xs font-bold text-cyan-200">
                    {isDemo ? 'Demo Stream' : 'Real-time'}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    Live Power
                  </p>
                  <p className="mt-1 flex items-center gap-1 font-mono text-xs font-bold text-white">
                    <Activity className="h-3 w-3 text-teal-300" />
                    {hasLiveWatts ? `${totalWatts} W` : 'N/A'}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    Est. Cost
                  </p>
                  <p className="mt-1 flex items-center gap-1 font-mono text-xs font-bold text-purple-200">
                    <Bolt className="h-3 w-3 text-purple-300" />
                    {hasEnergy ? `${currencySymbol}${estCost}` : '--'}
                  </p>
                </div>
              </div>
            </div>

            {/* Glowing Historical Power Graph */}
            <div className="rounded-2xl border border-white/10 bg-[#050e1c]/65 p-3.5">
              <div className="mb-2 flex items-center justify-between px-1">
                <span className="text-xs font-semibold text-teal-100">
                  Live AC Power Flow (W)
                </span>
                <span className="font-mono text-[10px] text-purple-200/80">
                  {history.length} samples {isDemo ? '· Demo' : '· Live'}
                </span>
              </div>
              <div className="h-36 w-full sm:h-40">
                {history.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={history} margin={{ top: 6, right: 6, left: -24, bottom: 0 }}>
                      <defs>
                        <linearGradient id="energyLineStroke" x1="0" y1="0" x2="1" y2="0">
                          <stop offset="0%" stopColor="#10b981" />
                          <stop offset="45%" stopColor="#00f5d4" />
                          <stop offset="100%" stopColor="#a78bfa" />
                        </linearGradient>
                        <linearGradient id="energyAreaGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop
                            offset="5%"
                            stopColor={isAlert ? '#f97316' : '#00f5d4'}
                            stopOpacity={0.5}
                          />
                          <stop
                            offset="65%"
                            stopColor="#8b5cf6"
                            stopOpacity={0.14}
                          />
                          <stop offset="95%" stopColor="#00f5d4" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <XAxis
                        dataKey="label"
                        tick={{ fill: '#7ea2ad', fontSize: 10 }}
                        axisLine={false}
                        tickLine={false}
                        minTickGap={24}
                      />
                      <YAxis
                        tick={{ fill: '#7ea2ad', fontSize: 10 }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'rgba(7, 16, 32, 0.95)',
                          borderColor: 'rgba(0, 245, 212, 0.45)',
                          borderRadius: '10px',
                          fontSize: '12px',
                          color: '#f1f5f9',
                        }}
                        formatter={(value) => [`${value} W`, 'AC Power']}
                      />
                      <Area
                        type="monotone"
                        dataKey="power_watts"
                        stroke={isAlert ? '#fb923c' : 'url(#energyLineStroke)'}
                        strokeWidth={2.6}
                        fillOpacity={1}
                        fill="url(#energyAreaGrad)"
                        isAnimationActive={false}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex h-full items-center justify-center text-xs text-slate-400">
                    Waiting for live sensor telemetry points...
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
