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
  backgroundColor: '#FFFFFF',
  borderColor: '#D1E9E5',
  borderRadius: '12px',
  fontSize: '12px',
  color: '#263A45',
  boxShadow: '0 10px 26px rgba(38, 58, 69, 0.12)',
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
      ring: 'border-[#D1E9E5] bg-[#DDF5F1] text-[#087F83]',
      accentText: 'text-[#087F83]',
    },
    {
      label: 'Peak Usage Window',
      value: peakHour ? peakHour.hour : '--:--',
      unit: '',
      badge: 'Estimated Peak',
      icon: TrendingUp,
      ring: 'border-orange-200 bg-orange-50 text-orange-600',
      accentText: 'text-orange-600',
    },
    {
      label: 'Weekly Total',
      value: weeklyTotal,
      unit: 'kWh',
      badge: 'Estimated Projection',
      icon: Calendar,
      ring: 'border-[#D1E9E5] bg-[#DDF5F1] text-[#087F83]',
      accentText: 'text-[#087F83]',
    },
    {
      label: 'Est. Energy Cost',
      value: hasEnergy ? `${config.currencySymbol}${estTodayCost}` : '--',
      unit: 'today',
      badge: hasEnergy ? `Month: ${config.currencySymbol}${estMonthlyCost}` : 'No data',
      icon: DollarSign,
      ring: 'border-[#D1E9E5] bg-[#DDF5F1] text-[#087F83]',
      accentText: 'text-[#087F83]',
    },
  ];

  return (
    <div className="animate-page-enter flex flex-col gap-5">
      {/* Transparency Banner */}
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-[#D1E9E5] bg-[#DDF5F1]/70 px-4 py-3 text-xs text-[#263A45]">
        <Info className="h-4 w-4 shrink-0 text-[#087F83]" />
        <p className="leading-relaxed">
          <strong>Data Provenance:</strong>{' '}
          {isDemo
            ? 'Demo mode active — charts show simulated baseline curves derived from current demo kWh. '
            : 'Live hardware mode — measured values reflect your sensor stream. '}
          Projected hourly curves, weekly comparisons, and cost figures are labeled{' '}
          <span className="rounded bg-amber-100 px-1.5 py-0.5 font-semibold text-amber-800">
            Estimated
          </span>{' '}
          at {config.currencySymbol}
          {config.electricityRatePerKwh.toFixed(2)}/kWh.
        </p>
      </div>

      {/* KPI Tiles */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.label} className="glass-card rounded-3xl p-5 overflow-hidden">
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-semibold text-[#64748B]">{item.label}</span>
                <div className="relative flex h-11 w-11 items-center justify-center">
                  <div className="absolute inset-0 rounded-full border border-dashed border-[#087F83]/30 animate-orb-spin" />
                  <div className={`flex h-8 w-8 items-center justify-center rounded-full border ${item.ring}`}>
                    <Icon className="h-4 w-4" />
                  </div>
                </div>
              </div>
              <p className="mt-2 font-mono font-tabular text-2xl font-extrabold text-[#263A45]">
                {item.value}{' '}
                {item.unit && (
                  <span className={`text-xs font-semibold ${item.accentText}`}>{item.unit}</span>
                )}
              </p>
              <span className="mt-2 inline-flex rounded-full border border-[#D1E9E5] bg-[#DDF5F1]/50 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#087F83]">
                {item.badge}
              </span>
            </div>
          );
        })}
      </div>

      {/* Hourly Consumption Graph */}
      <section className="glass-card rounded-3xl p-5 sm:p-6 overflow-hidden">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#087F83]">
              24-Hour Spectrum
            </p>
            <h2 className="flex items-center gap-2 text-base font-bold text-[#263A45]">
              <BarChart3 className="h-4.5 w-4.5 text-[#087F83]" />
              Hourly Energy Consumption (kWh)
            </h2>
          </div>
          <div className="flex items-center gap-3 text-[11px] font-semibold">
            <span className="flex items-center gap-1.5 text-[#087F83]">
              <span className="h-2.5 w-2.5 rounded-sm bg-[#087F83]" />
              {isDemo ? 'Demo Active' : 'Measured'}
            </span>
            <span className="flex items-center gap-1.5 text-orange-700">
              <span className="h-2.5 w-2.5 rounded-sm bg-orange-500" />
              Estimated
            </span>
          </div>
        </div>
        <div className="h-64 w-full sm:h-72">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={series.hourly} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
              <defs>
                <linearGradient id="hourlyMeas" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#087F83" stopOpacity={0.32} />
                  <stop offset="95%" stopColor="#DDF5F1" stopOpacity={0.04} />
                </linearGradient>
                <linearGradient id="hourlyProj" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f97316" stopOpacity={0.26} />
                  <stop offset="95%" stopColor="#f97316" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#D1E9E5" />
              <XAxis dataKey="hour" tick={{ fill: '#64748B', fontSize: 11 }} minTickGap={16} />
              <YAxis tick={{ fill: '#64748B', fontSize: 11 }} />
              <Tooltip contentStyle={TOOLTIP_STYLE} />
              <Area
                type="monotone"
                dataKey="measured"
                name={isDemo ? 'Demo Active (kWh)' : 'Measured (kWh)'}
                stroke="#087F83"
                strokeWidth={2.6}
                fill="url(#hourlyMeas)"
                connectNulls
              />
              <Area
                type="monotone"
                dataKey="projected"
                name="Estimated (kWh)"
                stroke="#ea580c"
                strokeDasharray="6 4"
                strokeWidth={2.2}
                fill="url(#hourlyProj)"
                connectNulls
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Daily & Weekly */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <section className="glass-card rounded-3xl p-5 sm:p-6">
          <div className="mb-4">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#087F83]">
              Weekly Compare
            </p>
            <h3 className="text-base font-bold text-[#263A45]">Daily Consumption (kWh)</h3>
            <p className="text-xs text-[#64748B]">This week vs. previous week (Estimated model)</p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={series.daily} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                <defs>
                  <linearGradient id="dailyThisGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#066669" />
                    <stop offset="100%" stopColor="#087F83" />
                  </linearGradient>
                  <linearGradient id="dailyLastGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#64748B" />
                    <stop offset="100%" stopColor="#D1E9E5" />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#D1E9E5" />
                <XAxis dataKey="day" tick={{ fill: '#64748B', fontSize: 11 }} />
                <YAxis tick={{ fill: '#64748B', fontSize: 11 }} />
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
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#087F83]">
              Trend Line
            </p>
            <h3 className="text-base font-bold text-[#263A45]">Weekly Energy vs Baseline</h3>
            <p className="text-xs text-[#64748B]">Multi-week usage trajectory (kWh)</p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={series.weekly} margin={{ top: 10, right: 10, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#D1E9E5" />
                <XAxis dataKey="week" tick={{ fill: '#64748B', fontSize: 11 }} />
                <YAxis tick={{ fill: '#64748B', fontSize: 11 }} />
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Line
                  type="monotone"
                  dataKey="kwh"
                  name="Weekly Usage (kWh)"
                  stroke="#087F83"
                  strokeWidth={3}
                  dot={{ r: 5, fill: '#087F83', stroke: '#FFFFFF', strokeWidth: 2 }}
                  activeDot={{ r: 7, fill: '#066669' }}
                />
                <Line
                  type="monotone"
                  dataKey="baseline"
                  name="Target Baseline"
                  stroke="#263A45"
                  strokeWidth={2}
                  strokeDasharray="6 4"
                  dot={{ r: 3.5, fill: '#263A45' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Monthly Bar Chart */}
      <section className="glass-card rounded-3xl p-5 sm:p-6">
        <div className="mb-4">
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#087F83]">
            6-Month Forecast
          </p>
          <h3 className="text-base font-bold text-[#263A45]">Monthly Energy &amp; Estimated Billing</h3>
          <p className="text-xs text-[#64748B]">
            kWh usage paired with estimated cost ({config.currencySymbol}/month)
          </p>
        </div>
        <div className="h-64 w-full sm:h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={series.monthly} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
              <defs>
                <linearGradient id="monthKwhGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#066669" />
                  <stop offset="100%" stopColor="#087F83" />
                </linearGradient>
                <linearGradient id="monthCostGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#263A45" />
                  <stop offset="100%" stopColor="#64748B" />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#D1E9E5" />
              <XAxis dataKey="month" tick={{ fill: '#64748B', fontSize: 11 }} />
              <YAxis tick={{ fill: '#64748B', fontSize: 11 }} />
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
