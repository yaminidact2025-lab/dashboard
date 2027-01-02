import {
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  Droplets,
  Minus,
} from 'lucide-react';
import { computeTrend, getHumidityState } from '../utils/climateState';

export default function HumidityCard({ telemetry, history }) {
  const humidity = telemetry.humidity;
  const hasHumidity = typeof humidity === 'number';
  const state = getHumidityState(humidity);
  const trend = computeTrend(history, 'humidity');
  const pct = hasHumidity ? Math.max(0, Math.min(100, humidity)) : 0;

  const validHum = Array.isArray(history)
    ? history.map((p) => p.humidity).filter((v) => typeof v === 'number' && !Number.isNaN(v))
    : [];
  const pctChange =
    validHum.length >= 2 && validHum[0] !== 0
      ? ((validHum[validHum.length - 1] - validHum[0]) / Math.abs(validHum[0])) * 100
      : null;

  const TrendIcon =
    trend === 'rising' ? ArrowUpRight : trend === 'falling' ? ArrowDownRight : Minus;
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - pct / 100);

  return (
    <section
      className="relative overflow-hidden rounded-3xl border border-[#E5DFF5] p-5 transition-all duration-300 flex flex-col justify-between gap-4 hover:border-[#C4B5FD] hover:shadow-[0_14px_30px_-14px_rgba(124,58,237,0.18)]"
      style={{
        background: 'linear-gradient(150deg, #FFFFFF 0%, #F5F3FF 60%, #EDE9FE 100%)',
      }}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#DDD6FE] bg-[#F5F3FF] text-[#7C3AED]">
            <Droplets className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#7C3AED]">
              Humidity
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

      {/* Main Value & Subtle Circular Moisture Gauge */}
      <div className="flex items-center justify-between gap-4 py-1">
        <div>
          <p className="font-mono font-tabular text-4xl font-extrabold tracking-tight text-[#1E1B4B]">
            {hasHumidity ? Math.round(humidity) : '--'}
            <span className="ml-1 text-lg font-bold text-[#7C3AED]">%</span>
          </p>
          <p className="mt-1 flex flex-wrap items-center gap-1.5 text-xs font-semibold text-[#64748B]">
            <TrendIcon className="h-3.5 w-3.5 text-[#7C3AED]" />
            <span className="capitalize">{trend} trend</span>
            {pctChange !== null && (
              <span
                className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] font-bold ${
                  pctChange > 0.5
                    ? 'bg-violet-100 text-violet-700'
                    : pctChange < -0.5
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
              background: 'radial-gradient(circle, rgba(124,58,237,0.24), transparent 72%)',
            }}
          />
          <svg viewBox="0 0 132 132" className="relative h-full w-full -rotate-90">
            <defs>
              <linearGradient id="humLavGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#A78BFA" />
                <stop offset="55%" stopColor="#7C3AED" />
                <stop offset="100%" stopColor="#4F46E5" />
              </linearGradient>
            </defs>
            <circle
              cx="66"
              cy="66"
              r={radius}
              fill="#FFFFFF"
              stroke="#EDE9FE"
              strokeWidth="9"
            />
            <circle
              cx="66"
              cy="66"
              r={radius}
              fill="none"
              stroke="url(#humLavGrad)"
              strokeWidth="9"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              style={{ transition: 'stroke-dashoffset 0.7s cubic-bezier(0.22,1,0.36,1)' }}
            />
          </svg>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <Droplets className="h-5 w-5 text-[#7C3AED]" />
            <span className="mt-0.5 text-[9px] font-bold uppercase tracking-wider text-[#64748B]">
              RH
            </span>
          </div>
        </div>
      </div>

      {state.warning && state.warningText && (
        <div className="flex items-center gap-2 rounded-xl border border-violet-300 bg-violet-50 px-3 py-2 text-[11px] font-semibold text-violet-800">
          <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-violet-600" />
          <span>{state.warningText}</span>
        </div>
      )}
    </section>
  );
}
