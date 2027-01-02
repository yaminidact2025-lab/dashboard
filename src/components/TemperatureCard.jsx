import {
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  Minus,
  Thermometer,
} from 'lucide-react';
import { computeTrend, getTemperatureState } from '../utils/climateState';

export default function TemperatureCard({ telemetry, history }) {
  const temp = telemetry.temperature;
  const state = getTemperatureState(temp);
  const trend = computeTrend(history, 'temperature');
  const hasTemp = typeof temp === 'number';

  const validTemps = Array.isArray(history)
    ? history.map((p) => p.temperature).filter((v) => typeof v === 'number' && !Number.isNaN(v))
    : [];
  const pctChange =
    validTemps.length >= 2 && validTemps[0] !== 0
      ? ((validTemps[validTemps.length - 1] - validTemps[0]) / Math.abs(validTemps[0])) * 100
      : null;

  const pct = hasTemp ? Math.max(0, Math.min(1, (temp - 10) / 35)) : 0;
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - pct * 0.8);
  const TrendIcon =
    trend === 'rising' ? ArrowUpRight : trend === 'falling' ? ArrowDownRight : Minus;

  return (
    <section
      className="relative overflow-hidden rounded-3xl border border-[#E5DFF5] p-5 transition-all duration-300 flex flex-col justify-between gap-4 hover:border-[#C4B5FD] hover:shadow-[0_14px_30px_-14px_rgba(124,58,237,0.18)]"
      style={{
        background: 'linear-gradient(150deg, #FFFFFF 0%, #F8F5FF 60%, #F3EFFE 100%)',
      }}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#FED7AA] bg-[#FFF7ED] text-[#EA580C]">
            <Thermometer className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#7C3AED]">
              Temperature
            </p>
            <h3 className="text-sm font-bold text-[#1E1B4B]">SHT31-D Sensor</h3>
          </div>
        </div>

        <span
          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${state.badgeClass}`}
        >
          <span
            className="h-1.5 w-1.5 rounded-full"
            style={{ backgroundColor: state.accent }}
          />
          {state.shortLabel}
        </span>
      </div>

      {/* Main Value & Subtle Circular Ring */}
      <div className="flex items-center justify-between gap-4 py-1">
        <div>
          <p className="font-mono font-tabular text-4xl font-extrabold tracking-tight text-[#1E1B4B]">
            {hasTemp ? temp.toFixed(1) : '--'}
            <span className="ml-1 text-lg font-bold text-[#EA580C]">°C</span>
          </p>
          <p className="mt-1 flex flex-wrap items-center gap-1.5 text-xs font-semibold text-[#64748B]">
            <TrendIcon className="h-3.5 w-3.5 text-[#7C3AED]" />
            <span className="capitalize">{trend} trend</span>
            {pctChange !== null && (
              <span
                className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] font-bold ${
                  pctChange > 0.2
                    ? 'bg-orange-100 text-orange-700'
                    : pctChange < -0.2
                    ? 'bg-emerald-100 text-emerald-700'
                    : 'bg-[#EDE9FE] text-[#6D28D9]'
                }`}
              >
                {pctChange >= 0 ? '+' : ''}
                {pctChange.toFixed(1)}%
              </span>
            )}
          </p>
          <p className="mt-0.5 text-[11px] text-[#64748B]">{state.label}</p>
        </div>

        <div className="relative flex h-[126px] w-[126px] shrink-0 items-center justify-center">
          <div
            className="absolute inset-2 rounded-full blur-lg animate-orb-breathe"
            style={{
              background:
                state.key === 'hot'
                  ? 'radial-gradient(circle, rgba(220,38,38,0.28), transparent 72%)'
                  : state.key === 'cold'
                  ? 'radial-gradient(circle, rgba(99,102,241,0.26), transparent 72%)'
                  : 'radial-gradient(circle, rgba(249,115,22,0.26), transparent 72%)',
            }}
          />
          <svg viewBox="0 0 132 132" className="relative h-full w-full -rotate-[230deg]">
            <circle
              cx="66"
              cy="66"
              r={radius}
              fill="#FFFFFF"
              stroke="#EDE9FE"
              strokeWidth="9"
              strokeDasharray={`${circumference * 0.8} ${circumference}`}
              strokeLinecap="round"
            />
            <circle
              cx="66"
              cy="66"
              r={radius}
              fill="none"
              stroke={state.key === 'cold' ? '#6366F1' : state.key === 'hot' ? '#DC2626' : '#F97316'}
              strokeWidth="9"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              strokeLinecap="round"
              style={{ transition: 'stroke-dashoffset 0.7s cubic-bezier(0.22,1,0.36,1)' }}
            />
          </svg>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <Thermometer className="h-5 w-5" style={{ color: state.key === 'cold' ? '#4F46E5' : '#EA580C' }} />
            <span className="mt-0.5 text-[9px] font-bold uppercase tracking-wider text-[#64748B]">
              I2C
            </span>
          </div>
        </div>
      </div>

      {state.warning && state.warningText && (
        <div className="flex items-center gap-2 rounded-xl border border-orange-300 bg-orange-50 px-3 py-2 text-[11px] font-semibold text-orange-800">
          <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-orange-600" />
          <span>{state.warningText}</span>
        </div>
      )}
    </section>
  );
}
