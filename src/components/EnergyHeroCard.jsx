import { useEffect, useRef } from 'react';
import { Activity, AlertTriangle, Bolt, Zap } from 'lucide-react';

export default function EnergyHeroCard({
  telemetry,
  dailyReferenceKwh,
  energyAlertThresholdKwh,
  isDemo,
  connectionStatus,
  electricityRate,
  currencySymbol,
}) {
  const orbCanvasRef = useRef(null);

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
    const ringRadius = 70;

    const palette = ['#FFFFFF', '#DDF5F1', '#D1E9E5', '#99f6e4', '#DDF5F1'];
    const orbiters = Array.from({ length: 22 }, (_, i) => ({
      angle: (i / 22) * Math.PI * 2,
      radiusOffset: (Math.random() - 0.5) * 11,
      speed: (0.012 + Math.random() * 0.018) * (i % 4 === 0 ? -1 : 1),
      size: 1.4 + Math.random() * 2.1,
      color: palette[i % palette.length],
    }));

    const sparks = Array.from({ length: 10 }, () => ({
      angle: Math.random() * Math.PI * 2,
      r: ringRadius + (Math.random() - 0.5) * 8,
      life: Math.random(),
      color: Math.random() > 0.45 ? '#DDF5F1' : '#FFFFFF',
    }));

    let tick = 0;
    const draw = () => {
      tick += 0.03 + intensity * 0.05;
      ctx.clearRect(0, 0, size, size);

      if (intensity > 0) {
        const arcCount = isAlert ? 4 : Math.max(2, Math.round(intensity * 3));
        for (let a = 0; a < arcCount; a++) {
          const startAngle = tick * (0.9 + a * 0.35) + a * 1.9;
          const arcSpan = 0.55 + intensity * 0.5;
          ctx.beginPath();
          const steps = 9;
          for (let s = 0; s <= steps; s++) {
            const frac = s / steps;
            const ang = startAngle + frac * arcSpan;
            const jitter =
              s === 0 || s === steps
                ? 0
                : Math.sin(tick * 12 + s * 2.7 + a * 4) * (2 + intensity * 4.5);
            const r = ringRadius + jitter;
            const px = cx + Math.cos(ang) * r;
            const py = cy + Math.sin(ang) * r;
            if (s === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.strokeStyle =
            isAlert && a % 2 === 0
              ? 'rgba(254, 215, 170, 0.95)'
              : a % 2 === 0
              ? 'rgba(255, 255, 255, 0.92)'
              : 'rgba(221, 245, 241, 0.9)';
          ctx.lineWidth = 1.5 + intensity * 1.1;
          ctx.shadowColor = isAlert ? '#fdba74' : '#ffffff';
          ctx.shadowBlur = 8 + intensity * 10;
          ctx.stroke();
          ctx.shadowBlur = 0;
        }

        for (const p of orbiters) {
          p.angle += p.speed * (0.65 + intensity * 1.85);
          const r = ringRadius + p.radiusOffset + Math.sin(tick * 2 + p.angle * 3) * 2;
          const x = cx + Math.cos(p.angle) * r;
          const y = cy + Math.sin(p.angle) * r;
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
          ctx.arc(x, y, p.size * 0.7, 0, Math.PI * 2);
          ctx.fillStyle = '#FFFFFF';
          ctx.shadowColor = isAlert ? '#f97316' : p.color;
          ctx.shadowBlur = 7 + intensity * 8;
          ctx.fill();
          ctx.shadowBlur = 0;
        }

        for (const sp of sparks) {
          sp.life += 0.02 + intensity * 0.025;
          if (sp.life > 1) {
            sp.life = 0;
            sp.angle = Math.random() * Math.PI * 2;
            sp.r = ringRadius - 3;
          }
          const dist = sp.r + sp.life * (14 + intensity * 11);
          const sx = cx + Math.cos(sp.angle) * dist;
          const sy = cy + Math.sin(sp.angle) * dist;
          ctx.beginPath();
          ctx.arc(sx, sy, (1 - sp.life) * 2, 0, Math.PI * 2);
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

  const ringRadius = 62;
  const ringCirc = 2 * Math.PI * ringRadius;
  const ringOffset = ringCirc * (1 - pct / 100);
  const estCost = hasEnergy ? (energyKwh * electricityRate).toFixed(2) : '--';
  const activeMonitoring = isDemo || connectionStatus === 'connected';

  return (
    <section
      className="relative overflow-hidden rounded-3xl border p-5 transition-all duration-500 h-full flex flex-col justify-between gap-4"
      style={{
        background: isAlert
          ? 'linear-gradient(135deg, #9a3412 0%, #c2410c 45%, #066669 100%)'
          : 'linear-gradient(135deg, #066669 0%, #087F83 60%, #087F83 100%)',
        borderColor: isAlert ? 'rgba(251, 146, 60, 0.55)' : '#066669',
        boxShadow: isAlert
          ? '0 18px 40px -18px rgba(194, 65, 12, 0.42)'
          : '0 18px 40px -18px rgba(8, 127, 131, 0.36)',
      }}
    >
      <div
        className="pointer-events-none absolute -top-20 -right-12 h-52 w-52 rounded-full blur-3xl animate-orb-breathe"
        style={{
          background: 'radial-gradient(circle, rgba(255,255,255,0.2), rgba(221,245,241,0.12) 55%, transparent 75%)',
        }}
      />

      <div className="relative z-10 flex h-full flex-col justify-between gap-4">
        {/* Header */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/25 bg-white/15 backdrop-blur-sm">
              <Zap className={`h-5 w-5 ${isAlert ? 'text-orange-200' : 'text-[#FFFFFF]'}`} />
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#DDF5F1]/85">
                Energy Consumption
              </p>
              <h3 className="text-sm font-bold text-[#FFFFFF]">AC Energy Usage</h3>
            </div>
          </div>

          <span
            className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
              isAlert
                ? 'border-orange-300/60 bg-orange-500/25 text-orange-100'
                : activeMonitoring
                ? 'border-white/30 bg-white/15 text-[#FFFFFF]'
                : 'border-rose-300/50 bg-rose-500/25 text-rose-100'
            }`}
          >
            {isAlert ? (
              <span className="inline-flex items-center gap-1">
                <AlertTriangle className="h-3 w-3" /> High
              </span>
            ) : activeMonitoring ? (
              isDemo ? 'Demo' : 'Live'
            ) : (
              'Offline'
            )}
          </span>
        </div>

        {/* Center Circular Energy Ring */}
        <div className="flex flex-col items-center justify-center py-1">
          <div className="relative flex h-[186px] w-[186px] items-center justify-center">
            <div className="absolute inset-0 rounded-full border border-dashed border-white/35 animate-orb-spin-reverse" />
            <div
              className="absolute inset-3 rounded-full border border-[#DDF5F1]/30 animate-orb-spin"
              style={{
                background:
                  'radial-gradient(circle, rgba(255,255,255,0.12) 0%, rgba(221,245,241,0.06) 55%, transparent 72%)',
              }}
            />

            <svg viewBox="0 0 156 156" className="absolute h-[156px] w-[156px] -rotate-90">
              <defs>
                <linearGradient id="energyRingMulti" x1="0%" y1="0%" x2="100%" y2="100%">
                  {isAlert ? (
                    <>
                      <stop offset="0%" stopColor="#fef08a" />
                      <stop offset="50%" stopColor="#fb923c" />
                      <stop offset="100%" stopColor="#ef4444" />
                    </>
                  ) : (
                    <>
                      <stop offset="0%" stopColor="#FFFFFF" />
                      <stop offset="50%" stopColor="#DDF5F1" />
                      <stop offset="100%" stopColor="#D1E9E5" />
                    </>
                  )}
                </linearGradient>
              </defs>
              <circle
                cx="78"
                cy="78"
                r={ringRadius}
                fill="rgba(6, 102, 105, 0.52)"
                stroke="rgba(221, 245, 241, 0.3)"
                strokeWidth="10"
              />
              <circle
                cx="78"
                cy="78"
                r={ringRadius}
                fill="none"
                stroke="url(#energyRingMulti)"
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={ringCirc}
                strokeDashoffset={ringOffset}
                style={{ transition: 'stroke-dashoffset 0.75s cubic-bezier(0.22,1,0.36,1)' }}
              />
            </svg>

            <canvas
              ref={orbCanvasRef}
              className="pointer-events-none absolute inset-0 h-full w-full"
              aria-hidden="true"
            />

            <div className="relative z-10 flex flex-col items-center text-center">
              <span className="font-mono font-tabular text-2xl font-extrabold tracking-tight text-[#FFFFFF]">
                {hasEnergy ? energyKwh.toFixed(2) : '--'}
                <span className="ml-0.5 text-xs font-semibold text-[#DDF5F1]">kWh</span>
              </span>
              <span className="mt-1 rounded-full border border-white/25 bg-[#066669]/75 px-2 py-0.5 font-mono text-[10px] font-semibold text-[#FFFFFF]">
                {hasLiveWatts ? `${totalWatts} W` : 'W: N/A'}
              </span>
              <span className="mt-1 text-[9px] font-semibold uppercase tracking-widest text-[#DDF5F1]/85">
                {hasEnergy ? `${rawPct}% of ref` : 'Offline'}
              </span>
            </div>
          </div>
        </div>

        {/* Bottom Progress & Compact Stats */}
        <div className="flex flex-col gap-2.5">
          <div className="rounded-xl border border-white/20 bg-white/10 px-3.5 py-2.5 backdrop-blur-sm">
            <div className="mb-1.5 flex items-center justify-between text-[11px]">
              <span className="text-[#DDF5F1]">Ref: {dailyReferenceKwh} kWh</span>
              <span className="font-mono font-bold text-[#FFFFFF]">
                {hasEnergy ? `${rawPct}%` : '--%'}
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-[#066669]/65 ring-1 ring-white/20">
              <div
                className="relative h-full rounded-full transition-all duration-700 ease-out"
                style={{
                  width: `${pct}%`,
                  background: isAlert
                    ? 'linear-gradient(90deg, #fde68a, #fb923c, #ef4444)'
                    : 'linear-gradient(90deg, #FFFFFF, #DDF5F1, #D1E9E5)',
                }}
              >
                <div
                  className="absolute inset-0 bg-gradient-to-r from-transparent via-white/60 to-transparent"
                  style={{ animation: 'shimmer 2.1s infinite' }}
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-xl border border-white/18 bg-[#066669]/45 px-3 py-2 text-center">
              <p className="text-[9px] font-bold uppercase tracking-wider text-[#DDF5F1]/80">
                Live Load
              </p>
              <p className="mt-0.5 flex items-center justify-center gap-1 font-mono text-xs font-bold text-[#FFFFFF]">
                <Activity className="h-3 w-3 text-[#DDF5F1]" />
                {hasLiveWatts ? `${totalWatts} W` : 'N/A'}
              </p>
            </div>
            <div className="rounded-xl border border-white/18 bg-[#066669]/45 px-3 py-2 text-center">
              <p className="text-[9px] font-bold uppercase tracking-wider text-[#DDF5F1]/80">
                Est. Cost
              </p>
              <p className="mt-0.5 flex items-center justify-center gap-1 font-mono text-xs font-bold text-[#FFFFFF]">
                <Bolt className="h-3 w-3 text-[#DDF5F1]" />
                {hasEnergy ? `${currencySymbol}${estCost}` : '--'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
