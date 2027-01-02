import { Activity, AlertTriangle, CheckCircle2, Code2, Cpu, Radar, ShieldAlert } from 'lucide-react';
import RadarOccupancyCard from '../components/RadarOccupancyCard';
import { formatTimeShort, getHumidityState, getTemperatureState } from '../utils/climateState';

export default function SmartDetectionView({
  telemetry,
  config,
  connectionStatus,
  events,
}) {
  const isDemo = config.mode === 'demo';
  const tempState = getTemperatureState(telemetry.temperature);
  const humState = getHumidityState(telemetry.humidity);

  const activeAlerts = [];
  if (typeof telemetry.temperature === 'number' && telemetry.temperature >= config.tempAlertThreshold) {
    activeAlerts.push({
      id: 'temp-high',
      severity: telemetry.temperature > 35 ? 'critical' : 'warning',
      title:
        telemetry.temperature > 35
          ? `Critical Heat Alert (${telemetry.temperature.toFixed(1)}°C)`
          : `High Temperature Alert (${telemetry.temperature.toFixed(1)}°C)`,
      detail: `Exceeds configured threshold of ${config.tempAlertThreshold}°C on SHT31-D.`,
    });
  }
  if (typeof telemetry.humidity === 'number' && telemetry.humidity >= config.humidityAlertThreshold) {
    activeAlerts.push({
      id: 'hum-high',
      severity: telemetry.humidity > 85 ? 'critical' : 'warning',
      title: `High Humidity Alert (${Math.round(telemetry.humidity)}%)`,
      detail: `Exceeds configured threshold of ${config.humidityAlertThreshold}% RH.`,
    });
  }
  if (typeof telemetry.energy_kwh === 'number' && telemetry.energy_kwh >= config.energyAlertThresholdKwh) {
    activeAlerts.push({
      id: 'energy-high',
      severity: 'warning',
      title: `Daily Energy Threshold Exceeded (${telemetry.energy_kwh.toFixed(2)} kWh)`,
      detail: `Above alert limit (${config.energyAlertThresholdKwh} kWh).`,
    });
  }
  if (!isDemo && connectionStatus !== 'connected') {
    activeAlerts.push({
      id: 'sensor-offline',
      severity: 'critical',
      title: 'Live Hardware Stream Offline',
      detail: 'No valid JSON telemetry received. Missing readings are kept null (never fabricated).',
    });
  }
  if (telemetry.ac_status === true && telemetry.occupancy === false) {
    activeAlerts.push({
      id: 'waste-alert',
      severity: 'info',
      title: 'Energy Saving Opportunity',
      detail: `AC is running while mmWave Radar · ${config.radarModel} reports no human presence in the room.`,
    });
  }

  return (
    <div className="animate-page-enter flex flex-col gap-5">
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div className="xl:col-span-6">
          <RadarOccupancyCard
            telemetry={telemetry}
            radarModel={config.radarModel}
            radarProvidesCount={config.radarProvidesCount}
            connectionStatus={connectionStatus}
            isDemo={isDemo}
          />
        </div>

        <section className="glass-card rounded-3xl p-5 sm:p-6 xl:col-span-6 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#DDD6FE] bg-[#F5F3FF] text-[#7C3AED]">
                <Cpu className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-[#1E1B4B]">Hardware Node Health</h2>
                <p className="text-xs text-[#64748B]">
                  Connected peripherals reported via ESP32-S3 JSON bus
                </p>
              </div>
            </div>
            <span className="rounded-lg border border-[#DDD6FE] bg-[#F5F3FF] px-2.5 py-1 font-mono text-[11px] font-bold text-[#6D28D9]">
              {telemetry.device_id || (isDemo ? 'ESP32-S3-DEMO' : 'Offline')}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {[
              {
                name: 'ESP32-S3 Controller',
                value:
                  telemetry.rssi !== null ? `${telemetry.rssi} dBm` : isDemo ? '-54 dBm' : 'Offline',
                status: isDemo || connectionStatus === 'connected' ? 'Online' : 'Offline',
                ok: isDemo || connectionStatus === 'connected',
              },
              {
                name: 'SHT31-D Temp / Humidity',
                value:
                  telemetry.temperature !== null
                    ? `${telemetry.temperature.toFixed(1)}°C / ${telemetry.humidity ?? '--'}%`
                    : 'No Data',
                status: telemetry.temperature !== null ? 'Streaming' : 'Offline',
                ok: telemetry.temperature !== null,
              },
              {
                name: `mmWave Radar · ${config.radarModel}`,
                value:
                  telemetry.occupancy === null
                    ? 'Offline'
                    : telemetry.occupancy
                    ? 'Occupied'
                    : 'Clear',
                status: telemetry.occupancy !== null ? 'Active' : 'Offline',
                ok: telemetry.occupancy !== null,
              },
              {
                name: 'AC Energy Sensor',
                value:
                  telemetry.energy_kwh !== null
                    ? `${telemetry.energy_kwh.toFixed(2)} kWh`
                    : 'No Data',
                status: telemetry.energy_kwh !== null ? 'Measuring' : 'Offline',
                ok: telemetry.energy_kwh !== null,
              },
              {
                name: 'AC Power / Airflow',
                value:
                  telemetry.ac_status === null
                    ? 'Offline'
                    : telemetry.ac_status
                    ? `${telemetry.airflow ?? '--'}%`
                    : 'Standby',
                status: telemetry.ac_status !== null ? (telemetry.ac_status ? 'Running' : 'Idle') : 'Offline',
                ok: telemetry.ac_status !== null,
              },
              {
                name: 'AC Control Module',
                value: config.acHardwareControlEnabled && !isDemo ? 'Relay / IR Ready' : 'Demo Only',
                status: config.acHardwareControlEnabled && !isDemo ? 'Armed' : 'Simulated',
                ok: config.acHardwareControlEnabled && !isDemo,
              },
            ].map((item) => (
              <div
                key={item.name}
                className="rounded-2xl border border-[#EDE9FE] bg-[#FAF8FF] p-3.5 transition hover:border-[#C4B5FD]"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-[11px] font-semibold text-[#64748B]">
                    {item.name}
                  </span>
                  <span
                    className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                      item.ok ? 'bg-emerald-500' : 'bg-[#DDD6FE]'
                    }`}
                  />
                </div>
                <p className="mt-1.5 font-mono text-sm font-bold text-[#1E1B4B]">{item.value}</p>
                <p
                  className={`mt-0.5 text-[10px] font-bold uppercase tracking-wider ${
                    item.ok ? 'text-emerald-700' : 'text-amber-700'
                  }`}
                >
                  {item.status}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Active Alerts & Live JSON Inspector */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <section className="glass-card rounded-3xl p-5 xl:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-orange-200 bg-orange-50 text-orange-600">
                <ShieldAlert className="h-4.5 w-4.5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-[#1E1B4B]">Active Intelligence Alerts</h2>
                <p className="text-xs text-[#64748B]">
                  Real-time diagnostics from SHT31-D, Energy Meter &amp; {config.radarModel}
                </p>
              </div>
            </div>
            <span className="rounded-full border border-[#DDD6FE] bg-[#F5F3FF] px-2.5 py-0.5 font-mono text-xs font-semibold text-[#6D28D9]">
              {activeAlerts.length} active
            </span>
          </div>

          {activeAlerts.length === 0 ? (
            <div className="flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-[#1E1B4B]">
              <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
              <div>
                <p className="font-bold text-[#1E1B4B]">All Systems Nominal</p>
                <p className="text-xs text-[#64748B]">
                  Temperature ({tempState.shortLabel}), humidity ({humState.shortLabel}), and energy
                  draw are within configured limits.
                </p>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-2.5">
              {activeAlerts.map((a) => (
                <div
                  key={a.id}
                  className={`flex items-start gap-3 rounded-xl border p-3.5 text-xs ${
                    a.severity === 'critical'
                      ? 'border-red-200 bg-red-50 text-red-900'
                      : a.severity === 'warning'
                      ? 'border-orange-200 bg-orange-50 text-orange-900'
                      : 'border-[#DDD6FE] bg-[#F5F3FF] text-[#4C1D95]'
                  }`}
                >
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                  <div>
                    <p className="font-bold">{a.title}</p>
                    <p className="mt-0.5 opacity-85">{a.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Event Timeline */}
          <div className="mt-5">
            <h3 className="mb-2.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
              <Activity className="h-3.5 w-3.5 text-[#7C3AED]" />
              Recent Detection Event Log
            </h3>
            <div className="max-h-56 space-y-2 overflow-y-auto pr-1">
              {events.length === 0 ? (
                <p className="rounded-xl border border-[#EDE9FE] bg-[#FAF8FF] p-3 text-xs text-slate-500">
                  No state transitions recorded yet. Toggle AC or radar presence to log events.
                </p>
              ) : (
                events.map((ev) => (
                  <div
                    key={ev.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-[#EDE9FE] bg-[#FAF8FF] px-3 py-2 text-xs"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span
                        className={`h-2 w-2 shrink-0 rounded-full ${
                          ev.level === 'alert'
                            ? 'bg-orange-500'
                            : ev.level === 'success'
                            ? 'bg-emerald-500'
                            : 'bg-[#7C3AED]'
                        }`}
                      />
                      <span className="truncate font-medium text-[#1E1B4B]">{ev.message}</span>
                    </div>
                    <span className="shrink-0 font-mono text-[10px] text-slate-500">
                      {formatTimeShort(ev.timestamp)}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>

        {/* Live Telemetry JSON Inspector */}
        <section className="glass-card rounded-3xl p-5 xl:col-span-5">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Code2 className="h-4.5 w-4.5 text-[#7C3AED]" />
              <h3 className="text-base font-bold text-[#1E1B4B]">Live Payload Inspector</h3>
            </div>
            <span className="inline-flex items-center gap-1 rounded-md border border-[#DDD6FE] bg-[#F5F3FF] px-2 py-0.5 font-mono text-[10px] font-bold text-[#6D28D9]">
              <Radar className="h-3 w-3" />
              JSON
            </span>
          </div>
          <p className="mb-3 text-xs text-[#64748B]">
            Normalized telemetry packet currently driving dashboard visuals. Fields remain{' '}
            <code className="font-semibold text-[#7C3AED]">null</code> when hardware is offline.
          </p>
          <pre className="max-h-80 overflow-auto rounded-2xl border border-[#2B1D5A] bg-[#1E1740] p-4 font-mono text-[11px] leading-relaxed text-[#EDE9FE]">
            {JSON.stringify(
              {
                temperature: telemetry.temperature,
                humidity: telemetry.humidity,
                occupancy: telemetry.occupancy,
                people_count: telemetry.people_count,
                airflow: telemetry.airflow,
                ac_status: telemetry.ac_status,
                energy_kwh: telemetry.energy_kwh,
                ac_power_watts: telemetry.ac_power_watts,
                fan_speed: telemetry.fan_speed,
                source: isDemo ? 'demo' : connectionStatus,
              },
              null,
              2
            )}
          </pre>
        </section>
      </div>
    </div>
  );
}
