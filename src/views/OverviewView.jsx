import { useMemo } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Activity, ArrowRight, UserCheck, Users, UserX } from 'lucide-react';
import EnergyHeroCard from '../components/EnergyHeroCard';
import TemperatureCard from '../components/TemperatureCard';
import HumidityCard from '../components/HumidityCard';
import AcAirflowCard from '../components/AcAirflowCard';
import RadarOccupancyCard from '../components/RadarOccupancyCard';
import DemoControlBar from '../components/DemoControlBar';
import { buildOverviewHourlyBars } from '../services/sensorService';

const BAR_GRADIENT_IDS = [
  'barGradTealDark',
  'barGradTealMid',
  'barGradTealBright',
  'barGradCyanTeal',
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

      {/* TOP ROW: 3 Primary Front Cards — 1. Energy Consumption, 2. AC ON/OFF, 3. Object Detected */}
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

        {/* Object / Human Presence Detected Card */}
        <section
          className="glass-card rounded-3xl p-5 overflow-hidden transition-all duration-500 h-full flex flex-col justify-between gap-4"
          style={{
            borderColor: isDetected ? '#087F83' : '#D1E9E5',
          }}
        >
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background: isDetected
                ? 'radial-gradient(circle at 50% 42%, rgba(221,245,241,0.55), transparent 72%)'
                : 'radial-gradient(circle at 50% 42%, rgba(209,233,229,0.22), transparent 72%)',
            }}
          />

          <div className="relative z-10 flex h-full flex-col justify-between gap-4">
            {/* Header */}
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-xl border ${
                    isDetected
                      ? 'border-[#D1E9E5] bg-[#DDF5F1] text-[#087F83]'
                      : 'border-[#D1E9E5] bg-[#FFFFFF] text-[#64748B]'
                  }`}
                >
                  {isDetected ? (
                    <UserCheck className="h-5 w-5" />
                  ) : (
                    <UserX className="h-5 w-5" />
                  )}
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#087F83]">
                    Object Detected
                  </p>
                  <h3 className="text-sm font-bold text-[#263A45]">Room Occupancy</h3>
                </div>
              </div>

              <span
                className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                  isDetected
                    ? 'border-[#D1E9E5] bg-[#DDF5F1] text-[#087F83]'
                    : isOffline
                    ? 'border-amber-300 bg-amber-50 text-amber-800'
                    : 'border-[#D1E9E5] bg-[#FFFFFF] text-[#64748B]'
                }`}
              >
                {isDetected ? 'ACTIVE' : isOffline ? 'OFFLINE' : 'IDLE'}
              </span>
            </div>

            {/* Circular Presence Orb */}
            <div className="flex flex-col items-center justify-center py-1">
              <div className="relative flex h-[186px] w-[186px] items-center justify-center">
                {!isOffline && (
                  <>
                    <div
                      className="absolute h-28 w-28 rounded-full border animate-ripple-expand"
                      style={{
                        borderColor: isDetected
                          ? 'rgba(8, 127, 131, 0.45)'
                          : 'rgba(100, 116, 139, 0.25)',
                      }}
                    />
                    <div
                      className="absolute h-28 w-28 rounded-full border animate-ripple-expand"
                      style={{
                        borderColor: isDetected
                          ? 'rgba(8, 127, 131, 0.3)'
                          : 'rgba(100, 116, 139, 0.16)',
                        animationDelay: '1.3s',
                      }}
                    />
                  </>
                )}

                <div
                  className={`absolute inset-0 rounded-full border border-dashed ${
                    isDetected
                      ? 'border-[#087F83]/45 animate-orb-spin'
                      : 'border-[#D1E9E5] animate-orb-spin-reverse'
                  }`}
                />
                <div
                  className={`absolute inset-4 rounded-full border ${
                    isDetected
                      ? 'border-[#066669] bg-gradient-to-br from-[#087F83] to-[#066669] shadow-[0_14px_28px_-10px_rgba(8,127,131,0.45)]'
                      : 'border-[#D1E9E5] bg-[#DDF5F1]/40'
                  }`}
                />

                <div className="relative z-10 flex flex-col items-center text-center">
                  <span
                    className={`text-lg font-extrabold tracking-tight ${
                      isDetected
                        ? 'text-[#FFFFFF]'
                        : isOffline
                        ? 'text-amber-700'
                        : 'text-[#64748B]'
                    }`}
                  >
                    {isDetected ? 'DETECTED' : isOffline ? 'OFFLINE' : 'EMPTY'}
                  </span>
                  <span
                    className={`mt-1 text-[10px] font-semibold uppercase tracking-widest ${
                      isDetected ? 'text-[#DDF5F1]' : 'text-[#64748B]'
                    }`}
                  >
                    Human Presence
                  </span>
                  {peopleCount !== null && (
                    <span
                      className={`mt-2 inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-bold ${
                        isDetected
                          ? 'border-[#DDF5F1]/40 bg-[#FFFFFF]/15 text-[#FFFFFF]'
                          : 'border-[#D1E9E5] bg-[#FFFFFF] text-[#263A45]'
                      }`}
                    >
                      <Users className="h-3 w-3" />
                      {peopleCount}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between rounded-xl border border-[#D1E9E5] bg-[#DDF5F1]/35 px-3 py-2.5 text-xs text-[#64748B]">
              <span className="flex items-center gap-2 font-medium">
                <span
                  className={`h-2 w-2 rounded-full ${
                    isDetected ? 'animate-pulse bg-[#087F83]' : 'bg-[#64748B]'
                  }`}
                />
                mmWave · {config.radarModel}
              </span>
              <button
                type="button"
                onClick={() => onNavigate('detection')}
                className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-bold text-[#087F83] transition hover:text-[#066669]"
              >
                Radar
                <ArrowRight className="h-3 w-3" />
              </button>
            </div>
          </div>
        </section>
      </section>

      {/* BOTTOM SECTION 1: Environmental Monitoring (Temperature & Humidity) */}
      <section className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
          <div>
            <h2 className="text-lg font-extrabold tracking-tight text-[#263A45]">
              Environmental Monitoring
            </h2>
            <p className="text-xs text-[#64748B]">
              Live SHT31 temperature &amp; humidity sensors
            </p>
          </div>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[10px] font-bold uppercase tracking-wider ${
              isDemo || connectionStatus === 'connected'
                ? 'border-[#D1E9E5] bg-[#DDF5F1] text-[#087F83]'
                : 'border-rose-300 bg-rose-50 text-rose-700'
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                isDemo || connectionStatus === 'connected' ? 'animate-pulse bg-[#087F83]' : 'bg-rose-500'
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

      {/* BOTTOM SECTION 2: Energy Analytics Bar Chart + Holographic Radar */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <section className="glass-card rounded-3xl p-5 sm:p-6 xl:col-span-7 flex flex-col justify-between gap-4 overflow-hidden">
          <div className="relative z-10 flex items-start justify-between gap-3">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#087F83]">
                Power Spectrum
              </p>
              <h3 className="text-lg font-bold tracking-tight text-[#263A45]">Energy Analytics</h3>
              <p className="text-xs text-[#64748B]">
                Illustrative hourly AC energy usage {isDemo ? '· Demo Model' : '· Estimated Curve'}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="rounded-xl border border-[#D1E9E5] bg-[#DDF5F1] px-3 py-1 font-mono text-xs font-bold text-[#087F83]">
                kWh
              </span>
              <button
                type="button"
                onClick={() => onNavigate('analytics')}
                className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-[#087F83] bg-[#087F83] px-2.5 py-1 text-[11px] font-semibold text-[#FFFFFF] transition hover:bg-[#066669]"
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
                  <linearGradient id="barGradTealDark" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#066669" />
                    <stop offset="100%" stopColor="#087F83" />
                  </linearGradient>
                  <linearGradient id="barGradTealMid" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#087F83" />
                    <stop offset="100%" stopColor="#5ec2bd" />
                  </linearGradient>
                  <linearGradient id="barGradTealBright" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#087F83" />
                    <stop offset="100%" stopColor="#DDF5F1" />
                  </linearGradient>
                  <linearGradient id="barGradCyanTeal" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#263A45" />
                    <stop offset="100%" stopColor="#087F83" />
                  </linearGradient>
                </defs>
                <XAxis
                  dataKey="hour"
                  tick={{ fill: '#64748B', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: '#64748B', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  domain={[0, 'auto']}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(8, 127, 131, 0.08)' }}
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderColor: '#D1E9E5',
                    borderRadius: '10px',
                    fontSize: '12px',
                    color: '#263A45',
                    boxShadow: '0 8px 20px rgba(38,58,69,0.1)',
                  }}
                  formatter={(value) => [`${value} kWh`, 'Estimated Usage']}
                />
                <Bar dataKey="kwh" radius={[10, 10, 3, 3]} barSize={28}>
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

      {/* BOTTOM SECTION 3: Live AC Power Flow (W) History */}
      <section className="glass-card rounded-3xl p-5 sm:p-6">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#D1E9E5] bg-[#DDF5F1] text-[#087F83]">
              <Activity className="h-4.5 w-4.5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#263A45]">Live AC Power Flow (W)</h3>
              <p className="text-xs text-[#64748B]">
                Recent real-time load samples {isDemo ? '· Demo' : '· Live'}
              </p>
            </div>
          </div>
          <span className="rounded-full border border-[#D1E9E5] bg-[#DDF5F1]/60 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#087F83]">
            {history.length} samples
          </span>
        </div>

        <div className="h-44 w-full sm:h-48">
          {history.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={history} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="livePowerFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#087F83" stopOpacity={0.32} />
                    <stop offset="95%" stopColor="#DDF5F1" stopOpacity={0.04} />
                  </linearGradient>
                </defs>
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
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderColor: '#D1E9E5',
                    borderRadius: '10px',
                    fontSize: '12px',
                    color: '#263A45',
                    boxShadow: '0 8px 20px rgba(38,58,69,0.1)',
                  }}
                  formatter={(value) => [`${value} W`, 'AC Power']}
                />
                <Area
                  type="monotone"
                  dataKey="power_watts"
                  stroke="#087F83"
                  strokeWidth={2.4}
                  fillOpacity={1}
                  fill="url(#livePowerFill)"
                  isAnimationActive={false}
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
  );
}
