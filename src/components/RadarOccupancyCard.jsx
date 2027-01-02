import { Radar, UserCheck, Users, UserX } from 'lucide-react';

const BLIP_PRESETS = [
  { x: 34, y: 36, color: '#4ADE80', ring: 'rgba(74,222,128,0.55)', label: 'P1' },
  { x: 66, y: 40, color: '#C084FC', ring: 'rgba(192,132,252,0.55)', label: 'P2' },
  { x: 48, y: 69, color: '#FBBF24', ring: 'rgba(251,191,36,0.55)', label: 'P3' },
  { x: 72, y: 64, color: '#FB923C', ring: 'rgba(251,146,60,0.55)', label: 'P4' },
  { x: 26, y: 62, color: '#A78BFA', ring: 'rgba(167,139,250,0.55)', label: 'P5' },
  { x: 52, y: 24, color: '#86EFAC', ring: 'rgba(134,239,172,0.55)', label: 'P6' },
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

  const count =
    radarProvidesCount && typeof telemetry.people_count === 'number'
      ? telemetry.people_count
      : null;

  const blipsToShow = isDetected
    ? count !== null
      ? Math.min(count, BLIP_PRESETS.length)
      : 1
    : 0;

  return (
    <section className="glass-card rounded-3xl p-5 overflow-hidden transition-all duration-300 h-full">
      <div className="relative z-10 flex h-full flex-col justify-between gap-4">
        {/* Header */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div
              className={`flex h-10 w-10 items-center justify-center rounded-xl border ${
                isDetected
                  ? 'border-[#C4B5FD] bg-[#F5F3FF] text-[#7C3AED]'
                  : 'border-[#E5DFF5] bg-[#FAF8FF] text-[#64748B]'
              }`}
            >
              <Radar className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#7C3AED]">
                Live Radar Scanner
              </p>
              <h3 className="text-sm font-bold text-[#1E1B4B] sm:text-base">
                Smart Detection · {radarModel}
              </h3>
            </div>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
              isDetected
                ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                : isOffline
                ? 'border-amber-300 bg-amber-50 text-amber-800'
                : 'border-[#E5DFF5] bg-[#FAF8FF] text-[#64748B]'
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                isDetected ? 'animate-pulse bg-emerald-500' : isOffline ? 'bg-amber-500' : 'bg-slate-400'
              }`}
            />
            {isDetected ? 'DETECTED' : isOffline ? 'OFFLINE' : 'NOT DETECTED'}
          </span>
        </div>

        {/* Circular Purple Radar Scanner */}
        <div className="flex flex-col items-center justify-center py-2">
          <div className="relative flex h-52 w-52 items-center justify-center sm:h-56 sm:w-56">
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
                stroke={isDetected ? 'rgba(139,92,246,0.52)' : 'rgba(167,139,250,0.32)'}
                strokeWidth="1.5"
                strokeDasharray="4 9"
              />
            </svg>

            <div
              className="absolute inset-2.5 rounded-full border transition-colors duration-500"
              style={{
                borderColor: isDetected ? 'rgba(139, 92, 246, 0.58)' : 'rgba(167, 139, 250, 0.32)',
                background: isDetected
                  ? 'radial-gradient(circle, rgba(124,58,237,0.32) 0%, rgba(30,27,75,0.92) 58%, rgba(22,18,46,0.98) 85%)'
                  : 'radial-gradient(circle, rgba(109,40,217,0.16) 0%, rgba(26,21,54,0.96) 76%)',
                boxShadow: isDetected
                  ? 'inset 0 0 28px rgba(139,92,246,0.32), 0 0 26px rgba(124,58,237,0.28)'
                  : 'inset 0 0 22px rgba(139,92,246,0.18)',
              }}
            />

            {[74, 54, 34].map((pct) => (
              <div
                key={pct}
                className="absolute rounded-full border"
                style={{
                  width: `${pct}%`,
                  height: `${pct}%`,
                  borderColor: isDetected
                    ? 'rgba(196, 181, 253, 0.3)'
                    : 'rgba(167, 139, 250, 0.16)',
                }}
              />
            ))}

            <div className="absolute inset-x-3 top-1/2 h-px bg-violet-300/15" />
            <div className="absolute inset-y-3 left-1/2 w-px bg-violet-300/15" />

            {!isOffline && (
              <>
                <div
                  className="absolute h-24 w-24 rounded-full border-2 animate-ripple-expand"
                  style={{
                    borderColor: isDetected
                      ? 'rgba(167, 139, 250, 0.65)'
                      : 'rgba(167, 139, 250, 0.3)',
                  }}
                />
                <div
                  className="absolute h-24 w-24 rounded-full border animate-ripple-expand"
                  style={{
                    borderColor: isDetected
                      ? 'rgba(74, 222, 128, 0.45)'
                      : 'rgba(196, 181, 253, 0.22)',
                    animationDelay: '1.1s',
                  }}
                />
              </>
            )}

            {!isOffline && (
              <div
                className={`absolute inset-2.5 rounded-full ${
                  isDetected ? 'animate-radar-sweep' : 'animate-radar-sweep-idle'
                }`}
                style={{
                  background: isDetected
                    ? 'conic-gradient(from 0deg, transparent 0deg, transparent 255deg, rgba(167,139,250,0.16) 310deg, rgba(139,92,246,0.52) 360deg)'
                    : 'conic-gradient(from 0deg, transparent 0deg, transparent 285deg, rgba(167,139,250,0.28) 360deg)',
                }}
              />
            )}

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

            <div
              className={`relative z-10 flex h-11 w-11 items-center justify-center rounded-full border transition-all ${
                isDetected
                  ? 'border-violet-200/80 bg-gradient-to-br from-[#8B5CF6] to-[#6D28D9] text-white shadow-[0_0_24px_rgba(139,92,246,0.75)]'
                  : 'border-violet-300/40 bg-[#251C4D] text-violet-200'
              }`}
            >
              {isDetected ? (
                <UserCheck className="h-5 w-5" />
              ) : (
                <UserX className="h-5 w-5 text-violet-300/70" />
              )}
            </div>
          </div>
        </div>

        {/* Metrics Footer */}
        <div className="grid grid-cols-2 gap-2.5">
          <div className="rounded-2xl border border-[#EDE9FE] bg-[#FAF8FF] p-3">
            <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#64748B]">
              <Users className="h-3 w-3 text-[#7C3AED]" />
              People Count
            </div>
            <p className="mt-1 font-mono font-tabular text-xl font-bold text-[#1E1B4B]">
              {isOffline
                ? '--'
                : count !== null
                ? count
                : radarProvidesCount
                ? 'N/A'
                : 'Unsupported'}
            </p>
            <p className="text-[10px] text-[#64748B]">
              {!radarProvidesCount
                ? 'Presence-only sensor'
                : count !== null
                ? 'Reported by radar'
                : 'No count field'}
            </p>
          </div>

          <div className="rounded-2xl border border-[#EDE9FE] bg-[#FAF8FF] p-3">
            <div className="text-[10px] font-bold uppercase tracking-wider text-[#64748B]">
              Radar Link
            </div>
            <p
              className={`mt-1 text-sm font-bold ${
                isDemo || connectionStatus === 'connected' ? 'text-emerald-700' : 'text-rose-700'
              }`}
            >
              {isDemo ? 'Demo Active' : connectionStatus === 'connected' ? 'Online' : 'Offline'}
            </p>
            <p className="mt-0.5 text-[10px] text-[#64748B]">
              {isDetected ? 'Active scan lock' : 'Idle sweep mode'}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
