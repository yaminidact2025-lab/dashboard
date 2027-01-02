import { Activity, AlertTriangle, Bolt, Zap } from 'lucide-react';

const OUTER_PARTICLES = [
  { angle: 0, r: 87, size: 3.3, core: '#FFFFFF', halo: '#FB923C' },
  { angle: 46, r: 83, size: 2.3, core: '#FED7AA', halo: '#F97316' },
  { angle: 95, r: 88, size: 2.9, core: '#FFFFFF', halo: '#F59E0B' },
  { angle: 142, r: 84, size: 2.1, core: '#FEF08A', halo: '#EA580C' },
  { angle: 186, r: 88, size: 3.4, core: '#FFFFFF', halo: '#FB923C' },
  { angle: 232, r: 83, size: 2.2, core: '#FED7AA', halo: '#F59E0B' },
  { angle: 278, r: 89, size: 3.0, core: '#FFFFFF', halo: '#F97316' },
  { angle: 320, r: 85, size: 2.4, core: '#FEF08A', halo: '#EA580C' },
];

const INNER_PARTICLES = [
  { angle: 22, r: 66, size: 2.0 },
  { angle: 98, r: 67, size: 1.7 },
  { angle: 174, r: 65, size: 2.1 },
  { angle: 244, r: 67, size: 1.8 },
  { angle: 314, r: 66, size: 2.0 },
];

function polarToCartesian(cx, cy, r, angleDeg) {
  const rad = (angleDeg * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

export default function EnergyHeroCard({
  telemetry,
  dailyReferenceKwh,
  energyAlertThresholdKwh,
  isDemo,
  connectionStatus,
  electricityRate,
  currencySymbol,
}) {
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

  const loadFactor = hasEnergy ? Math.min(1.8, Math.max(0.75, totalWatts / 1200)) : 0;
  const cwDuration = loadFactor > 0 ? `${(9 / loadFactor).toFixed(2)}s` : '0s';
  const ccwDuration = loadFactor > 0 ? `${(12 / loadFactor).toFixed(2)}s` : '0s';
  const arcDuration = loadFactor > 0 ? `${(6 / loadFactor).toFixed(2)}s` : '0s';
  const sparkDuration = loadFactor > 0 ? `${(4.8 / loadFactor).toFixed(2)}s` : '0s';

  const cx = 110;
  const cy = 110;
  const ringRadius = 74;
  const ringCirc = 2 * Math.PI * ringRadius;
  const ringOffset = ringCirc * (1 - pct / 100);
  const partialArcLen = hasEnergy
    ? Math.max(48, Math.min(ringCirc * 0.4, ringCirc * (pct / 100) * 0.5))
    : 0;
  const partialArcGap = Math.max(10, ringCirc - partialArcLen);

  const estCost = hasEnergy ? (energyKwh * electricityRate).toFixed(2) : '--';
  const activeMonitoring = isDemo || connectionStatus === 'connected';

  return (
    <section
      className="relative overflow-hidden rounded-3xl border border-[#FED7AA] p-5 transition-all duration-300 h-full flex flex-col justify-between gap-4 hover:shadow-[0_18px_36px_-14px_rgba(234,88,12,0.28)]"
      style={{
        background: 'linear-gradient(150deg, #FFFBF5 0%, #FFF2E0 48%, #FFE4C4 100%)',
        boxShadow: '0 12px 30px -14px rgba(234, 88, 12, 0.22), 0 2px 6px rgba(30, 27, 75, 0.04)',
      }}
    >
      <div className="relative z-10 flex h-full flex-col justify-between gap-4">
        {/* Header */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#FDBA74]/60 bg-white/85 shadow-xs">
              <Zap className="h-5 w-5 text-[#EA580C] fill-[#FDBA74]/40" />
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#C2410C]">
                Energy Consumption
              </p>
              <h3 className="text-sm font-bold text-[#1E1B4B]">AC Energy Usage</h3>
            </div>
          </div>

          <span
            className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
              isAlert
                ? 'border-red-300 bg-red-100 text-red-700'
                : activeMonitoring
                ? 'border-[#FDBA74] bg-white/85 text-[#C2410C]'
                : 'border-rose-300 bg-rose-100 text-rose-800'
            }`}
          >
            {isAlert ? (
              <span className="inline-flex items-center gap-1">
                <AlertTriangle className="h-3 w-3" /> High
              </span>
            ) : activeMonitoring ? (
              isDemo ? 'DEMO' : 'LIVE'
            ) : (
              'OFFLINE'
            )}
          </span>
        </div>

        {/* Center Orange Circular Energy Gauge */}
        <div className="flex flex-col items-center justify-center py-0.5">
          <div className="relative flex aspect-square w-[196px] max-w-full items-center justify-center">
            {/* Soft orange/gold outer glow */}
            <div
              className={`pointer-events-none absolute inset-1 rounded-full ${hasEnergy ? 'energy-glow-halo' : 'opacity-25'}`}
              style={{
                background: isAlert
                  ? 'radial-gradient(circle, rgba(239,68,68,0.34) 48%, rgba(249,115,22,0.18) 66%, transparent 74%)'
                  : 'radial-gradient(circle, rgba(249,115,22,0.34) 48%, rgba(251,146,60,0.18) 66%, transparent 74%)',
              }}
            />

            <svg
              viewBox="0 0 220 220"
              className="relative h-full w-full overflow-visible"
              role="img"
              aria-label={`Energy consumption ${hasEnergy ? `${energyKwh.toFixed(2)} kWh (${rawPct}% of reference)` : 'offline'}`}
            >
              <defs>
                <linearGradient id="peachOrangeRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  {isAlert ? (
                    <>
                      <stop offset="0%" stopColor="#FDBA74" />
                      <stop offset="48%" stopColor="#EA580C" />
                      <stop offset="100%" stopColor="#DC2626" />
                    </>
                  ) : (
                    <>
                      <stop offset="0%" stopColor="#FDBA74" />
                      <stop offset="40%" stopColor="#FB923C" />
                      <stop offset="76%" stopColor="#F97316" />
                      <stop offset="100%" stopColor="#EA580C" />
                    </>
                  )}
                </linearGradient>

                <linearGradient id="peachArcSweepGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#FDBA74" stopOpacity="0" />
                  <stop offset="55%" stopColor="#FDE68A" stopOpacity="0.9" />
                  <stop offset="100%" stopColor="#FFFFFF" stopOpacity="1" />
                </linearGradient>

                <filter id="peachEnergyGlow" x="-45%" y="-45%" width="190%" height="190%">
                  <feGaussianBlur stdDeviation="4" result="blurOuter" />
                  <feColorMatrix
                    in="blurOuter"
                    type="matrix"
                    values="1 0 0 0 0.96  0 1 0 0 0.56  0 0 1 0 0.12  0 0 0 0.8 0"
                    result="orangeGlow"
                  />
                  <feMerge>
                    <feMergeNode in="orangeGlow" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>

                <filter id="peachSparkGlow" x="-80%" y="-80%" width="260%" height="260%">
                  <feGaussianBlur stdDeviation="2.4" result="sBlur" />
                  <feMerge>
                    <feMergeNode in="sBlur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {/* Outer dashed orbit ring */}
              <circle
                cx={cx}
                cy={cy}
                r="92"
                fill="none"
                stroke="#FDBA74"
                strokeWidth="1.2"
                strokeDasharray="3 8"
                opacity="0.65"
              />

              {/* Track circle */}
              <circle
                cx={cx}
                cy={cy}
                r={ringRadius}
                fill="#FFFFFF"
                stroke="#FDE6D0"
                strokeWidth="11"
              />

              {/* Main energy progress arc */}
              <circle
                cx={cx}
                cy={cy}
                r={ringRadius}
                fill="none"
                stroke="url(#peachOrangeRingGrad)"
                strokeWidth="11"
                strokeLinecap="round"
                strokeDasharray={ringCirc}
                strokeDashoffset={ringOffset}
                transform={`rotate(-90 ${cx} ${cy})`}
                filter="url(#peachEnergyGlow)"
                style={{ transition: 'stroke-dashoffset 0.75s cubic-bezier(0.22,1,0.36,1)' }}
              />

              {/* Rotating partial progress sweep */}
              {hasEnergy && (
                <g className="energy-arc-rotate" style={{ animationDuration: arcDuration }}>
                  <circle
                    cx={cx}
                    cy={cy}
                    r={ringRadius}
                    fill="none"
                    stroke="url(#peachArcSweepGrad)"
                    strokeWidth="5.5"
                    strokeLinecap="round"
                    strokeDasharray={`${partialArcLen} ${partialArcGap}`}
                    filter="url(#peachSparkGlow)"
                  />
                </g>
              )}

              {/* Travelling spark dash streaks */}
              {hasEnergy && (
                <circle
                  cx={cx}
                  cy={cy}
                  r="80.5"
                  fill="none"
                  stroke="#FB923C"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeDasharray="18 118 9 100 14 136"
                  className="energy-spark-travel"
                  style={{ animationDuration: `${(3.8 / Math.max(loadFactor, 0.75)).toFixed(2)}s` }}
                  filter="url(#peachSparkGlow)"
                  opacity="0.88"
                />
              )}

              {/* Small jagged lightning sparks */}
              {hasEnergy && (
                <g
                  className="energy-spark-orbit"
                  style={{ animationDuration: sparkDuration }}
                  filter="url(#peachSparkGlow)"
                >
                  <polyline
                    points="106,30 112,35 107,38 115,43"
                    fill="none"
                    stroke="#FFFFFF"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="energy-spark-flicker"
                  />
                  <polyline
                    points="182,115 188,119 183,124 190,129"
                    fill="none"
                    stroke="#FDE68A"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="energy-spark-flicker-delay"
                  />
                </g>
              )}

              {/* Clockwise outer particles */}
              {hasEnergy && (
                <g className="energy-ring-particles-cw" style={{ animationDuration: cwDuration }}>
                  {OUTER_PARTICLES.map((p, idx) => {
                    const pos = polarToCartesian(cx, cy, p.r, p.angle);
                    return (
                      <g key={idx}>
                        <circle cx={pos.x} cy={pos.y} r={p.size * 1.8} fill={p.halo} opacity="0.28" />
                        <circle cx={pos.x} cy={pos.y} r={p.size} fill={p.core} filter="url(#peachSparkGlow)" />
                      </g>
                    );
                  })}
                </g>
              )}

              {/* Counter-clockwise inner particles */}
              {hasEnergy && (
                <g className="energy-ring-particles-ccw" style={{ animationDuration: ccwDuration }}>
                  {INNER_PARTICLES.map((p, idx) => {
                    const pos = polarToCartesian(cx, cy, p.r, p.angle);
                    return (
                      <circle
                        key={idx}
                        cx={pos.x}
                        cy={pos.y}
                        r={p.size}
                        fill="#F97316"
                        opacity="0.82"
                        filter="url(#peachSparkGlow)"
                      />
                    );
                  })}
                </g>
              )}

              {/* Clean white center disc */}
              <circle cx={cx} cy={cy} r="60" fill="#FFFFFF" stroke="#FDE6D0" strokeWidth="1.2" />
            </svg>

            {/* Center readout */}
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="font-mono font-tabular text-2xl font-extrabold tracking-tight text-[#1E1B4B]">
                {hasEnergy ? energyKwh.toFixed(2) : '--'}
                <span className="ml-0.5 text-xs font-semibold text-[#C2410C]">kWh</span>
              </span>
              <span className="mt-1 rounded-full border border-[#FED7AA] bg-[#FFF7ED] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#9A3412]">
                {hasLiveWatts ? `${totalWatts.toLocaleString()} W` : 'W: N/A'}
              </span>
              <span className="mt-1.5 inline-flex items-center gap-1 text-[9px] font-bold uppercase tracking-wider text-emerald-700">
                <span className={`h-1.5 w-1.5 rounded-full ${activeMonitoring ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'}`} />
                {hasEnergy ? `${rawPct}% of ref` : 'Offline'}
              </span>
            </div>
          </div>
        </div>

        {/* Below gauge: Reference & progress bar */}
        <div className="flex flex-col gap-2.5">
          <div className="rounded-2xl border border-white/80 bg-white/85 px-3.5 py-2.5 shadow-xs">
            <div className="mb-1.5 flex items-center justify-between text-[11px]">
              <span className="font-semibold text-[#64748B]">Reference: {dailyReferenceKwh} kWh</span>
              <span className="font-mono font-bold text-[#C2410C]">
                {hasEnergy ? `${rawPct}%` : '--%'}
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-[#FFEDD5]">
              <div
                className="h-full rounded-full transition-all duration-700 ease-out"
                style={{
                  width: `${pct}%`,
                  background: isAlert
                    ? 'linear-gradient(90deg, #F97316, #DC2626)'
                    : 'linear-gradient(90deg, #FDBA74, #F97316, #EA580C)',
                }}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div className="rounded-2xl border border-white/85 bg-white/88 px-3 py-2.5 text-center shadow-xs">
              <p className="text-[9px] font-bold uppercase tracking-wider text-[#64748B]">
                Live Load
              </p>
              <p className="mt-0.5 flex items-center justify-center gap-1 font-mono text-xs font-extrabold text-[#1E1B4B]">
                <Activity className="h-3.5 w-3.5 text-[#EA580C]" />
                {hasLiveWatts ? `${totalWatts.toLocaleString()} W` : 'N/A'}
              </p>
            </div>
            <div className="rounded-2xl border border-white/85 bg-white/88 px-3 py-2.5 text-center shadow-xs">
              <p className="text-[9px] font-bold uppercase tracking-wider text-[#64748B]">
                Est. Cost
              </p>
              <p className="mt-0.5 flex items-center justify-center gap-1 font-mono text-xs font-extrabold text-[#1E1B4B]">
                <Bolt className="h-3.5 w-3.5 text-[#EA580C]" />
                {hasEnergy ? `${currencySymbol}${estCost}` : '--'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
