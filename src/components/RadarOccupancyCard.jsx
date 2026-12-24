import { Radar, UserCheck, Users, UserX } from 'lucide-react';

const BLIP_PRESETS = [
  { x: 34, y: 36, color: '#34d399', ring: 'rgba(52,211,153,0.55)', label: 'P1' },
  { x: 66, y: 40, color: '#22d3ee', ring: 'rgba(34,211,238,0.55)', label: 'P2' },
  { x: 48, y: 69, color: '#a78bfa', ring: 'rgba(167,139,250,0.55)', label: 'P3' },
  { x: 72, y: 64, color: '#fbbf24', ring: 'rgba(251,191,36,0.55)', label: 'P4' },
  { x: 26, y: 62, color: '#2dd4bf', ring: 'rgba(45,212,191,0.55)', label: 'P5' },
  { x: 52, y: 24, color: '#38bdf8', ring: 'rgba(56,189,248,0.55)', label: 'P6' },
];

export default function RadarOccupancyCard({
  telemetry,
  radarModel,
  radarProvidesCount,
  connectionStatus,
  isDemo,
}) {
  const occupied = telemetry.occupancy;
  const isOffline = occupied === null || occupied === undefined;
  const isDetected = occupied === true;

  // Never invent people_count if the sensor doesn't provide it
  const count =
    radarProvidesCount && typeof telemetry.people_count === 'number'
      ? telemetry.people_count
      : null;

  const blipsToShow = isDetected
    ? count !== null
      ? Math.min(count, BLIP_PRESETS.length)
      : 1 // single generic presence marker without inventing a count
    : 0;

  return (
    <section
      className="glass-card rounded-3xl p-5 overflow-hidden transition-all duration-500 h-full"
      style={{
        borderColor: isDetected
          ? 'rgba(16, 185, 129, 0.5)'
          : isOffline
          ? 'rgba(100, 116, 139, 0.3)'
          : 'rgba(34, 211, 238, 0.28)',
        boxShadow: isDetected
          ? '0 16px 46px -16px rgba(16, 185, 129, 0.52), 0 0 42px -24px rgba(34, 211, 238, 0.5), inset 0 1px 0 rgba(255,255,255,0.1)'
          : undefined,
      }}
    >
      {/* Subtle emerald/cyan nebula */}
      <div
        className="pointer-events-none absolute -top-12 -right-12 h-48 w-48 rounded-full blur-3xl animate-orb-breathe"
        style={{
          background: isDetected
            ? 'radial-gradient(circle, rgba(16,185,129,0.28), transparent 70%)'
            : 'radial-gradient(circle, rgba(34,211,238,0.18), transparent 70%)',
        }}
      />

      <div className="relative z-10 flex h-full flex-col justify-between gap-4">
        {/* Header */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div
              className={`flex h-10 w-10 items-center justify-center rounded-xl border transition-all duration-500 ${
                isDetected
                  ? 'border-emerald-400/50 bg-emerald-500/20 text-emerald-200 shadow-[0_0_20px_rgba(16,185,129,0.42)]'
                  : 'border-cyan-400/35 bg-cyan-500/14 text-cyan-200'
              }`}
            >
              <Radar className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-emerald-200/75">
                Live Holographic Radar
              </p>
              <h3 className="text-sm font-bold text-white sm:text-base">
                Smart Detection · {radarModel}
              </h3>
            </div>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
              isDetected
                ? 'border-emerald-400/50 bg-emerald-500/20 text-emerald-200'
                : isOffline
                ? 'border-amber-400/35 bg-amber-500/15 text-amber-200'
                : 'border-slate-500/40 bg-slate-800/50 text-slate-300'
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                isDetected ? 'animate-pulse bg-emerald-300' : isOffline ? 'bg-amber-300' : 'bg-slate-400'
              }`}
            />
            {isDetected ? 'DETECTED' : isOffline ? 'OFFLINE' : 'NOT DETECTED'}
          </span>
        </div>

        {/* Circular Holographic Radar Scanner */}
        <div className="flex flex-col items-center justify-center py-2">
          <div className="relative flex h-52 w-52 items-center justify-center sm:h-56 sm:w-56">
            {/* Outer rotating calibration degree ring */}
            <svg
              viewBox="0 0 224 224"
              className={`absolute inset-0 h-full w-full ${
                isDetected ? 'animate-orb-spin' : 'animate-orb-spin-reverse'
              }`}
            >
              <circle
                cx="112"
                cy="112"
                r="108"
                fill="none"
                stroke={isDetected ? 'rgba(52,211,153,0.42)' : 'rgba(34,211,238,0.28)'}
                strokeWidth="1.5"
                strokeDasharray="4 9"
              />
            </svg>

            {/* Inner glowing radar surface */}
            <div
              className="absolute inset-2.5 rounded-full border transition-colors duration-500"
              style={{
                borderColor: isDetected
                  ? 'rgba(16, 185, 129, 0.5)'
                  : 'rgba(34, 211, 238, 0.3)',
                background: isDetected
                  ? 'radial-gradient(circle, rgba(16,185,129,0.2) 0%, rgba(6,24,38,0.88) 58%, rgba(4,9,22,0.95) 85%)'
                  : 'radial-gradient(circle, rgba(34,211,238,0.12) 0%, rgba(4,9,22,0.94) 76%)',
                boxShadow: isDetected
                  ? 'inset 0 0 28px rgba(16,185,129,0.25), 0 0 26px rgba(16,185,129,0.22)'
                  : 'inset 0 0 24px rgba(34,211,238,0.16)',
              }}
            />

            {/* Concentric range rings */}
            {[74, 54, 34].map((pct) => (
              <div
                key={pct}
                className="absolute rounded-full border"
                style={{
                  width: `${pct}%`,
                  height: `${pct}%`,
                  borderColor: isDetected
                    ? 'rgba(52, 211, 153, 0.28)'
                    : 'rgba(34, 211, 238, 0.16)',
                }}
              />
            ))}

            {/* Crosshairs */}
            <div className="absolute inset-x-3 top-1/2 h-px bg-emerald-300/12" />
            <div className="absolute inset-y-3 left-1/2 w-px bg-emerald-300/12" />

            {/* Multiple Expanding Radar Waves */}
            {!isOffline && (
              <>
                <div
                  className="absolute h-24 w-24 rounded-full border-2 animate-ripple-expand"
                  style={{
                    borderColor: isDetected
                      ? 'rgba(52, 211, 153, 0.65)'
                      : 'rgba(34, 211, 238, 0.35)',
                  }}
                />
                <div
                  className="absolute h-24 w-24 rounded-full border animate-ripple-expand"
                  style={{
                    borderColor: isDetected
                      ? 'rgba(34, 211, 238, 0.5)'
                      : 'rgba(56, 189, 248, 0.25)',
                    animationDelay: '0.95s',
                  }}
                />
                <div
                  className="absolute h-24 w-24 rounded-full border animate-ripple-expand"
                  style={{
                    borderColor: isDetected
                      ? 'rgba(167, 139, 250, 0.4)'
                      : 'rgba(34, 211, 238, 0.18)',
                    animationDelay: '1.9s',
                  }}
                />
              </>
            )}

            {/* Rotating Dual-Tone Scanning Beam */}
            {!isOffline && (
              <div
                className={`absolute inset-2.5 rounded-full ${
                  isDetected ? 'animate-radar-sweep' : 'animate-radar-sweep-idle'
                }`}
                style={{
                  background: isDetected
                    ? 'conic-gradient(from 0deg, transparent 0deg, transparent 250deg, rgba(34,211,238,0.14) 305deg, rgba(16,185,129,0.48) 360deg)'
                    : 'conic-gradient(from 0deg, transparent 0deg, transparent 285deg, rgba(34,211,238,0.28) 360deg)',
                }}
              />
            )}

            {/* Multi-Coloured Glowing Presence Indicators */}
            {BLIP_PRESETS.slice(0, blipsToShow).map((pos, idx) => (
              <div
                key={idx}
                className="absolute -translate-x-1/2 -translate-y-1/2"
                style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
              >
                <span
                  className="absolute inline-flex h-6 w-6 -translate-x-1.5 -translate-y-1.5 animate-ping rounded-full"
                  style={{ backgroundColor: pos.ring }}
                />
                <span
                  className="relative block h-3 w-3 rounded-full"
                  style={{
                    backgroundColor: pos.color,
                    boxShadow: `0 0 14px ${pos.color}`,
                  }}
                />
              </div>
            ))}

            {/* Center Node */}
            <div
              className={`relative z-10 flex h-11 w-11 items-center justify-center rounded-full border transition-all ${
                isDetected
                  ? 'border-emerald-200/80 bg-gradient-to-br from-emerald-400/40 to-teal-500/30 text-white shadow-[0_0_24px_rgba(16,185,129,0.75)]'
                  : 'border-cyan-400/40 bg-slate-900/90 text-cyan-300'
              }`}
            >
              {isDetected ? (
                <UserCheck className="h-5 w-5" />
              ) : (
                <UserX className="h-5 w-5 text-slate-400" />
              )}
            </div>
          </div>
        </div>

        {/* Metrics Footer */}
        <div className="grid grid-cols-2 gap-2.5">
          <div className="rounded-xl border border-white/8 bg-slate-950/55 p-3">
            <div className="flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-wider text-slate-400">
              <Users className="h-3 w-3 text-emerald-400" />
              People Count
            </div>
            <p className="mt-1 font-mono font-tabular text-xl font-bold text-white">
              {isOffline
                ? '--'
                : count !== null
                ? count
                : radarProvidesCount
                ? 'N/A'
                : 'Unsupported'}
            </p>
            <p className="text-[10px] text-slate-400">
              {!radarProvidesCount
                ? 'Presence-only sensor'
                : count !== null
                ? 'Reported by radar'
                : 'No count field'}
            </p>
          </div>

          <div className="rounded-xl border border-white/8 bg-slate-950/55 p-3">
            <div className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
              Radar Link
            </div>
            <p
              className={`mt-1 text-sm font-bold ${
                isDemo || connectionStatus === 'connected' ? 'text-emerald-300' : 'text-rose-300'
              }`}
            >
              {isDemo ? 'Demo Active' : connectionStatus === 'connected' ? 'Online' : 'Offline'}
            </p>
            <p className="mt-0.5 text-[10px] text-slate-400">
              {isDetected ? 'Active scan lock' : 'Idle sweep mode'}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
