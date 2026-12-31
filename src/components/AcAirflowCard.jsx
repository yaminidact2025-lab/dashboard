import { useState } from 'react';
import { Fan, Power, Wind } from 'lucide-react';
import { getAirflowState } from '../utils/climateState';

export default function AcAirflowCard({
  telemetry,
  isDemo,
  acHardwareControlEnabled,
  onToggleAc,
}) {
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
      className="glass-card rounded-3xl p-5 overflow-hidden transition-all duration-500 h-full flex flex-col justify-between gap-4"
      style={{
        borderColor: acStatus ? '#087F83' : '#D1E9E5',
      }}
    >
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-500"
        style={{
          background: acStatus
            ? 'radial-gradient(circle at 50% 42%, rgba(221,245,241,0.55), transparent 72%)'
            : 'radial-gradient(circle at 50% 42%, rgba(209,233,229,0.22), transparent 72%)',
        }}
      />

      <div className="relative z-10 flex h-full flex-col justify-between gap-4">
        {/* Header */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div
              className={`flex h-10 w-10 items-center justify-center rounded-xl border transition-all duration-500 ${
                acStatus
                  ? 'border-[#D1E9E5] bg-[#DDF5F1] text-[#087F83]'
                  : 'border-[#087F83]/15 bg-white/45 text-[#64748B]'
              }`}
            >
              <Wind className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#087F83]">
                AC Power Control
              </p>
              <h3 className="text-sm font-bold text-[#263A45]">Air Conditioner</h3>
            </div>
          </div>

          <div className="flex flex-col items-end gap-1">
            <span
              className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider transition-all ${
                acStatus
                  ? 'border-[#D1E9E5] bg-[#DDF5F1] text-[#087F83]'
                  : isOffline
                  ? 'border-amber-300 bg-amber-50 text-amber-800'
                  : 'border-[#087F83]/15 bg-white/45 text-[#64748B]'
              }`}
            >
              {isOffline ? 'OFFLINE' : acStatus ? 'ON' : 'OFF'}
            </span>
            {(!acHardwareControlEnabled || isDemo) && (
              <span className="rounded border border-amber-200 bg-amber-50 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-amber-800">
                Demo
              </span>
            )}
          </div>
        </div>

        {/* Center Interactive Power Orb (no AC machine graphic) */}
        <div className="flex flex-col items-center justify-center py-1">
          <button
            type="button"
            disabled={busy}
            onClick={handleToggle}
            role="switch"
            aria-checked={acStatus}
            aria-label="Toggle Air Conditioner ON or OFF"
            className={`group relative flex h-[186px] w-[186px] cursor-pointer items-center justify-center rounded-full focus:outline-none focus:ring-4 focus:ring-[#DDF5F1] ${
              busy ? 'opacity-65 cursor-wait' : ''
            }`}
          >
            {acStatus && (
              <>
                <div
                  className="absolute h-28 w-28 rounded-full border animate-ripple-expand"
                  style={{ borderColor: 'rgba(8, 127, 131, 0.45)' }}
                />
                <div
                  className="absolute h-28 w-28 rounded-full border animate-ripple-expand"
                  style={{ borderColor: 'rgba(8, 127, 131, 0.3)', animationDelay: '1.3s' }}
                />
              </>
            )}

            <div
              className={`absolute inset-0 rounded-full border border-dashed transition-colors ${
                acStatus
                  ? 'border-[#087F83]/50 animate-orb-spin-fast'
                  : 'border-[#D1E9E5]'
              }`}
            />

            <div
              className={`absolute inset-4 rounded-full border transition-all duration-300 ${
                acStatus
                  ? 'border-[#066669] bg-gradient-to-br from-[#087F83] to-[#066669] shadow-[0_14px_28px_-10px_rgba(8,127,131,0.5)] group-hover:from-[#066669] group-hover:to-[#066669]'
                  : 'border-[#D1E9E5] bg-[#DDF5F1]/45 group-hover:border-[#087F83]/50 group-hover:bg-[#DDF5F1]/75'
              }`}
            />

            <div className="relative z-10 flex flex-col items-center text-center">
              <Power
                className={`mb-1.5 h-7 w-7 transition-transform duration-200 group-hover:scale-110 ${
                  acStatus ? 'text-[#FFFFFF]' : 'text-[#64748B]'
                }`}
              />
              <span
                className={`text-2xl font-extrabold tracking-tight ${
                  acStatus
                    ? 'text-[#FFFFFF]'
                    : isOffline
                    ? 'text-amber-700'
                    : 'text-[#263A45]'
                }`}
              >
                {isOffline ? 'OFFLINE' : acStatus ? 'ON' : 'OFF'}
              </span>
              <span
                className={`mt-1 text-[10px] font-semibold uppercase tracking-widest ${
                  acStatus ? 'text-[#DDF5F1]' : 'text-[#64748B]'
                }`}
              >
                {acStatus ? 'Cooling Active' : 'Tap to Switch ON'}
              </span>
            </div>
          </button>
        </div>

        {/* Toggle Strip & Key Metrics */}
        <div className="flex flex-col gap-2.5">
          <div className="flex items-center justify-between gap-3 rounded-xl border border-[#D1E9E5] bg-[#DDF5F1]/45 px-3.5 py-2.5">
            <div className="min-w-0">
              <p className="text-xs font-bold text-[#263A45]">
                {acStatus ? 'Cooling Active' : 'Cooling Standby'}
              </p>
              <p className="truncate text-[10px] text-[#64748B]">
                {(!acHardwareControlEnabled || isDemo)
                  ? 'Demo switch control'
                  : 'Hardware relay control'}
              </p>
            </div>
            <button
              type="button"
              disabled={busy}
              onClick={handleToggle}
              role="switch"
              aria-checked={acStatus}
              aria-label="Toggle Air Conditioner"
              className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full border p-0.5 transition-all duration-300 ${
                acStatus
                  ? 'border-[#087F83] bg-[#087F83] hover:bg-[#066669]'
                  : 'border-[#087F83]/15 bg-white/45'
              } ${busy ? 'opacity-60 cursor-wait' : ''}`}
            >
              <span
                className={`h-5.5 w-5.5 rounded-full shadow-sm transition-transform duration-300 flex items-center justify-center ${
                  acStatus ? 'translate-x-5 bg-[#FFFFFF]' : 'translate-x-0 bg-[#D1E9E5]'
                }`}
              >
                <Power className={`h-2.5 w-2.5 ${acStatus ? 'text-[#087F83]' : 'text-[#64748B]'}`} />
              </span>
            </button>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div className="rounded-xl border border-white/55 bg-white/40 p-2 text-center backdrop-blur-xs">
              <p className="text-[9px] font-bold uppercase tracking-wider text-[#64748B]">Airflow</p>
              <p className="mt-0.5 font-mono text-xs font-bold text-[#263A45]">
                {airflow !== null ? `${Math.round(airflow)}%` : '--'}
              </p>
            </div>
            <div className="rounded-xl border border-white/55 bg-white/40 p-2 text-center backdrop-blur-xs">
              <p className="text-[9px] font-bold uppercase tracking-wider text-[#64748B]">Fan</p>
              <p className="mt-0.5 flex items-center justify-center gap-1 text-xs font-bold text-[#263A45]">
                <Fan
                  className={`h-3 w-3 text-[#087F83] ${acStatus ? 'animate-spin' : ''}`}
                  style={
                    acStatus
                      ? { animationDuration: `${Math.max(0.7, 3.2 - flow.speedFactor * 0.9)}s` }
                      : undefined
                  }
                />
                <span className="truncate">{fanSpeedLabel.split(' ')[0]}</span>
              </p>
            </div>
            <div className="rounded-xl border border-white/55 bg-white/40 p-2 text-center backdrop-blur-xs">
              <p className="text-[9px] font-bold uppercase tracking-wider text-[#64748B]">Mode</p>
              <p className="mt-0.5 truncate text-xs font-bold text-[#087F83]">
                {!acStatus ? 'Idle' : temp !== null && temp > 26 ? 'Cool' : 'Eco'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
