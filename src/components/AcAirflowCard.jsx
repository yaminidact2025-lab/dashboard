import { useEffect, useRef, useState } from 'react';
import { Fan, Power, Snowflake, Wind } from 'lucide-react';
import { getAirflowState } from '../utils/climateState';

export default function AcAirflowCard({
  telemetry,
  isDemo,
  acHardwareControlEnabled,
  onToggleAc,
}) {
  const canvasRef = useRef(null);
  const [busy, setBusy] = useState(false);

  const acStatus = telemetry.ac_status === true;
  const isOffline = telemetry.ac_status === null || telemetry.ac_status === undefined;
  const airflow = typeof telemetry.airflow === 'number' ? telemetry.airflow : null;
  const temp = typeof telemetry.temperature === 'number' ? telemetry.temperature : null;
  const fanSpeedLabel =
    telemetry.fan_speed ||
    (!acStatus
      ? 'Off'
      : airflow === null
      ? 'Unknown'
      : airflow < 38
      ? 'Low'
      : airflow < 72
      ? 'Medium'
      : 'High / Turbo');

  const flow = getAirflowState(airflow ?? 0, acStatus);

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

    const makeParticle = (spawnTop = false) => {
      const ventLeft = width * 0.16;
      const ventWidth = width * 0.68;
      const startX = ventLeft + Math.random() * ventWidth;
      const normalizedFromCenter = (startX - width / 2) / (ventWidth / 2);
      return {
        x: startX,
        y: spawnTop ? Math.random() * 14 : Math.random() * height,
        vx: normalizedFromCenter * (flow.key === 'high' ? 1.8 : flow.key === 'medium' ? 1.25 : 0.7),
        vy: (1.2 + Math.random() * 1.4) * Math.max(flow.speedFactor, 0.2),
        len:
          flow.key === 'high'
            ? 24 + Math.random() * 34
            : flow.key === 'medium'
            ? 14 + Math.random() * 20
            : 8 + Math.random() * 12,
        alpha:
          flow.key === 'high'
            ? 0.28 + Math.random() * 0.48
            : flow.key === 'medium'
            ? 0.18 + Math.random() * 0.34
            : 0.1 + Math.random() * 0.2,
        radius: 1 + Math.random() * 1.8,
        phase: Math.random() * Math.PI * 2,
      };
    };

    let particles = Array.from({ length: flow.particleCount }, () => makeParticle(false));
    // Subtle snow-like cooling crystals drifting when AC cooling is active
    const snowflakes = Array.from({ length: 22 }, () => ({
      x: Math.random() * (width || 500),
      y: Math.random() * (height || 170),
      r: 1.2 + Math.random() * 2.1,
      vy: 0.45 + Math.random() * 0.85,
      drift: Math.random() * Math.PI * 2,
      alpha: 0.35 + Math.random() * 0.5,
    }));
    let tick = 0;

    const draw = () => {
      tick += 0.04;
      ctx.clearRect(0, 0, width, height);

      if (acStatus && flow.particleCount > 0) {
        // Fan cone ambient glow directly below louver
        const coneGrad = ctx.createRadialGradient(
          width / 2,
          0,
          10,
          width / 2,
          height * 0.48,
          width * 0.58
        );
        coneGrad.addColorStop(
          0,
          flow.key === 'high'
            ? 'rgba(0, 245, 212, 0.32)'
            : flow.key === 'medium'
            ? 'rgba(34, 211, 238, 0.22)'
            : 'rgba(125, 211, 252, 0.14)'
        );
        coneGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = coneGrad;
        ctx.fillRect(0, 0, width, height);

        // Flowing air streaks (rain-like intensity on HIGH airflow)
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          const wave = Math.sin(tick * 1.5 + p.phase) * (flow.key === 'low' ? 0.5 : 0.9);
          p.x += p.vx + wave * 0.28;
          p.y += p.vy;

          if (p.y > height + 30 || p.x < -30 || p.x > width + 30) {
            particles[i] = makeParticle(true);
            continue;
          }

          const fade = Math.max(0, 1 - p.y / height);
          if (flow.key === 'high') {
            const grad = ctx.createLinearGradient(p.x - p.vx * 3, p.y - p.len, p.x, p.y);
            grad.addColorStop(0, 'rgba(0, 245, 212, 0)');
            grad.addColorStop(1, `rgba(103, 232, 249, ${p.alpha * fade})`);
            ctx.beginPath();
            ctx.moveTo(p.x - p.vx * 3.5, p.y - p.len);
            ctx.lineTo(p.x, p.y);
            ctx.strokeStyle = grad;
            ctx.lineWidth = 1.6 + (i % 2) * 0.9;
            ctx.lineCap = 'round';
            ctx.stroke();
          } else if (flow.key === 'medium') {
            const grad = ctx.createLinearGradient(p.x - p.vx * 2.5, p.y - p.len, p.x, p.y);
            grad.addColorStop(0, 'rgba(34, 211, 238, 0)');
            grad.addColorStop(1, `rgba(125, 211, 252, ${p.alpha * fade})`);
            ctx.beginPath();
            ctx.moveTo(p.x - p.vx * 2.5, p.y - p.len);
            ctx.lineTo(p.x, p.y);
            ctx.strokeStyle = grad;
            ctx.lineWidth = 1.4;
            ctx.lineCap = 'round';
            ctx.stroke();
          } else {
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.radius * 1.4, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(186, 230, 253, ${p.alpha * fade})`;
            ctx.fill();
          }
        }

        // Subtle snow-like crystalline cooling particles drifting downward
        for (const sf of snowflakes) {
          sf.y += sf.vy * (0.7 + flow.speedFactor * 0.35);
          sf.x += Math.sin(tick * 0.9 + sf.drift) * 0.55;
          if (sf.y > height + 8) {
            sf.y = -6;
            sf.x = width * 0.14 + Math.random() * width * 0.72;
          }
          const sfFade = Math.max(0, 1 - sf.y / (height * 1.1));
          ctx.beginPath();
          ctx.arc(sf.x, sf.y, sf.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(224, 242, 254, ${sf.alpha * sfFade})`;
          ctx.shadowColor = '#67e8f9';
          ctx.shadowBlur = 7;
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
  }, [acStatus, flow.key, flow.particleCount, flow.speedFactor]);

  const handleToggle = async () => {
    setBusy(true);
    try {
      await onToggleAc(!acStatus);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section
      className="glass-card rounded-2xl p-5 sm:p-6 overflow-hidden transition-all duration-500"
      style={{
        borderColor: acStatus
          ? flow.key === 'high'
            ? 'rgba(0, 245, 212, 0.48)'
            : 'rgba(34, 211, 238, 0.34)'
          : 'rgba(148, 163, 184, 0.16)',
        boxShadow: acStatus
          ? flow.key === 'high'
            ? '0 0 44px -12px rgba(0, 245, 212, 0.45), inset 0 1px 0 rgba(255,255,255,0.08)'
            : '0 0 32px -14px rgba(34, 211, 238, 0.32), inset 0 1px 0 rgba(255,255,255,0.07)'
          : undefined,
      }}
    >
      <div className="relative z-10 flex h-full flex-col gap-4">
        {/* Header & Interactive AC Power Control */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            {/* Circular glowing AC status orb */}
            <div className="relative flex h-12 w-12 items-center justify-center">
              <div
                className={`absolute inset-0 rounded-full border border-dashed ${
                  acStatus ? 'border-cyan-300/60 animate-orb-spin-fast' : 'border-slate-600/40'
                }`}
              />
              <div
                className={`flex h-9 w-9 items-center justify-center rounded-full border transition-all duration-500 ${
                  acStatus
                    ? 'border-cyan-300/60 bg-cyan-500/22 text-cyan-200 shadow-[0_0_22px_rgba(34,211,238,0.48)]'
                    : 'border-slate-600/40 bg-slate-800/60 text-slate-400'
                }`}
              >
                <Wind className="h-4.5 w-4.5" />
              </div>
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base font-semibold text-white sm:text-lg">
                  Smart AC Airflow Intelligence
                </h2>
                <span
                  className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-bold tracking-wider uppercase ${flow.badgeClass}`}
                >
                  {isOffline ? 'OFFLINE' : flow.label}
                </span>
              </div>
              <p className="text-xs text-slate-400">
                3D split-unit airflow visualizer ·{' '}
                {acStatus ? 'Active cooling stream' : 'Unit in standby'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {(!acHardwareControlEnabled || isDemo) && (
              <span className="rounded-md border border-amber-400/35 bg-amber-500/12 px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-amber-200">
                Demo Control
              </span>
            )}
            <span
              className={`rounded-full border px-3 py-1 text-[11px] font-bold uppercase tracking-wider transition-all ${
                acStatus
                  ? 'border-teal-400/45 bg-teal-500/16 text-teal-200'
                  : 'border-slate-600/45 bg-slate-800/60 text-slate-400'
              }`}
            >
              {isOffline ? 'OFFLINE' : acStatus ? 'ON' : 'OFF'}
            </span>
          </div>
        </div>

        {/* 3D AC Unit + Airflow Particle Stage */}
        <div className="relative overflow-hidden rounded-2xl border border-white/8 bg-[radial-gradient(ellipse_at_top,rgba(14,116,144,0.18),rgba(4,9,22,0.9)_70%)] px-4 pt-6 pb-2">
          {/* 3D Perspective Split AC Body */}
          <div className="relative mx-auto w-full max-w-[540px]" style={{ perspective: '900px' }}>
            {/* Wall mounting shadow */}
            <div
              className="mx-auto h-2 w-[92%] rounded-full bg-black/55 blur-md"
              style={{ transform: 'translateY(6px)' }}
            />

            {/* Main 3D chassis */}
            <div
              className="relative rounded-t-2xl rounded-b-3xl border px-5 pt-4 pb-5 transition-all duration-500"
              style={{
                background:
                  'linear-gradient(180deg, #1d3257 0%, #10213f 42%, #09152b 88%, #060e1f 100%)',
                borderColor: acStatus ? 'rgba(0, 245, 212, 0.38)' : 'rgba(148, 163, 184, 0.22)',
                boxShadow: acStatus
                  ? '0 22px 38px -18px rgba(0, 245, 212, 0.38), inset 0 2px 1px rgba(255,255,255,0.16), inset 0 -10px 18px rgba(0,0,0,0.45)'
                  : '0 20px 34px -18px rgba(0,0,0,0.7), inset 0 2px 1px rgba(255,255,255,0.09)',
                transform: 'rotateX(6deg)',
              }}
            >
              {/* Top brushed metallic intake slats */}
              <div className="mb-3 flex items-center justify-between gap-4 opacity-50">
                <div className="flex flex-1 gap-1.5">
                  {Array.from({ length: 16 }).map((_, i) => (
                    <span
                      key={i}
                      className="h-1 flex-1 rounded-full bg-slate-950/70 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
                    />
                  ))}
                </div>
              </div>

              {/* Front glossy band & LED Display */}
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span
                    className={`h-2.5 w-2.5 rounded-full transition-all duration-500 ${
                      acStatus
                        ? 'bg-teal-300 shadow-[0_0_10px_#00f5d4]'
                        : 'bg-slate-600'
                    }`}
                  />
                  <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-300/80">
                    AeroSense Pro
                  </span>
                </div>

                {/* Recessed LED Temperature & Fan Display */}
                <div className="flex items-center gap-3 rounded-lg border border-white/10 bg-slate-950/85 px-3 py-1.5 shadow-[inset_0_2px_6px_rgba(0,0,0,0.75)]">
                  <div className="flex items-center gap-1">
                    <Snowflake
                      className={`h-3.5 w-3.5 transition-all ${
                        acStatus ? 'text-cyan-300 animate-spin' : 'text-slate-600'
                      }`}
                      style={
                        acStatus
                          ? { animationDuration: `${Math.max(1.2, 5 - flow.speedFactor * 1.4)}s` }
                          : undefined
                      }
                    />
                    <span
                      className={`font-mono font-tabular text-sm font-bold ${
                        acStatus ? 'text-teal-200' : 'text-slate-500'
                      }`}
                    >
                      {temp !== null ? `${temp.toFixed(1)}°C` : '--.-°C'}
                    </span>
                  </div>
                  <div className="h-3.5 w-px bg-white/10" />
                  <div className="flex items-end gap-0.5">
                    {[1, 2, 3].map((bar) => {
                      const active =
                        acStatus &&
                        ((bar === 1 && (airflow ?? 0) > 0) ||
                          (bar === 2 && (airflow ?? 0) >= 38) ||
                          (bar === 3 && (airflow ?? 0) >= 72));
                      return (
                        <span
                          key={bar}
                          className={`w-1 rounded-xs transition-all duration-300 ${
                            active
                              ? 'bg-teal-300 shadow-[0_0_6px_#00f5d4]'
                              : 'bg-slate-700'
                          }`}
                          style={{ height: `${bar * 4 + 3}px` }}
                        />
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Lower Vent Cavity + Swinging Louver Flap */}
              <div className="relative mt-4 h-7 overflow-hidden rounded-b-xl border border-black/60 bg-[#02060f] shadow-[inset_0_8px_16px_rgba(0,0,0,0.9)]">
                {/* Internal neon airflow glow inside vent */}
                <div
                  className="absolute inset-x-4 top-0 h-3 rounded-full blur-md transition-opacity duration-500"
                  style={{
                    background:
                      flow.key === 'high'
                        ? 'linear-gradient(90deg, transparent, #00f5d4, #22d3ee, #00f5d4, transparent)'
                        : 'linear-gradient(90deg, transparent, #22d3ee, transparent)',
                    opacity: acStatus ? 0.45 + flow.speedFactor * 0.2 : 0,
                  }}
                />
                {/* Moving louver blade */}
                <div
                  className="absolute inset-x-2 bottom-1 h-2.5 rounded-full border border-cyan-300/20 bg-gradient-to-b from-slate-600/80 to-slate-800/95 transition-transform duration-700"
                  style={{
                    transformOrigin: 'top center',
                    transform: acStatus ? 'rotateX(28deg) translateY(2px)' : 'rotateX(0deg)',
                    animation: acStatus
                      ? `louver-breathe ${Math.max(2.2, 5.5 - flow.speedFactor)}s ease-in-out infinite`
                      : 'none',
                  }}
                />
              </div>
            </div>
          </div>

          {/* Airflow Canvas Stage directly beneath the louver */}
          <div className="relative -mt-1 h-40 w-full sm:h-44">
            <canvas
              ref={canvasRef}
              className="h-full w-full"
              aria-label={`Airflow visualization: ${flow.label}`}
            />
            {!acStatus && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <span className="rounded-full border border-slate-700/60 bg-slate-900/75 px-3.5 py-1.5 text-xs font-medium text-slate-400">
                  Airflow stopped — AC is in Standby
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Cooling Active Control Strip matching screenshot toggle switch */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/8 bg-slate-950/55 px-4 py-3.5">
          <div>
            <p className="text-sm font-bold text-white">
              {acStatus ? 'Cooling Active' : 'Cooling Standby'}
            </p>
            <p className="text-xs text-slate-400">
              Air conditioning control
              {(!acHardwareControlEnabled || isDemo) ? ' · Simulated demo switch' : ' · Hardware relay'}
            </p>
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={handleToggle}
            role="switch"
            aria-checked={acStatus}
            aria-label="Toggle Air Conditioner"
            className={`relative inline-flex h-8 w-14 shrink-0 cursor-pointer items-center rounded-full border p-1 transition-all duration-300 ${
              acStatus
                ? 'border-teal-300/60 bg-gradient-to-r from-teal-400 to-emerald-400 shadow-[0_0_18px_rgba(45,212,191,0.45)]'
                : 'border-slate-600/60 bg-slate-800'
            } ${busy ? 'opacity-60 cursor-wait' : ''}`}
          >
            <span
              className={`h-6 w-6 rounded-full bg-[#07111a] shadow-md transition-transform duration-300 flex items-center justify-center ${
                acStatus ? 'translate-x-6' : 'translate-x-0'
              }`}
            >
              <Power className={`h-3 w-3 ${acStatus ? 'text-teal-300' : 'text-slate-500'}`} />
            </span>
          </button>
        </div>

        {/* Status Metrics Footer */}
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <div className="rounded-xl border border-white/8 bg-slate-950/55 p-3">
            <p className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
              AC Status
            </p>
            <p
              className={`mt-1 text-sm font-bold ${
                acStatus ? 'text-emerald-300' : isOffline ? 'text-amber-300' : 'text-slate-300'
              }`}
            >
              {isOffline ? 'OFFLINE' : acStatus ? 'ON · Running' : 'OFF · Standby'}
            </p>
          </div>
          <div className="rounded-xl border border-white/8 bg-slate-950/55 p-3">
            <p className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
              Airflow Level
            </p>
            <p className="mt-1 font-mono font-tabular text-sm font-bold text-cyan-200">
              {airflow !== null ? `${Math.round(airflow)}%` : '--%'}
            </p>
          </div>
          <div className="rounded-xl border border-white/8 bg-slate-950/55 p-3">
            <p className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
              Fan Speed
            </p>
            <p className="mt-1 flex items-center gap-1.5 text-sm font-bold text-white">
              <Fan
                className={`h-3.5 w-3.5 text-teal-300 ${acStatus ? 'animate-spin' : ''}`}
                style={
                  acStatus
                    ? { animationDuration: `${Math.max(0.7, 3.2 - flow.speedFactor * 0.9)}s` }
                    : undefined
                }
              />
              {fanSpeedLabel}
            </p>
          </div>
          <div className="rounded-xl border border-white/8 bg-slate-950/55 p-3">
            <p className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
              Cooling State
            </p>
            <p className="mt-1 text-sm font-bold text-teal-200">
              {!acStatus
                ? 'Idle'
                : temp !== null && temp > 26
                ? 'Active Cooling'
                : 'Eco Maintain'}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
