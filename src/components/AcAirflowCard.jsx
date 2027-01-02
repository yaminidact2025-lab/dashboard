import { useState } from 'react';
import { Fan, Power, Snowflake, Wind } from 'lucide-react';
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
      className="relative overflow-hidden rounded-3xl border border-[#BBF7D0] p-5 transition-all duration-300 h-full flex flex-col justify-between gap-4 hover:shadow-[0_18px_36px_-14px_rgba(22,163,74,0.28)]"
      style={{
        background: 'linear-gradient(150deg, #F4FDF6 0%, #E3F9EA 52%, #D1F5DE 100%)',
        boxShadow: '0 12px 30px -14px rgba(22, 163, 74, 0.2), 0 2px 6px rgba(30, 27, 75, 0.04)',
      }}
    >
      <div className="relative z-10 flex h-full flex-col justify-between gap-4">
        {/* Header */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#86EFAC]/70 bg-white/85 text-[#16A34A] shadow-xs">
              <Wind className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#15803D]">
                AC Power Control
              </p>
              <h3 className="text-sm font-bold text-[#1E1B4B]">Air Conditioner</h3>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <span
              className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                acStatus
                  ? 'border-emerald-300 bg-emerald-600 text-white'
                  : isOffline
                  ? 'border-amber-300 bg-amber-100 text-amber-800'
                  : 'border-slate-300 bg-white text-slate-600'
              }`}
            >
              {isOffline ? 'OFFLINE' : acStatus ? 'ON' : 'OFF'}
            </span>
            <span className="rounded-full border border-[#86EFAC] bg-white/85 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#15803D]">
              AUTO
            </span>
          </div>
        </div>

        {/* Large Glowing Circular Green AC Power Button */}
        <div className="flex flex-col items-center justify-center py-1">
          <button
            type="button"
            disabled={busy}
            onClick={handleToggle}
            role="switch"
            aria-checked={acStatus}
            aria-label="Toggle Air Conditioner ON or OFF"
            className={`group relative flex h-[196px] w-[196px] cursor-pointer items-center justify-center rounded-full focus:outline-none focus:ring-4 focus:ring-emerald-200 ${
              busy ? 'opacity-65 cursor-wait' : ''
            }`}
          >
            {acStatus && (
              <>
                <div className="absolute h-36 w-36 rounded-full border border-emerald-400/45 animate-ripple-expand" />
                <div
                  className="absolute h-36 w-36 rounded-full border border-emerald-300/40 animate-ripple-expand"
                  style={{ animationDelay: '1.4s' }}
                />
              </>
            )}

            <div
              className={`absolute inset-3 rounded-full border transition-all duration-300 ${
                acStatus
                  ? 'border-emerald-200 bg-white/45 shadow-[0_0_38px_rgba(22,163,74,0.34)]'
                  : 'border-slate-200 bg-white/55'
              }`}
            />

            <div
              className={`absolute inset-6 rounded-full border-2 transition-all duration-300 ${
                acStatus
                  ? 'border-emerald-300/80 shadow-[0_14px_32px_-8px_rgba(22,163,74,0.62)]'
                  : 'border-slate-300/80 bg-[#E2E8F0]'
              }`}
              style={
                acStatus
                  ? { background: 'radial-gradient(circle at 35% 28%, #4ADE80 0%, #16A34A 62%, #15803D 100%)' }
                  : undefined
              }
            />

            <div className="relative z-10 flex flex-col items-center text-center">
              <Power
                className={`mb-1.5 h-7 w-7 transition-transform duration-200 group-hover:scale-110 ${
                  acStatus ? 'text-white' : 'text-slate-600'
                }`}
              />
              <span
                className={`text-xl font-extrabold tracking-tight ${
                  acStatus ? 'text-white' : isOffline ? 'text-amber-700' : 'text-[#1E1B4B]'
                }`}
              >
                {isOffline ? 'OFFLINE' : acStatus ? 'AC ON' : 'AC OFF'}
              </span>
              <span
                className={`mt-1 inline-flex items-center gap-1 text-[10px] font-semibold ${
                  acStatus ? 'text-emerald-50' : 'text-slate-500'
                }`}
              >
                {acStatus && <Snowflake className="h-3 w-3" />}
                {acStatus ? 'Cooling Active' : 'Cooling Standby'}
              </span>
            </div>
          </button>
        </div>

        {/* White rounded status container + Bottom three info boxes */}
        <div className="flex flex-col gap-2.5">
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/85 bg-white/92 px-3.5 py-2.5 shadow-xs">
            <div className="flex min-w-0 items-center gap-2.5">
              <span
                className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                  acStatus ? 'bg-emerald-500 shadow-[0_0_8px_rgba(34,197,94,0.8)]' : 'bg-slate-400'
                }`}
              />
              <div className="min-w-0">
                <p className="truncate text-xs font-bold text-[#1E1B4B]">
                  {acStatus ? 'Cooling Active' : 'Cooling Standby'}
                </p>
                <p className="truncate text-[10px] text-[#64748B]">
                  {!acHardwareControlEnabled || isDemo
                    ? 'Demo switch control – Simulated IR'
                    : 'Hardware IR control active'}
                </p>
              </div>
            </div>
            <button
              type="button"
              disabled={busy}
              onClick={handleToggle}
              role="switch"
              aria-checked={acStatus}
              aria-label="Toggle Air Conditioner"
              className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full border p-0.5 transition-colors duration-300 ${
                acStatus
                  ? 'border-emerald-600 bg-emerald-600 hover:bg-emerald-700'
                  : 'border-slate-300 bg-slate-200'
              } ${busy ? 'opacity-60 cursor-wait' : ''}`}
            >
              <span
                className={`h-5.5 w-5.5 rounded-full bg-white shadow-sm transition-transform duration-300 flex items-center justify-center ${
                  acStatus ? 'translate-x-5' : 'translate-x-0'
                }`}
              >
                <Power className={`h-2.5 w-2.5 ${acStatus ? 'text-emerald-600' : 'text-slate-500'}`} />
              </span>
            </button>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div className="rounded-2xl border border-white/85 bg-white/90 p-2.5 text-center shadow-xs">
              <p className="text-[9px] font-bold uppercase tracking-wider text-[#64748B]">Airflow</p>
              <p className="mt-0.5 font-mono text-xs font-extrabold text-[#1E1B4B]">
                {airflow !== null ? `${Math.round(airflow)}%` : '--'}
              </p>
            </div>
            <div className="rounded-2xl border border-white/85 bg-white/90 p-2.5 text-center shadow-xs">
              <p className="text-[9px] font-bold uppercase tracking-wider text-[#64748B]">Fan</p>
              <p className="mt-0.5 flex items-center justify-center gap-1 text-xs font-extrabold text-[#1E1B4B]">
                <Fan
                  className={`h-3 w-3 text-emerald-600 ${acStatus ? 'animate-spin' : ''}`}
                  style={
                    acStatus
                      ? { animationDuration: `${Math.max(0.7, 3.2 - flow.speedFactor * 0.9)}s` }
                      : undefined
                  }
                />
                <span className="truncate">{fanSpeedLabel.split(' ')[0]}</span>
              </p>
            </div>
            <div className="rounded-2xl border border-white/85 bg-white/90 p-2.5 text-center shadow-xs">
              <p className="text-[9px] font-bold uppercase tracking-wider text-[#64748B]">Mode</p>
              <p className="mt-0.5 truncate text-xs font-extrabold text-emerald-700">
                {!acStatus ? 'Idle' : temp !== null && temp > 26 ? 'Cool' : 'Eco'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
