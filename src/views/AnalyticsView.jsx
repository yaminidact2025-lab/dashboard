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
import { BarChart3, Calendar, IndianRupee, Info, TrendingUp, Zap } from 'lucide-react';
import { buildAnalyticsSeries } from '../services/sensorService';

const TOOLTIP_STYLE = {
  backgroundColor: '#FFFFFF',
  borderColor: '#E5DFF5',
  borderRadius: '12px',
  fontSize: '12px',
  color: '#1E1B4B',
  boxShadow: '0 10px 26px rgba(76, 29, 149, 0.14)',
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
      ring: 'border-[#FED7AA] bg-[#FFF7ED] text-[#EA580C]',
      accentText: 'text-[#EA580C]',
      badgeStyle: 'border-[#FED7AA] bg-[#FFF7ED] text-[#C2410C]',
    },
    {
      label: 'Peak Usage Window',
      value: peakHour ? peakHour.hour : '--:--',
      unit: '',
      badge: 'Estimated Peak',
      icon: TrendingUp,
      ring: 'border-[#DDD6FE] bg-[#F5F3FF] text-[#7C3AED]',
      accentText: 'text-[#7C3AED]',
      badgeStyle: 'border-[#DDD6FE] bg-[#F5F3FF] text-[#6D28D9]',
    },
    {
      label: 'Weekly Total',
      value: weeklyTotal,
      unit: 'kWh',
      badge: 'Estimated Projection',
      icon: Calendar,
      ring: 'border-emerald-200 bg-emerald-50 text-emerald-600',
      accentText: 'text-emerald-700',
      badgeStyle: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    },
    {
      label: 'Est. Energy Cost',
      value: hasEnergy ? `${config.currencySymbol}${estTodayCost}` : '--',
      unit: 'today',
      badge: hasEnergy ? `Month: ${config.currencySymbol}${estMonthlyCost}` : 'No data',
      icon: IndianRupee,
      ring: 'border-[#DDD6FE] bg-[#F5F3FF] text-[#7C3AED]',
      accentText: 'text-[#7C3AED]',
      badgeStyle: 'border-[#DDD6FE] bg-[#F5F3FF] text-[#6D28D9]',
    },
  ];

  return (
    <div className="animate-page-enter flex flex-col gap-5">
      {/* Transparency Banner */}
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-[#DDD6FE] bg-[#F5F3FF] px-4 py-3 text-xs text-[#1E1B4B]">
        <Info className="h-4 w-4 shrink-0 text-[#7C3AED]" />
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
                <div className={`flex h-9 w-9 items-center justify-center rounded-xl border ${item.ring}`}>
                  <Icon className="h-4.5 w-4.5" />
                </div>
              </div>
              <p className="mt-2 font-mono font-tabular text-2xl font-extrabold text-[#1E1B4B]">
                {item.value}{' '}
                {item.unit && (
                  <span className={`text-xs font-semibold ${item.accentText}`}>{item.unit}</span>
                )}
              </p>
              <span className={`mt-2 inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${item.badgeStyle}`}>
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
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#7C3AED]">
              24-Hour Spectrum
            </p>
            <h2 className="flex items-center gap-2 text-base font-bold text-[#1E1B4B]">
              <BarChart3 className="h-4.5 w-4.5 text-[#7C3AED]" />
              Hourly Energy Consumption (kWh)
            </h2>
          </div>
          <div className="flex items-center gap-3 text-[11px] font-semibold">
            <span className="flex items-center gap-1.5 text-[#7C3AED]">
              <span className="h-2.5 w-2.5 rounded-sm bg-[#7C3AED]" />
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
                <linearGradient id="hourlyMeasLav" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#7C3AED" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#EDE9FE" stopOpacity={0.04} />
                </linearGradient>
                <linearGradient id="hourlyProjOrg" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#F97316" stopOpacity={0.28} />
                  <stop offset="95%" stopColor="#FED7AA" stopOpacity={0.03} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#EDE9FE" />
              <XAxis dataKey="hour" tick={{ fill: '#64748B', fontSize: 11 }} minTickGap={16} />
              <YAxis tick={{ fill: '#64748B', fontSize: 11 }} />
              <Tooltip contentStyle={TOOLTIP_STYLE} />
              <Area
                type="monotone"
                dataKey="measured"
                name={isDemo ? 'Demo Active (kWh)' : 'Measured (kWh)'}
                stroke="#7C3AED"
                strokeWidth={2.6}
                fill="url(#hourlyMeasLav)"
                connectNulls
              />
              <Area
                type="monotone"
                dataKey="projected"
                name="Estimated (kWh)"
                stroke="#EA580C"
                strokeDasharray="6 4"
                strokeWidth={2.2}
                fill="url(#hourlyProjOrg)"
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
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#7C3AED]">
              Weekly Compare
            </p>
            <h3 className="text-base font-bold text-[#1E1B4B]">Daily Consumption (kWh)</h3>
            <p className="text-xs text-[#64748B]">This week vs. previous week (Estimated model)</p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={series.daily} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                <defs>
                  <linearGradient id="dailyThisPurp" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#7C3AED" />
                    <stop offset="100%" stopColor="#C4B5FD" />
                  </linearGradient>
                  <linearGradient id="dailyLastGrn" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#16A34A" />
                    <stop offset="100%" stopColor="#BBF7D0" />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#EDE9FE" />
                <XAxis dataKey="day" tick={{ fill: '#64748B', fontSize: 11 }} />
                <YAxis tick={{ fill: '#64748B', fontSize: 11 }} />
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar
                  dataKey="thisWeek"
                  name="This Week (kWh)"
                  fill="url(#dailyThisPurp)"
                  radius={[8, 8, 2, 2]}
                />
                <Bar
                  dataKey="lastWeek"
                  name="Last Week (kWh)"
                  fill="url(#dailyLastGrn)"
                  radius={[8, 8, 2, 2]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="glass-card rounded-3xl p-5 sm:p-6">
          <div className="mb-4">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#7C3AED]">
              Trend Line
            </p>
            <h3 className="text-base font-bold text-[#1E1B4B]">Weekly Energy vs Baseline</h3>
            <p className="text-xs text-[#64748B]">Multi-week usage trajectory (kWh)</p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={series.weekly} margin={{ top: 10, right: 10, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EDE9FE" />
                <XAxis dataKey="week" tick={{ fill: '#64748B', fontSize: 11 }} />
                <YAxis tick={{ fill: '#64748B', fontSize: 11 }} />
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Line
                  type="monotone"
                  dataKey="kwh"
                  name="Weekly Usage (kWh)"
                  stroke="#7C3AED"
                  strokeWidth={3}
                  dot={{ r: 5, fill: '#7C3AED', stroke: '#FFFFFF', strokeWidth: 2 }}
                  activeDot={{ r: 7, fill: '#6D28D9' }}
                />
                <Line
                  type="monotone"
                  dataKey="baseline"
                  name="Target Baseline"
                  stroke="#EA580C"
                  strokeWidth={2}
                  strokeDasharray="6 4"
                  dot={{ r: 3.5, fill: '#EA580C' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Monthly Bar Chart */}
      <section className="glass-card rounded-3xl p-5 sm:p-6">
        <div className="mb-4">
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#7C3AED]">
            6-Month Forecast
          </p>
          <h3 className="text-base font-bold text-[#1E1B4B]">Monthly Energy &amp; Estimated Billing</h3>
          <p className="text-xs text-[#64748B]">
            kWh usage paired with estimated cost ({config.currencySymbol}/month)
          </p>
        </div>
        <div className="h-64 w-full sm:h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={series.monthly} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
              <defs>
                <linearGradient id="monthKwhPurp" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#7C3AED" />
                  <stop offset="100%" stopColor="#DDD6FE" />
                </linearGradient>
                <linearGradient id="monthCostOrg" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#F97316" />
                  <stop offset="100%" stopColor="#FED7AA" />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#EDE9FE" />
              <XAxis dataKey="month" tick={{ fill: '#64748B', fontSize: 11 }} />
              <YAxis tick={{ fill: '#64748B', fontSize: 11 }} />
              <Tooltip contentStyle={TOOLTIP_STYLE} />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
              <Bar dataKey="kwh" name="Energy (kWh)" fill="url(#monthKwhPurp)" radius={[8, 8, 2, 2]} />
              <Bar
                dataKey="estimatedCost"
                name={`Est. Cost (${config.currencySymbol})`}
                fill="url(#monthCostOrg)"
                radius={[8, 8, 2, 2]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
}
