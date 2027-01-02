import { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Activity,
  ArrowRight,
  BarChart3,
  Bot,
  Clock,
  Thermometer,
  User,
  UserCheck,
  Users,
  UserX,
  X,
} from 'lucide-react';
import EnergyHeroCard from '../components/EnergyHeroCard';
import TemperatureCard from '../components/TemperatureCard';
import HumidityCard from '../components/HumidityCard';
import AcAirflowCard from '../components/AcAirflowCard';
import DemoControlBar from '../components/DemoControlBar';
import { buildOverviewHourlyBars } from '../services/sensorService';

const POWER_RANGES = [
  { id: '15m', label: '15m', count: 8 },
  { id: '1h', label: '1h', count: 16 },
  { id: 'all', label: 'All', count: 40 },
];

export default function OverviewView({
  telemetry,
  history,
  config,
  connectionStatus,
  onToggleAc,
  onPatchTelemetry,
  onApplyPreset,
  onUpdateConfig,
  onNavigate,
}) {
  const [selectedHour, setSelectedHour] = useState(null);
  const [powerRange, setPowerRange] = useState('1h');
  const [timerOpen, setTimerOpen] = useState(false);

  const isDemo = config.mode === 'demo';
  const isHardwareConnected = !isDemo && connectionStatus === 'connected';
  const occupied = telemetry.occupancy;
  const isDetected = occupied === true;
  const isOffline = occupied === null || occupied === undefined;

  const peopleCount =
    config.radarProvidesCount && typeof telemetry.people_count === 'number'
      ? telemetry.people_count
      : null;

  const hourlyBars = useMemo(
    () => buildOverviewHourlyBars(telemetry.energy_kwh),
    [telemetry.energy_kwh]
  );

  // Highlight selected bar OR highest-value bar in purple, remaining bars in orange gradient
  const peakHour = useMemo(() => {
    if (!hourlyBars.length) return null;
    return hourlyBars.reduce((best, curr) => (curr.kwh > best.kwh ? curr : best), hourlyBars[0]).hour;
  }, [hourlyBars]);
  const highlightedHour = selectedHour || peakHour;

  const powerData = useMemo(() => {
    const range = POWER_RANGES.find((r) => r.id === powerRange) || POWER_RANGES[1];
    return history.slice(-range.count);
  }, [history, powerRange]);

  const automationEnabled = config.automationEnabled ?? true;
  const offDelayMin = config.automationOffDelayMin ?? 15;
  const ecoTempC = config.automationEcoTempC ?? 26;

  return (
    <div className="animate-page-enter flex flex-col gap-6 pb-2">
      {/* DEMO MODE SIMULATOR */}
      {isDemo && (
        <DemoControlBar
          telemetry={telemetry}
          onPatchTelemetry={onPatchTelemetry}
          onApplyPreset={onApplyPreset}
          radarProvidesCount={config.radarProvidesCount}
          isHardwareConnected={isHardwareConnected}
          radarModel={config.radarModel}
        />
      )}

      {/* THREE MAIN MONITORING CARDS */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <EnergyHeroCard
          telemetry={telemetry}
          dailyReferenceKwh={config.dailyEnergyReferenceKwh}
          energyAlertThresholdKwh={config.energyAlertThresholdKwh}
          isDemo={isDemo}
          connectionStatus={connectionStatus}
          electricityRate={config.electricityRatePerKwh}
          currencySymbol={config.currencySymbol}
        />

        <AcAirflowCard
          telemetry={telemetry}
          isDemo={isDemo}
          acHardwareControlEnabled={config.acHardwareControlEnabled}
          onToggleAc={onToggleAc}
        />

        {/* Card 3: Human Presence / Room Occupancy */}
        <section
          className="relative overflow-hidden rounded-3xl border border-[#DDD6FE] p-5 transition-all duration-300 h-full flex flex-col justify-between gap-4 hover:shadow-[0_18px_36px_-14px_rgba(124,58,237,0.26)]"
          style={{
            background: 'linear-gradient(155deg, #FFFFFF 0%, #F5F3FF 52%, #EDE9FE 100%)',
            boxShadow: '0 12px 30px -14px rgba(124, 58, 237, 0.2), 0 2px 6px rgba(30, 27, 75, 0.04)',
          }}
        >
          <div className="relative z-10 flex h-full flex-col justify-between gap-4">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#C4B5FD]/70 bg-white/90 text-[#7C3AED] shadow-xs">
                  {isDetected ? <UserCheck className="h-5 w-5" /> : <UserX className="h-5 w-5" />}
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#7C3AED]">
                    Human Presence
                  </p>
                  <h3 className="text-sm font-bold text-[#1E1B4B]">Room Occupancy</h3>
                </div>
              </div>

              <span
                className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                  isDetected
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                    : isOffline
                    ? 'border-amber-300 bg-amber-50 text-amber-800'
                    : 'border-[#DDD6FE] bg-white/85 text-[#64748B]'
                }`}
              >
                {isDetected ? 'ACTIVE' : isOffline ? 'OFFLINE' : 'IDLE'}
              </span>
            </div>

            <div className="flex flex-col items-center justify-center py-1">
              <div className="relative flex h-[196px] w-[196px] items-center justify-center">
                <div
                  className="pointer-events-none absolute inset-4 rounded-full blur-xl"
                  style={{
                    background: isDetected
                      ? 'radial-gradient(circle, rgba(139,92,246,0.34), transparent 72%)'
                      : 'radial-gradient(circle, rgba(167,139,250,0.16), transparent 72%)',
                  }}
                />

                {!isOffline && (
                  <>
                    <div className="absolute h-28 w-28 rounded-full border border-[#8B5CF6]/45 animate-ripple-expand" />
                    <div
                      className="absolute h-28 w-28 rounded-full border border-[#A78BFA]/35 animate-ripple-expand"
                      style={{ animationDelay: '1.35s' }}
                    />
                  </>
                )}

                <div className="absolute inset-1 rounded-full border border-[#DDD6FE]" />
                <div className="absolute inset-6 rounded-full border border-[#C4B5FD]/80" />
                <div className="absolute inset-11 rounded-full border border-[#A78BFA]/75" />

                <div
                  className={`relative z-10 flex h-20 w-20 items-center justify-center rounded-full border-2 shadow-md transition-all duration-300 ${
                    isDetected
                      ? 'border-white bg-gradient-to-br from-[#8B5CF6] to-[#6D28D9] text-white shadow-[0_12px_28px_-6px_rgba(124,58,237,0.62)]'
                      : 'border-[#DDD6FE] bg-white text-[#7C3AED]'
                  }`}
                >
                  <User className="h-9 w-9" />
                </div>
              </div>

              <div className="mt-1 flex flex-wrap items-center justify-center gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-extrabold tracking-wide ${
                    isDetected
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                      : isOffline
                      ? 'border-amber-200 bg-amber-50 text-amber-800'
                      : 'border-[#DDD6FE] bg-white text-[#64748B]'
                  }`}
                >
                  <span
                    className={`h-2 w-2 rounded-full ${
                      isDetected ? 'bg-emerald-500 animate-pulse' : isOffline ? 'bg-amber-500' : 'bg-slate-400'
                    }`}
                  />
                  {isDetected ? 'DETECTED' : isOffline ? 'OFFLINE' : 'NOT DETECTED'}
                </span>

                {peopleCount !== null && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-[#C4B5FD] bg-white/90 px-2.5 py-1 font-mono text-[11px] font-bold text-[#5B21B6]">
                    <Users className="h-3 w-3" />
                    {peopleCount} {peopleCount === 1 ? 'person' : 'people'}
                  </span>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between rounded-2xl border border-white/85 bg-white/92 px-3.5 py-2.5 text-xs text-[#64748B] shadow-xs">
              <span className="flex items-center gap-2 font-semibold text-[#1E1B4B]">
                <span
                  className={`h-2 w-2 rounded-full ${
                    isDetected ? 'bg-emerald-500' : 'bg-slate-400'
                  }`}
                />
                mmWave – {config.radarModel}
              </span>
              <button
                type="button"
                onClick={() => onNavigate('detection')}
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-[#F5F3FF] px-2.5 py-1 text-[11px] font-bold text-[#6D28D9] transition hover:bg-[#EDE9FE]"
              >
                Radar
                <ArrowRight className="h-3 w-3" />
              </button>
            </div>
          </div>
        </section>
      </section>

      {/* ENVIRONMENTAL MONITORING */}
      <section className="rounded-3xl border border-[#E5DFF5] bg-white p-5 sm:p-6 shadow-[0_12px_30px_-14px_rgba(76,29,149,0.14)]">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#DDD6FE] bg-[#F5F3FF] text-[#7C3AED]">
              <Thermometer className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold tracking-tight text-[#1E1B4B]">
                Environmental Monitoring
              </h2>
              <p className="text-xs text-[#64748B]">
                SHT31-D temperature and humidity sensors (I2C)
              </p>
            </div>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[10px] font-bold uppercase tracking-wider ${
              isDemo || connectionStatus === 'connected'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                : 'border-rose-300 bg-rose-50 text-rose-700'
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                isDemo || connectionStatus === 'connected' ? 'animate-pulse bg-emerald-500' : 'bg-rose-500'
              }`}
            />
            {isDemo ? 'DEMO DATA' : connectionStatus === 'connected' ? 'LIVE DATA' : 'OFFLINE'}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <TemperatureCard telemetry={telemetry} history={history} />
          <HumidityCard telemetry={telemetry} history={history} />
        </div>
      </section>

      {/* OCCUPANCY AUTOMATION ENGINE */}
      <section className="rounded-3xl border border-[#E5DFF5] bg-white px-5 py-4 sm:px-6 sm:py-5 shadow-[0_10px_28px_-14px_rgba(76,29,149,0.14)]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[#DDD6FE] bg-[#F5F3FF] text-[#7C3AED]">
              <Bot className="h-5.5 w-5.5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="text-base font-extrabold tracking-tight text-[#1E1B4B]">
                  Occupancy Automation Engine
                </h2>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                    automationEnabled
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                      : 'border-slate-200 bg-slate-100 text-slate-600'
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      automationEnabled ? 'bg-emerald-500' : 'bg-slate-400'
                    }`}
                  />
                  {automationEnabled ? 'Enabled' : 'Paused'}
                </span>
              </div>
              <p className="mt-1 text-xs text-[#64748B]">
                Presence-aware AC control based on real-time occupancy and environmental conditions.
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-3 text-[11px] font-semibold text-[#5B21B6]">
                <span className="inline-flex items-center gap-1 rounded-lg bg-[#F5F3FF] px-2.5 py-1">
                  <Clock className="h-3 w-3" />
                  Auto-off delay: {offDelayMin} min
                </span>
                <span className="inline-flex items-center gap-1 rounded-lg bg-[#F5F3FF] px-2.5 py-1">
                  Eco threshold: {ecoTempC}°C
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setTimerOpen((v) => !v)}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#7C3AED] bg-gradient-to-r from-[#7C3AED] to-[#9333EA] px-4 py-2 text-xs font-bold text-white shadow-[0_6px_16px_-6px_rgba(124,58,237,0.5)] transition hover:from-[#6D28D9] hover:to-[#7E22CE]"
          >
            <Clock className="h-3.5 w-3.5" />
            Configure Timer
          </button>
        </div>

        {/* Inline Timer Configuration Drawer */}
        {timerOpen && (
          <div className="mt-4 rounded-2xl border border-[#DDD6FE] bg-[#FAF8FF] p-4">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-xs font-bold uppercase tracking-wider text-[#5B21B6]">
                Automation Timer Settings
              </p>
              <button
                type="button"
                onClick={() => setTimerOpen(false)}
                className="rounded-lg p-1 text-[#64748B] hover:bg-[#EDE9FE] hover:text-[#5B21B6]"
                aria-label="Close timer settings"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <label className="flex cursor-pointer items-center justify-between rounded-xl border border-[#E5DFF5] bg-white px-3.5 py-2.5 text-xs">
                <div>
                  <span className="block font-bold text-[#1E1B4B]">Engine Active</span>
                  <span className="text-[10px] text-[#64748B]">Auto-respond to radar</span>
                </div>
                <input
                  type="checkbox"
                  checked={automationEnabled}
                  onChange={(e) => onUpdateConfig?.({ automationEnabled: e.target.checked })}
                  className="h-4 w-4 accent-[#16A34A]"
                />
              </label>

              <label className="flex flex-col gap-1.5 rounded-xl border border-[#E5DFF5] bg-white px-3.5 py-2.5 text-xs">
                <div className="flex justify-between font-bold text-[#1E1B4B]">
                  <span>Unoccupied Off Delay</span>
                  <span className="font-mono text-[#7C3AED]">{offDelayMin} min</span>
                </div>
                <select
                  value={offDelayMin}
                  onChange={(e) =>
                    onUpdateConfig?.({ automationOffDelayMin: parseInt(e.target.value, 10) })
                  }
                  className="rounded-lg border border-[#DDD6FE] bg-[#FAF8FF] px-2 py-1 text-xs font-semibold text-[#1E1B4B] outline-none focus:border-[#7C3AED]"
                >
                  {[5, 10, 15, 20, 30, 45, 60].map((m) => (
                    <option key={m} value={m}>
                      {m} minutes
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-1.5 rounded-xl border border-[#E5DFF5] bg-white px-3.5 py-2.5 text-xs">
                <div className="flex justify-between font-bold text-[#1E1B4B]">
                  <span>Eco Temp Threshold</span>
                  <span className="font-mono text-[#EA580C]">{ecoTempC}°C</span>
                </div>
                <input
                  type="range"
                  min="20"
                  max="32"
                  step="1"
                  value={ecoTempC}
                  onChange={(e) =>
                    onUpdateConfig?.({ automationEcoTempC: parseInt(e.target.value, 10) })
                  }
                  className="cyber-slider cyber-slider-orange mt-1 w-full"
                />
              </label>
            </div>
            <p className="mt-3 text-[11px] text-[#64748B]">
              {isDemo
                ? 'Demo mode: Timer preferences are saved locally and preview automation rules without sending physical IR commands.'
                : 'Live mode: Requires physical AC / IR control enabled in Settings to dispatch automatic OFF commands.'}
            </p>
          </div>
        )}
      </section>

      {/* TWO ANALYTICS GRAPHS SIDE BY SIDE */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        {/* Left: Energy Consumption Graph (kWh) — Orange Gradient Bars + Purple Highlight */}
        <section className="glass-card rounded-3xl p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <BarChart3 className="h-4.5 w-4.5 text-[#EA580C]" />
                <h3 className="text-base font-extrabold tracking-tight text-[#1E1B4B]">
                  Energy Consumption Graph (kWh)
                </h3>
              </div>
              <p className="mt-0.5 text-xs text-[#64748B]">
                Hourly AC energy consumption (click any bar to highlight)
              </p>
            </div>

            <div className="flex items-center gap-2">
              <span
                className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                  isDemo
                    ? 'border-amber-200 bg-amber-50 text-amber-800'
                    : 'border-emerald-200 bg-emerald-50 text-emerald-700'
                }`}
              >
                {isDemo ? 'Demo Data' : 'Live Data'}
              </span>
              <button
                type="button"
                onClick={() => onNavigate('analytics')}
                className="inline-flex cursor-pointer items-center gap-1 rounded-xl bg-[#F5F3FF] px-3 py-1.5 text-[11px] font-bold text-[#6D28D9] transition hover:bg-[#EDE9FE]"
              >
                Full Analytics
                <ArrowRight className="h-3 w-3" />
              </button>
            </div>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={hourlyBars} margin={{ top: 14, right: 8, left: -12, bottom: 8 }}>
                <defs>
                  <linearGradient id="energyBarOrange" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#F97316" />
                    <stop offset="100%" stopColor="#FED7AA" />
                  </linearGradient>
                  <linearGradient id="energyBarPurple" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#7C3AED" />
                    <stop offset="100%" stopColor="#C4B5FD" />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1ECFB" vertical={false} />
                <XAxis
                  dataKey="hour"
                  tick={{ fill: '#64748B', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `${v}:00`}
                />
                <YAxis
                  tick={{ fill: '#64748B', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  domain={[0, 'auto']}
                  unit=" kWh"
                  width={56}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(124, 58, 237, 0.06)' }}
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderColor: '#E5DFF5',
                    borderRadius: '12px',
                    fontSize: '12px',
                    color: '#1E1B4B',
                    boxShadow: '0 10px 24px rgba(76, 29, 149, 0.12)',
                  }}
                  labelFormatter={(v) => `Hour ${v}:00`}
                  formatter={(value) => [`${value} kWh`, 'Energy Usage']}
                />
                <Bar
                  dataKey="kwh"
                  radius={[10, 10, 3, 3]}
                  barSize={30}
                  onClick={(data) => setSelectedHour(data.hour)}
                  className="cursor-pointer"
                >
                  {hourlyBars.map((entry) => (
                    <Cell
                      key={entry.hour}
                      fill={
                        entry.hour === highlightedHour
                          ? 'url(#energyBarPurple)'
                          : 'url(#energyBarOrange)'
                      }
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Right: Live Power Load (W) — Smooth Purple Area/Line Chart + Time-Range Selector */}
        <section className="glass-card rounded-3xl p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <Activity className="h-4.5 w-4.5 text-[#7C3AED]" />
                <h3 className="text-base font-extrabold tracking-tight text-[#1E1B4B]">
                  Live Power Load (W)
                </h3>
              </div>
              <p className="mt-0.5 text-xs text-[#64748B]">
                Real-time power consumption {isDemo ? '· Demo stream' : '· Live stream'}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                  isDemo || connectionStatus === 'connected'
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                    : 'border-rose-200 bg-rose-50 text-rose-700'
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    isDemo || connectionStatus === 'connected'
                      ? 'animate-pulse bg-emerald-500'
                      : 'bg-rose-500'
                  }`}
                />
                {isDemo ? 'Live Sim' : connectionStatus === 'connected' ? 'Live' : 'Offline'}
              </span>

              <div className="inline-flex rounded-xl border border-[#E5DFF5] bg-[#FAF8FF] p-0.5">
                {POWER_RANGES.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setPowerRange(r.id)}
                    className={`cursor-pointer rounded-lg px-2 py-1 text-[10px] font-bold transition ${
                      powerRange === r.id
                        ? 'bg-[#7C3AED] text-white shadow-xs'
                        : 'text-[#64748B] hover:text-[#5B21B6]'
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="h-72 w-full">
            {powerData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={powerData} margin={{ top: 14, right: 10, left: -8, bottom: 8 }}>
                  <defs>
                    <linearGradient id="livePowerPurpleFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#7C3AED" stopOpacity={0.34} />
                      <stop offset="95%" stopColor="#EDE9FE" stopOpacity={0.04} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F1ECFB" vertical={false} />
                  <XAxis
                    dataKey="label"
                    tick={{ fill: '#64748B', fontSize: 10 }}
                    axisLine={false}
                    tickLine={false}
                    minTickGap={24}
                  />
                  <YAxis
                    tick={{ fill: '#64748B', fontSize: 10 }}
                    axisLine={false}
                    tickLine={false}
                    unit=" W"
                    width={56}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      borderColor: '#E5DFF5',
                      borderRadius: '12px',
                      fontSize: '12px',
                      color: '#1E1B4B',
                      boxShadow: '0 10px 24px rgba(76, 29, 149, 0.12)',
                    }}
                    formatter={(value) => [`${value} W`, 'Power Load']}
                  />
                  <Area
                    type="monotone"
                    dataKey="power_watts"
                    stroke="#7C3AED"
                    strokeWidth={2.6}
                    fillOpacity={1}
                    fill="url(#livePowerPurpleFill)"
                    activeDot={{ r: 5, fill: '#7C3AED', stroke: '#FFFFFF', strokeWidth: 2 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-xs text-[#64748B]">
                Waiting for live sensor telemetry points...
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
