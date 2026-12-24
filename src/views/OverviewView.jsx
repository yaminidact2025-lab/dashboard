import { useMemo } from 'react';
import {
  Bar,
  BarChart,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowRight, UserCheck, Users, UserX } from 'lucide-react';
import EnergyHeroCard from '../components/EnergyHeroCard';
import TemperatureCard from '../components/TemperatureCard';
import HumidityCard from '../components/HumidityCard';
import AcAirflowCard from '../components/AcAirflowCard';
import RadarOccupancyCard from '../components/RadarOccupancyCard';
import DemoControlBar from '../components/DemoControlBar';
import { buildOverviewHourlyBars } from '../services/sensorService';

const BAR_GRADIENT_IDS = [
  'barGradTeal',
  'barGradCyan',
  'barGradEmerald',
  'barGradViolet',
];

export default function OverviewView({
  telemetry,
  history,
  config,
  connectionStatus,
  onToggleAc,
  onPatchTelemetry,
  onApplyPreset,
  onNavigate,
}) {
  const isDemo = config.mode === 'demo';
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

  return (
    <div className="animate-page-enter flex flex-col gap-6">
      {isDemo && (
        <DemoControlBar
          telemetry={telemetry}
          onPatchTelemetry={onPatchTelemetry}
          onApplyPreset={onApplyPreset}
          radarProvidesCount={config.radarProvidesCount}
        />
      )}

      {/* 1. Glowing Circular Energy Ring Hero */}
      <EnergyHeroCard
        telemetry={telemetry}
        history={history}
        dailyReferenceKwh={config.dailyEnergyReferenceKwh}
        energyAlertThresholdKwh={config.energyAlertThresholdKwh}
        isDemo={isDemo}
        connectionStatus={connectionStatus}
        electricityRate={config.electricityRatePerKwh}
        currencySymbol={config.currencySymbol}
      />

      {/* 2. Climate Control · 3D Smart Air Conditioner with Cooling Particles */}
      <AcAirflowCard
        telemetry={telemetry}
        isDemo={isDemo}
        acHardwareControlEnabled={config.acHardwareControlEnabled}
        onToggleAc={onToggleAc}
      />

      {/* 3. Environmental Monitoring · Three Holographic Orbs */}
      <section className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
          <div>
            <h2 className="text-lg font-bold tracking-tight text-white">
              Environmental Monitoring
            </h2>
            <p className="text-xs text-slate-400">
              Live holographic climate &amp; occupancy sensors
            </p>
          </div>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[10px] font-bold uppercase tracking-wider ${
              isDemo || connectionStatus === 'connected'
                ? 'border-teal-400/35 bg-teal-500/14 text-teal-200'
                : 'border-rose-400/35 bg-rose-500/14 text-rose-200'
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                isDemo || connectionStatus === 'connected' ? 'animate-pulse bg-teal-300' : 'bg-rose-400'
              }`}
            />
            {isDemo ? 'DEMO DATA' : connectionStatus === 'connected' ? 'LIVE DATA' : 'OFFLINE'}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          <TemperatureCard telemetry={telemetry} history={history} />
          <HumidityCard telemetry={telemetry} history={history} />

          {/* Room Occupancy Holographic Emerald Orb Card */}
          <section
            className="glass-card rounded-3xl p-5 overflow-hidden transition-all duration-500 flex flex-col justify-between gap-4"
            style={{
              borderColor: isDetected
                ? 'rgba(16, 185, 129, 0.5)'
                : isOffline
                ? 'rgba(100, 116, 139, 0.3)'
                : 'rgba(34, 211, 238, 0.25)',
              boxShadow: isDetected
                ? '0 16px 46px -16px rgba(16, 185, 129, 0.52), inset 0 1px 0 rgba(255,255,255,0.1)'
                : undefined,
            }}
          >
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background: isDetected
                  ? 'radial-gradient(circle at 50% 42%, rgba(16,185,129,0.24), rgba(0,245,212,0.08) 58%, transparent 80%)'
                  : 'radial-gradient(circle at 50% 42%, rgba(34,211,238,0.12), transparent 72%)',
              }}
            />

            <div className="relative z-10 flex h-full flex-col justify-between gap-3">
              {/* Header */}
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-xl border ${
                      isDetected
                        ? 'border-emerald-400/50 bg-emerald-500/20 text-emerald-200 shadow-[0_0_18px_rgba(16,185,129,0.38)]'
                        : 'border-slate-600/40 bg-slate-800/60 text-slate-400'
                    }`}
                  >
                    {isDetected ? (
                      <UserCheck className="h-5 w-5" />
                    ) : (
                      <UserX className="h-5 w-5" />
                    )}
                  </div>
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-emerald-200/75">
                      Presence Orb
                    </p>
                    <h3 className="text-sm font-bold text-white">Room Occupancy</h3>
                  </div>
                </div>

                <span
                  className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                    isDetected
                      ? 'border-emerald-400/50 bg-emerald-500/20 text-emerald-200'
                      : isOffline
                      ? 'border-amber-400/35 bg-amber-500/15 text-amber-200'
                      : 'border-slate-500/40 bg-slate-800/60 text-slate-300'
                  }`}
                >
                  {isDetected ? 'ACTIVE' : isOffline ? 'OFFLINE' : 'IDLE'}
                </span>
              </div>

              {/* Glowing Circular Presence Orb */}
              <div className="flex flex-col items-center justify-center py-1">
                <div className="relative flex h-[186px] w-[186px] items-center justify-center">
                  {!isOffline && (
                    <>
                      <div
                        className="absolute h-28 w-28 rounded-full border animate-ripple-expand"
                        style={{
                          borderColor: isDetected
                            ? 'rgba(52, 211, 153, 0.55)'
                            : 'rgba(34, 211, 238, 0.28)',
                        }}
                      />
                      <div
                        className="absolute h-28 w-28 rounded-full border animate-ripple-expand"
                        style={{
                          borderColor: isDetected
                            ? 'rgba(0, 245, 212, 0.45)'
                            : 'rgba(56, 189, 248, 0.22)',
                          animationDelay: '1.3s',
                        }}
                      />
                    </>
                  )}

                  <div
                    className={`absolute inset-0 rounded-full border border-dashed ${
                      isDetected ? 'border-emerald-400/45 animate-orb-spin' : 'border-cyan-400/25 animate-orb-spin-reverse'
                    }`}
                  />
                  <div
                    className={`absolute inset-4 rounded-full border ${
                      isDetected
                        ? 'border-emerald-300/60 bg-gradient-to-br from-emerald-500/22 via-teal-500/12 to-slate-950/90 shadow-[0_0_28px_rgba(16,185,129,0.42),inset_0_0_20px_rgba(16,185,129,0.22)]'
                        : 'border-cyan-400/25 bg-slate-950/85'
                    }`}
                  />

                  <div className="relative z-10 flex flex-col items-center text-center">
                    <span
                      className={`text-lg font-extrabold tracking-tight ${
                        isDetected
                          ? 'text-emerald-200'
                          : isOffline
                          ? 'text-amber-200'
                          : 'text-slate-300'
                      }`}
                    >
                      {isDetected ? 'DETECTED' : isOffline ? 'OFFLINE' : 'EMPTY'}
                    </span>
                    <span className="mt-1 text-[10px] uppercase tracking-widest text-slate-400">
                      Human Presence
                    </span>
                    {peopleCount !== null && (
                      <span className="mt-2 inline-flex items-center gap-1 rounded-full border border-emerald-300/35 bg-emerald-500/20 px-2.5 py-0.5 font-mono text-[11px] font-bold text-emerald-100">
                        <Users className="h-3 w-3" />
                        {peopleCount}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="flex items-center justify-between rounded-xl border border-white/8 bg-slate-950/45 px-3 py-2.5 text-xs text-slate-300">
                <span className="flex items-center gap-2">
                  <span
                    className={`h-2 w-2 rounded-full ${
                      isDetected ? 'animate-pulse bg-emerald-300 shadow-[0_0_8px_#34d399]' : 'bg-slate-500'
                    }`}
                  />
                  mmWave · {config.radarModel}
                </span>
                <button
                  type="button"
                  onClick={() => onNavigate('detection')}
                  className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-semibold text-emerald-300 transition hover:text-emerald-200"
                >
                  Radar
                  <ArrowRight className="h-3 w-3" />
                </button>
              </div>
            </div>
          </section>
        </div>
      </section>

      {/* 4. Glowing Gradient Energy Analytics Bar Chart + Full Holographic Radar */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <section className="glass-card rounded-3xl p-5 sm:p-6 xl:col-span-7 flex flex-col justify-between gap-4 overflow-hidden">
          <div
            className="pointer-events-none absolute -bottom-16 left-10 h-44 w-72 rounded-full blur-3xl animate-orb-breathe"
            style={{
              background: 'radial-gradient(circle, rgba(0,245,212,0.2), rgba(139,92,246,0.16) 55%, transparent 75%)',
            }}
          />

          <div className="relative z-10 flex items-start justify-between gap-3">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-cyan-200/80">
                Power Spectrum
              </p>
              <h3 className="text-lg font-bold tracking-tight text-white">Energy Analytics</h3>
              <p className="text-xs text-slate-400">
                Illustrative hourly AC energy usage {isDemo ? '· Demo Model' : '· Estimated Curve'}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="rounded-xl border border-teal-400/35 bg-gradient-to-r from-emerald-500/18 to-purple-500/18 px-3 py-1 font-mono text-xs font-semibold text-teal-100">
                kWh
              </span>
              <button
                type="button"
                onClick={() => onNavigate('analytics')}
                className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-white/12 bg-slate-900/70 px-2.5 py-1 text-[11px] font-medium text-slate-200 transition hover:border-teal-400/45 hover:text-white"
              >
                Full View
                <ArrowRight className="h-3 w-3" />
              </button>
            </div>
          </div>

          <div className="relative z-10 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={hourlyBars} margin={{ top: 14, right: 8, left: -22, bottom: 0 }}>
                <defs>
                  <linearGradient id="barGradTeal" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#5eead4" />
                    <stop offset="100%" stopColor="#0f766e" stopOpacity={0.78} />
                  </linearGradient>
                  <linearGradient id="barGradCyan" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#67e8f9" />
                    <stop offset="100%" stopColor="#0284c7" stopOpacity={0.78} />
                  </linearGradient>
                  <linearGradient id="barGradEmerald" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#6ee7b7" />
                    <stop offset="100%" stopColor="#059669" stopOpacity={0.78} />
                  </linearGradient>
                  <linearGradient id="barGradViolet" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#c4b5fd" />
                    <stop offset="100%" stopColor="#7c3aed" stopOpacity={0.78} />
                  </linearGradient>
                  <filter id="barNeonGlow" x="-30%" y="-30%" width="160%" height="160%">
                    <feGaussianBlur stdDeviation="2.5" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>
                <XAxis
                  dataKey="hour"
                  tick={{ fill: '#8fa6b2', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: '#8fa6b2', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  domain={[0, 'auto']}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(34, 211, 238, 0.08)' }}
                  contentStyle={{
                    backgroundColor: 'rgba(7, 16, 30, 0.96)',
                    borderColor: 'rgba(0, 245, 212, 0.45)',
                    borderRadius: '10px',
                    fontSize: '12px',
                    color: '#f1f5f9',
                  }}
                  formatter={(value) => [`${value} kWh`, 'Estimated Usage']}
                />
                <Bar
                  dataKey="kwh"
                  radius={[10, 10, 3, 3]}
                  barSize={28}
                  style={{ filter: 'url(#barNeonGlow)' }}
                >
                  {hourlyBars.map((entry, idx) => (
                    <Cell
                      key={entry.hour}
                      fill={`url(#${BAR_GRADIENT_IDS[idx % BAR_GRADIENT_IDS.length]})`}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <div className="xl:col-span-5">
          <RadarOccupancyCard
            telemetry={telemetry}
            radarModel={config.radarModel}
            radarProvidesCount={config.radarProvidesCount}
            connectionStatus={connectionStatus}
            isDemo={isDemo}
          />
        </div>
      </div>
    </div>
  );
}
