import { useMemo } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BarChart3, Calendar, DollarSign, Info, TrendingUp, Zap } from 'lucide-react';
import { buildAnalyticsSeries } from '../services/sensorService';

const TOOLTIP_STYLE = {
  backgroundColor: 'rgba(6, 14, 28, 0.96)',
  borderColor: 'rgba(0, 245, 212, 0.42)',
  borderRadius: '12px',
  fontSize: '12px',
  color: '#f1f5f9',
  boxShadow: '0 10px 28px rgba(0,0,0,0.65)',
};

export default function AnalyticsView({ telemetry, config }) {
  const isDemo = config.mode === 'demo';
  const energyKwh = telemetry.energy_kwh;
  const hasEnergy = typeof energyKwh === 'number' && energyKwh > 0;

  const series = useMemo(
    () => buildAnalyticsSeries(energyKwh, config.electricityRatePerKwh, isDemo),
    [energyKwh, config.electricityRatePerKwh, isDemo]
  );

  const peakHour = useMemo(() => {
    if (!hasEnergy) return null;
    return series.hourly.reduce((best, curr) => {
      const val = curr.measured ?? curr.projected ?? 0;
      const bestVal = best.measured ?? best.projected ?? 0;
      return val > bestVal ? curr : best;
    }, series.hourly[0]);
  }, [series.hourly, hasEnergy]);

  const weeklyTotal = hasEnergy
    ? series.daily.reduce((sum, d) => sum + d.thisWeek, 0).toFixed(2)
    : '--';
  const estTodayCost = hasEnergy
    ? (energyKwh * config.electricityRatePerKwh).toFixed(2)
    : '--';
  const estMonthlyCost = hasEnergy
    ? (series.monthly[series.monthly.length - 1]?.estimatedCost ?? 0).toFixed(2)
    : '--';

  const kpis = [
    {
      label: "Today's Energy",
      value: hasEnergy ? energyKwh.toFixed(2) : '--',
      unit: 'kWh',
      badge: isDemo ? 'Demo Reading' : hasEnergy ? 'Measured' : 'Offline',
      icon: Zap,
      ring: 'border-teal-400/50 bg-teal-500/18 text-teal-200 shadow-[0_0_20px_rgba(0,245,212,0.4)]',
      glow: 'rgba(0, 245, 212, 0.25)',
      accentText: 'text-teal-200',
    },
    {
      label: 'Peak Usage Window',
      value: peakHour ? peakHour.hour : '--:--',
      unit: '',
      badge: 'Estimated Peak',
      icon: TrendingUp,
      ring: 'border-orange-400/50 bg-orange-500/18 text-orange-200 shadow-[0_0_20px_rgba(249,115,22,0.4)]',
      glow: 'rgba(249, 115, 22, 0.26)',
      accentText: 'text-orange-200',
    },
    {
      label: 'Weekly Total',
      value: weeklyTotal,
      unit: 'kWh',
      badge: 'Estimated Projection',
      icon: Calendar,
      ring: 'border-cyan-400/50 bg-cyan-500/18 text-cyan-200 shadow-[0_0_20px_rgba(34,211,238,0.4)]',
      glow: 'rgba(34, 211, 238, 0.25)',
      accentText: 'text-cyan-200',
    },
    {
      label: 'Est. Energy Cost',
      value: hasEnergy ? `${config.currencySymbol}${estTodayCost}` : '--',
      unit: 'today',
      badge: hasEnergy ? `Month: ${config.currencySymbol}${estMonthlyCost}` : 'No data',
      icon: DollarSign,
      ring: 'border-purple-400/50 bg-purple-500/18 text-purple-200 shadow-[0_0_20px_rgba(167,139,250,0.4)]',
      glow: 'rgba(139, 92, 246, 0.26)',
      accentText: 'text-purple-200',
    },
  ];

  return (
    <div className="animate-page-enter flex flex-col gap-5">
      {/* Transparency Banner */}
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-cyan-400/28 bg-gradient-to-r from-cyan-500/10 via-teal-500/8 to-purple-500/10 px-4 py-3 text-xs text-cyan-100">
        <Info className="h-4 w-4 shrink-0 text-cyan-300" />
        <p className="leading-relaxed">
          <strong className="text-white">Data Provenance:</strong>{' '}
          {isDemo
            ? 'Demo mode active — charts show simulated baseline curves derived from current demo kWh. '
            : 'Live hardware mode — measured values reflect your sensor stream. '}
          Projected hourly curves, weekly comparisons, and cost figures are labeled{' '}
          <span className="rounded bg-amber-500/20 px-1.5 py-0.5 font-semibold text-amber-200">
            Estimated
          </span>{' '}
          at {config.currencySymbol}
          {config.electricityRatePerKwh.toFixed(2)}/kWh.
        </p>
      </div>

      {/* Glowing KPI Orb Tiles */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className="glass-card rounded-3xl p-5 overflow-hidden"
              style={{ boxShadow: `0 14px 36px -16px ${item.glow}, inset 0 1px 0 rgba(255,255,255,0.08)` }}
            >
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-medium text-slate-300">{item.label}</span>
                <div className="relative flex h-11 w-11 items-center justify-center">
                  <div className="absolute inset-0 rounded-full border border-dashed border-white/20 animate-orb-spin" />
                  <div className={`flex h-8 w-8 items-center justify-center rounded-full border ${item.ring}`}>
                    <Icon className="h-4 w-4" />
                  </div>
                </div>
              </div>
              <p className="mt-2 font-mono font-tabular text-2xl font-extrabold text-white">
                {item.value}{' '}
                {item.unit && (
                  <span className={`text-xs font-medium ${item.accentText}`}>{item.unit}</span>
                )}
              </p>
              <span className="mt-2 inline-flex rounded-full border border-white/12 bg-slate-950/60 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-slate-200">
                {item.badge}
              </span>
            </div>
          );
        })}
      </div>

      {/* Hourly Glowing Area Chart */}
      <section className="glass-card rounded-3xl p-5 sm:p-6 overflow-hidden">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-teal-200/80">
              24-Hour Spectrum
            </p>
            <h2 className="flex items-center gap-2 text-base font-bold text-white">
              <BarChart3 className="h-4.5 w-4.5 text-teal-300" />
              Hourly Energy Consumption (kWh)
            </h2>
          </div>
          <div className="flex items-center gap-3 text-[11px]">
            <span className="flex items-center gap-1.5 text-teal-200">
              <span className="h-2.5 w-2.5 rounded-sm bg-gradient-to-r from-emerald-400 to-cyan-400" />
              {isDemo ? 'Demo Active' : 'Measured'}
            </span>
            <span className="flex items-center gap-1.5 text-amber-200">
              <span className="h-2.5 w-2.5 rounded-sm bg-gradient-to-r from-amber-400 to-orange-500" />
              Estimated
            </span>
          </div>
        </div>
        <div className="h-64 w-full sm:h-72">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={series.hourly} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
              <defs>
                <linearGradient id="hourlyStrokeGrad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#10b981" />
                  <stop offset="50%" stopColor="#00f5d4" />
                  <stop offset="100%" stopColor="#38bdf8" />
                </linearGradient>
                <linearGradient id="hourlyMeas" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#00f5d4" stopOpacity={0.55} />
                  <stop offset="70%" stopColor="#3b82f6" stopOpacity={0.14} />
                  <stop offset="95%" stopColor="#00f5d4" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="hourlyProj" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#fb923c" stopOpacity={0.45} />
                  <stop offset="95%" stopColor="#a855f7" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
              <XAxis dataKey="hour" tick={{ fill: '#94a3b8', fontSize: 11 }} minTickGap={16} />
              <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} />
              <Tooltip contentStyle={TOOLTIP_STYLE} />
              <Area
                type="monotone"
                dataKey="measured"
                name={isDemo ? 'Demo Active (kWh)' : 'Measured (kWh)'}
                stroke="url(#hourlyStrokeGrad)"
                strokeWidth={2.8}
                fill="url(#hourlyMeas)"
                connectNulls
              />
              <Area
                type="monotone"
                dataKey="projected"
                name="Estimated (kWh)"
                stroke="#fb923c"
                strokeDasharray="6 4"
                strokeWidth={2.2}
                fill="url(#hourlyProj)"
                connectNulls
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Daily Gradient Bars & Weekly Glowing Line */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <section className="glass-card rounded-3xl p-5 sm:p-6">
          <div className="mb-4">
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-cyan-200/80">
              Weekly Compare
            </p>
            <h3 className="text-base font-bold text-white">Daily Consumption (kWh)</h3>
            <p className="text-xs text-slate-400">This week vs. previous week (Estimated model)</p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={series.daily} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                <defs>
                  <linearGradient id="dailyThisGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#00f5d4" />
                    <stop offset="100%" stopColor="#0ea5e9" stopOpacity={0.78} />
                  </linearGradient>
                  <linearGradient id="dailyLastGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#c4b5fd" />
                    <stop offset="100%" stopColor="#6366f1" stopOpacity={0.78} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
                <XAxis dataKey="day" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} />
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar
                  dataKey="thisWeek"
                  name="This Week (kWh)"
                  fill="url(#dailyThisGrad)"
                  radius={[8, 8, 2, 2]}
                />
                <Bar
                  dataKey="lastWeek"
                  name="Last Week (kWh)"
                  fill="url(#dailyLastGrad)"
                  radius={[8, 8, 2, 2]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="glass-card rounded-3xl p-5 sm:p-6">
          <div className="mb-4">
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-purple-200/80">
              Trend Line
            </p>
            <h3 className="text-base font-bold text-white">Weekly Energy vs Baseline</h3>
            <p className="text-xs text-slate-400">Glowing multi-week usage trajectory (kWh)</p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={series.weekly} margin={{ top: 10, right: 10, left: -16, bottom: 0 }}>
                <defs>
                  <linearGradient id="weeklyGlowStroke" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#10b981" />
                    <stop offset="50%" stopColor="#22d3ee" />
                    <stop offset="100%" stopColor="#a78bfa" />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
                <XAxis dataKey="week" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} />
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Line
                  type="monotone"
                  dataKey="kwh"
                  name="Weekly Usage (kWh)"
                  stroke="url(#weeklyGlowStroke)"
                  strokeWidth={3}
                  dot={{ r: 5, fill: '#00f5d4', stroke: '#040916', strokeWidth: 2 }}
                  activeDot={{ r: 7, fill: '#a78bfa' }}
                />
                <Line
                  type="monotone"
                  dataKey="baseline"
                  name="Target Baseline"
                  stroke="#fb923c"
                  strokeWidth={2}
                  strokeDasharray="6 4"
                  dot={{ r: 3.5, fill: '#fbbf24' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Monthly Gradient Bar Chart */}
      <section className="glass-card rounded-3xl p-5 sm:p-6">
        <div className="mb-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-orange-200/80">
            6-Month Forecast
          </p>
          <h3 className="text-base font-bold text-white">Monthly Energy &amp; Estimated Billing</h3>
          <p className="text-xs text-slate-400">
            Multi-hue kWh usage paired with estimated cost ({config.currencySymbol}/month)
          </p>
        </div>
        <div className="h-64 w-full sm:h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={series.monthly} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
              <defs>
                <linearGradient id="monthKwhGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#34d399" />
                  <stop offset="55%" stopColor="#22d3ee" />
                  <stop offset="100%" stopColor="#0f766e" stopOpacity={0.8} />
                </linearGradient>
                <linearGradient id="monthCostGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#fde047" />
                  <stop offset="55%" stopColor="#fb923c" />
                  <stop offset="100%" stopColor="#ea580c" stopOpacity={0.82} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
              <XAxis dataKey="month" tick={{ fill: '#94a3b8', fontSize: 11 }} />
              <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} />
              <Tooltip contentStyle={TOOLTIP_STYLE} />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
              <Bar dataKey="kwh" name="Energy (kWh)" fill="url(#monthKwhGrad)" radius={[8, 8, 2, 2]} />
              <Bar
                dataKey="estimatedCost"
                name={`Est. Cost (${config.currencySymbol})`}
                fill="url(#monthCostGrad)"
                radius={[8, 8, 2, 2]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
}
