import { useState } from 'react';
import {
  Bell,
  Check,
  Copy,
  Cpu,
  Radar,
  RefreshCw,
  Snowflake,
  Wifi,
  Zap,
} from 'lucide-react';
import { EXAMPLE_PAYLOAD, RADAR_MODELS } from '../services/sensorService';

export default function SettingsView({ config, onUpdateConfig, onReconnect, connectionStatus }) {
  const [copied, setCopied] = useState(false);

  const handleCopyPayload = () => {
    navigator.clipboard?.writeText(JSON.stringify(EXAMPLE_PAYLOAD, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="animate-page-enter flex flex-col gap-5">
      {/* Connection Mode Selection */}
      <section className="glass-card rounded-2xl p-5 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-400/35 bg-cyan-500/15 text-cyan-300">
              <Wifi className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-white">
                Sensor Connection &amp; Data Mode
              </h2>
              <p className="text-xs text-slate-400">
                Switch between interactive Demo Mode and live ESP32 WebSocket / HTTP telemetry
              </p>
            </div>
          </div>

          {config.mode !== 'demo' && (
            <button
              type="button"
              onClick={onReconnect}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-teal-400/40 bg-teal-500/15 px-3 py-1.5 text-xs font-semibold text-teal-200 transition hover:bg-teal-500/25"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Reconnect ({connectionStatus})
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {[
            {
              id: 'demo',
              title: 'Demo Mode',
              desc: 'Clearly labeled interactive simulator to test all animations without hardware.',
            },
            {
              id: 'live-ws',
              title: 'Live WebSocket / MQTT-WS',
              desc: 'Real-time JSON stream from ESP32 WebSocket server or MQTT-over-WS bridge.',
            },
            {
              id: 'live-http',
              title: 'Live HTTP Polling',
              desc: 'Periodically polls an ESP32 REST endpoint returning structured JSON.',
            },
          ].map((opt) => {
            const active = config.mode === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onUpdateConfig({ mode: opt.id })}
                className={`cursor-pointer rounded-xl border p-4 text-left transition ${
                  active
                    ? 'border-teal-300/60 bg-gradient-to-br from-teal-500/20 to-cyan-500/10 shadow-[0_0_24px_-12px_rgba(0,245,212,0.5)]'
                    : 'border-white/10 bg-slate-950/55 hover:border-cyan-400/35'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-white">{opt.title}</span>
                  <span
                    className={`h-3 w-3 rounded-full border ${
                      active
                        ? 'border-teal-200 bg-teal-300 shadow-[0_0_8px_#00f5d4]'
                        : 'border-slate-500'
                    }`}
                  />
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-400">{opt.desc}</p>
              </button>
            );
          })}
        </div>

        {/* Endpoint Inputs */}
        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
          <label className="flex flex-col gap-1.5 text-xs">
            <span className="font-medium text-slate-300">WebSocket Stream URL</span>
            <input
              type="text"
              value={config.wsUrl}
              onChange={(e) => onUpdateConfig({ wsUrl: e.target.value })}
              placeholder="ws://192.168.1.50:81/ws"
              className="rounded-xl border border-white/12 bg-slate-950/75 px-3 py-2 font-mono text-xs text-cyan-100 outline-none focus:border-teal-400/60"
            />
          </label>
          <label className="flex flex-col gap-1.5 text-xs">
            <span className="font-medium text-slate-300">HTTP Polling Endpoint URL</span>
            <input
              type="text"
              value={config.httpUrl}
              onChange={(e) => onUpdateConfig({ httpUrl: e.target.value })}
              placeholder="http://192.168.1.50/api/telemetry"
              className="rounded-xl border border-white/12 bg-slate-950/75 px-3 py-2 font-mono text-xs text-cyan-100 outline-none focus:border-teal-400/60"
            />
          </label>
          <label className="flex flex-col gap-1.5 text-xs">
            <span className="font-medium text-slate-300">MQTT Topic (Reference)</span>
            <input
              type="text"
              value={config.mqttTopic}
              onChange={(e) => onUpdateConfig({ mqttTopic: e.target.value })}
              className="rounded-xl border border-white/12 bg-slate-950/75 px-3 py-2 font-mono text-xs text-cyan-100 outline-none focus:border-teal-400/60"
            />
          </label>
          <label className="flex flex-col gap-1.5 text-xs">
            <span className="font-medium text-slate-300">HTTP Poll Interval (ms)</span>
            <input
              type="number"
              min="1000"
              max="60000"
              step="500"
              value={config.pollIntervalMs}
              onChange={(e) =>
                onUpdateConfig({ pollIntervalMs: Math.max(1000, Number(e.target.value) || 3000) })
              }
              className="rounded-xl border border-white/12 bg-slate-950/75 px-3 py-2 font-mono text-xs text-cyan-100 outline-none focus:border-teal-400/60"
            />
          </label>
        </div>
      </section>

      {/* Hardware Configuration: Radar & AC Control */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <section className="glass-card rounded-2xl p-5 sm:p-6">
          <div className="mb-4 flex items-center gap-2.5">
            <Radar className="h-5 w-5 text-emerald-300" />
            <div>
              <h3 className="text-base font-semibold text-white">mmWave Radar Configuration</h3>
              <p className="text-xs text-slate-400">
                Select installed radar module to avoid inventing unsupported people counts
              </p>
            </div>
          </div>

          <label className="flex flex-col gap-1.5 text-xs">
            <span className="font-medium text-slate-300">Radar Model</span>
            <select
              value={config.radarModel}
              onChange={(e) => {
                const model = RADAR_MODELS.find((m) => m.id === e.target.value);
                onUpdateConfig({
                  radarModel: e.target.value,
                  radarProvidesCount: model ? model.supportsCount : true,
                });
              }}
              className="rounded-xl border border-white/12 bg-slate-950/85 px-3 py-2.5 text-xs text-white outline-none focus:border-emerald-400/60"
            >
              {RADAR_MODELS.map((m) => (
                <option key={m.id} value={m.id} className="bg-slate-950 text-white">
                  {m.label}
                </option>
              ))}
            </select>
          </label>

          <label className="mt-4 flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-white/8 bg-slate-950/55 p-3.5 text-xs">
            <div>
              <p className="font-medium text-white">Radar Reports People Count</p>
              <p className="text-[11px] text-slate-400">
                Disable if your sensor only outputs binary presence (DETECTED / NOT DETECTED).
              </p>
            </div>
            <input
              type="checkbox"
              checked={config.radarProvidesCount}
              onChange={(e) => onUpdateConfig({ radarProvidesCount: e.target.checked })}
              className="h-4 w-4 accent-emerald-400"
            />
          </label>
        </section>

        <section className="glass-card rounded-2xl p-5 sm:p-6">
          <div className="mb-4 flex items-center gap-2.5">
            <Cpu className="h-5 w-5 text-cyan-300" />
            <div>
              <h3 className="text-base font-semibold text-white">AC Hardware Control Module</h3>
              <p className="text-xs text-slate-400">
                Configure optional IR blaster or smart relay endpoint for real ON/OFF commands
              </p>
            </div>
          </div>

          <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-white/8 bg-slate-950/55 p-3.5 text-xs">
            <div>
              <p className="font-medium text-white">Physical AC / IR Control Connected</p>
              <p className="text-[11px] text-slate-400">
                When off, the AC switch is explicitly labeled as Demo Control.
              </p>
            </div>
            <input
              type="checkbox"
              checked={config.acHardwareControlEnabled}
              onChange={(e) => onUpdateConfig({ acHardwareControlEnabled: e.target.checked })}
              className="h-4 w-4 accent-cyan-400"
            />
          </label>

          <label className="mt-4 flex flex-col gap-1.5 text-xs">
            <span className="font-medium text-slate-300">AC Control POST Endpoint</span>
            <input
              type="text"
              value={config.acControlUrl}
              onChange={(e) => onUpdateConfig({ acControlUrl: e.target.value })}
              placeholder="http://192.168.1.50/api/ac"
              className="rounded-xl border border-white/12 bg-slate-950/75 px-3 py-2 font-mono text-xs text-cyan-100 outline-none focus:border-cyan-400/60"
            />
          </label>
        </section>
      </div>

      {/* Energy Reference & Alert Thresholds */}
      <section className="glass-card rounded-2xl p-5 sm:p-6">
        <div className="mb-4 flex items-center gap-2.5">
          <Bell className="h-5 w-5 text-orange-300" />
          <div>
            <h3 className="text-base font-semibold text-white">Energy Reference &amp; Alert Thresholds</h3>
            <p className="text-xs text-slate-400">
              Customize daily target, electricity tariff, and automated warning triggers
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <label className="flex flex-col gap-1.5 text-xs">
            <span className="text-slate-300">Daily Reference (kWh)</span>
            <input
              type="number"
              step="0.5"
              min="1"
              value={config.dailyEnergyReferenceKwh}
              onChange={(e) =>
                onUpdateConfig({ dailyEnergyReferenceKwh: Math.max(1, Number(e.target.value) || 8.5) })
              }
              className="rounded-xl border border-white/12 bg-slate-950/75 px-3 py-2 font-mono text-xs text-white outline-none focus:border-teal-400/60"
            />
          </label>
          <label className="flex flex-col gap-1.5 text-xs">
            <span className="text-slate-300">Tariff ({config.currencySymbol}/kWh)</span>
            <input
              type="number"
              step="0.01"
              min="0"
              value={config.electricityRatePerKwh}
              onChange={(e) =>
                onUpdateConfig({ electricityRatePerKwh: Math.max(0, Number(e.target.value) || 0) })
              }
              className="rounded-xl border border-white/12 bg-slate-950/75 px-3 py-2 font-mono text-xs text-white outline-none focus:border-teal-400/60"
            />
          </label>
          <label className="flex flex-col gap-1.5 text-xs">
            <span className="text-slate-300">Temp Alert (°C)</span>
            <input
              type="number"
              step="0.5"
              value={config.tempAlertThreshold}
              onChange={(e) =>
                onUpdateConfig({ tempAlertThreshold: Number(e.target.value) || 32 })
              }
              className="rounded-xl border border-white/12 bg-slate-950/75 px-3 py-2 font-mono text-xs text-orange-200 outline-none focus:border-orange-400/60"
            />
          </label>
          <label className="flex flex-col gap-1.5 text-xs">
            <span className="text-slate-300">Humidity Alert (%)</span>
            <input
              type="number"
              step="1"
              value={config.humidityAlertThreshold}
              onChange={(e) =>
                onUpdateConfig({ humidityAlertThreshold: Number(e.target.value) || 80 })
              }
              className="rounded-xl border border-white/12 bg-slate-950/75 px-3 py-2 font-mono text-xs text-cyan-200 outline-none focus:border-cyan-400/60"
            />
          </label>
          <label className="flex flex-col gap-1.5 text-xs">
            <span className="text-slate-300">Energy Alert (kWh)</span>
            <input
              type="number"
              step="0.5"
              value={config.energyAlertThresholdKwh}
              onChange={(e) =>
                onUpdateConfig({ energyAlertThresholdKwh: Number(e.target.value) || 7.5 })
              }
              className="rounded-xl border border-white/12 bg-slate-950/75 px-3 py-2 font-mono text-xs text-teal-200 outline-none focus:border-teal-400/60"
            />
          </label>
        </div>
      </section>

      {/* Ambient Snowfall Effect Settings */}
      <section className="glass-card rounded-2xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-sky-400/40 bg-sky-500/18 text-sky-200 shadow-[0_0_18px_rgba(56,189,248,0.3)]">
              <Snowflake className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-white">Ambient Snowfall Effect</h3>
              <p className="text-xs text-slate-400">
                Falling crystalline snowflakes across the dashboard (auto-respects reduced motion)
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {['light', 'medium', 'heavy'].map((level) => {
              const active = config.snowEffectEnabled && config.snowIntensity === level;
              return (
                <button
                  key={level}
                  type="button"
                  onClick={() => onUpdateConfig({ snowEffectEnabled: true, snowIntensity: level })}
                  className={`cursor-pointer rounded-xl border px-3 py-1.5 text-xs font-semibold capitalize transition ${
                    active
                      ? 'border-sky-300/60 bg-sky-500/25 text-sky-100 shadow-[0_0_16px_rgba(56,189,248,0.35)]'
                      : 'border-white/12 bg-slate-900/70 text-slate-300 hover:border-sky-400/40 hover:text-white'
                  }`}
                >
                  {level}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => onUpdateConfig({ snowEffectEnabled: false })}
              className={`cursor-pointer rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                !config.snowEffectEnabled
                  ? 'border-slate-400/50 bg-slate-700/60 text-white'
                  : 'border-white/12 bg-slate-900/70 text-slate-400 hover:text-white'
              }`}
            >
              Off
            </button>
          </div>
        </div>
      </section>

      {/* ESP32 Example Payload Reference */}
      <section className="glass-card rounded-2xl p-5 sm:p-6">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Zap className="h-4.5 w-4.5 text-teal-300" />
            <h3 className="text-sm font-semibold text-white">
              ESP32 Telemetry JSON Specification
            </h3>
          </div>
          <button
            type="button"
            onClick={handleCopyPayload}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/12 bg-slate-900/70 px-2.5 py-1 text-[11px] font-medium text-slate-200 transition hover:border-teal-400/45 hover:text-white"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-300" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? 'Copied' : 'Copy JSON'}
          </button>
        </div>
        <p className="mb-3 text-xs text-slate-400">
          Example payload only (not live hardware readings). Publish this JSON over WebSocket or
          return it from your ESP32 HTTP endpoint.
        </p>
        <pre className="overflow-x-auto rounded-xl border border-white/10 bg-[#030712] p-4 font-mono text-xs text-cyan-200">
          {JSON.stringify(EXAMPLE_PAYLOAD, null, 2)}
        </pre>
      </section>
    </div>
  );
}
