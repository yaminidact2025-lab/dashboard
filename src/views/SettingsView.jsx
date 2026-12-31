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

const INPUT_CLASS =
  'rounded-xl border border-[#D1E9E5] bg-[#FFFFFF] px-3 py-2 font-mono text-xs text-[#263A45] outline-none transition focus:border-[#087F83] focus:ring-2 focus:ring-[#DDF5F1]';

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
      <section className="glass-card rounded-3xl p-5 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#D1E9E5] bg-[#DDF5F1] text-[#087F83]">
              <Wifi className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#263A45]">
                Sensor Connection &amp; Data Mode
              </h2>
              <p className="text-xs text-[#64748B]">
                Switch between interactive Demo Mode and live ESP32-S3 WebSocket / HTTP telemetry
              </p>
            </div>
          </div>

          {config.mode !== 'demo' && (
            <button
              type="button"
              onClick={onReconnect}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#087F83] px-3 py-1.5 text-xs font-semibold text-[#FFFFFF] transition hover:bg-[#066669]"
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
              desc: 'Real-time JSON stream from ESP32-S3 WebSocket server or MQTT-over-WS bridge.',
            },
            {
              id: 'live-http',
              title: 'Live HTTP Polling',
              desc: 'Periodically polls an ESP32-S3 REST endpoint returning structured JSON.',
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
                    ? 'border-[#087F83] bg-[#DDF5F1]/65 shadow-[0_6px_16px_-10px_rgba(8,127,131,0.3)]'
                    : 'border-[#D1E9E5] bg-[#FFFFFF] hover:border-[#087F83]/50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className={`text-sm font-bold ${active ? 'text-[#087F83]' : 'text-[#263A45]'}`}>
                    {opt.title}
                  </span>
                  <span
                    className={`h-3.5 w-3.5 rounded-full border-2 ${
                      active ? 'border-[#066669] bg-[#087F83]' : 'border-[#D1E9E5] bg-[#FFFFFF]'
                    }`}
                  />
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[#64748B]">{opt.desc}</p>
              </button>
            );
          })}
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
          <label className="flex flex-col gap-1.5 text-xs">
            <span className="font-semibold text-[#263A45]">WebSocket Stream URL</span>
            <input
              type="text"
              value={config.wsUrl}
              onChange={(e) => onUpdateConfig({ wsUrl: e.target.value })}
              placeholder="ws://192.168.1.50:81/ws"
              className={INPUT_CLASS}
            />
          </label>
          <label className="flex flex-col gap-1.5 text-xs">
            <span className="font-semibold text-[#263A45]">HTTP Polling Endpoint URL</span>
            <input
              type="text"
              value={config.httpUrl}
              onChange={(e) => onUpdateConfig({ httpUrl: e.target.value })}
              placeholder="http://192.168.1.50/api/telemetry"
              className={INPUT_CLASS}
            />
          </label>
          <label className="flex flex-col gap-1.5 text-xs">
            <span className="font-semibold text-[#263A45]">MQTT Topic (Reference)</span>
            <input
              type="text"
              value={config.mqttTopic}
              onChange={(e) => onUpdateConfig({ mqttTopic: e.target.value })}
              className={INPUT_CLASS}
            />
          </label>
          <label className="flex flex-col gap-1.5 text-xs">
            <span className="font-semibold text-[#263A45]">HTTP Poll Interval (ms)</span>
            <input
              type="number"
              min="1000"
              max="60000"
              step="500"
              value={config.pollIntervalMs}
              onChange={(e) =>
                onUpdateConfig({ pollIntervalMs: Math.max(1000, Number(e.target.value) || 3000) })
              }
              className={INPUT_CLASS}
            />
          </label>
        </div>
      </section>

      {/* Hardware Configuration */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <section className="glass-card rounded-3xl p-5 sm:p-6">
          <div className="mb-4 flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#D1E9E5] bg-[#DDF5F1] text-[#087F83]">
              <Radar className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#263A45]">mmWave Radar Configuration</h3>
              <p className="text-xs text-[#64748B]">
                Select installed radar module to avoid inventing unsupported people counts
              </p>
            </div>
          </div>

          <label className="flex flex-col gap-1.5 text-xs">
            <span className="font-semibold text-[#263A45]">Radar Model</span>
            <select
              value={config.radarModel}
              onChange={(e) => {
                const model = RADAR_MODELS.find((m) => m.id === e.target.value);
                onUpdateConfig({
                  radarModel: e.target.value,
                  radarProvidesCount: model ? model.supportsCount : true,
                });
              }}
              className={INPUT_CLASS}
            >
              {RADAR_MODELS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label}
                </option>
              ))}
            </select>
          </label>

          <label className="mt-4 flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-[#D1E9E5] bg-[#DDF5F1]/35 p-3.5 text-xs">
            <div>
              <p className="font-semibold text-[#263A45]">Radar Reports People Count</p>
              <p className="text-[11px] text-[#64748B]">
                Disable if your sensor only outputs binary presence (DETECTED / NOT DETECTED).
              </p>
            </div>
            <input
              type="checkbox"
              checked={config.radarProvidesCount}
              onChange={(e) => onUpdateConfig({ radarProvidesCount: e.target.checked })}
              className="h-4 w-4 accent-[#087F83]"
            />
          </label>
        </section>

        <section className="glass-card rounded-3xl p-5 sm:p-6">
          <div className="mb-4 flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#D1E9E5] bg-[#DDF5F1] text-[#087F83]">
              <Cpu className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#263A45]">AC Hardware Control Module</h3>
              <p className="text-xs text-[#64748B]">
                Configure optional IR blaster or smart relay endpoint for real ON/OFF commands
              </p>
            </div>
          </div>

          <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-[#D1E9E5] bg-[#DDF5F1]/35 p-3.5 text-xs">
            <div>
              <p className="font-semibold text-[#263A45]">Physical AC / IR Control Connected</p>
              <p className="text-[11px] text-[#64748B]">
                When off, the AC switch is explicitly labeled as Demo Control.
              </p>
            </div>
            <input
              type="checkbox"
              checked={config.acHardwareControlEnabled}
              onChange={(e) => onUpdateConfig({ acHardwareControlEnabled: e.target.checked })}
              className="h-4 w-4 accent-[#087F83]"
            />
          </label>

          <label className="mt-4 flex flex-col gap-1.5 text-xs">
            <span className="font-semibold text-[#263A45]">AC Control POST Endpoint</span>
            <input
              type="text"
              value={config.acControlUrl}
              onChange={(e) => onUpdateConfig({ acControlUrl: e.target.value })}
              placeholder="http://192.168.1.50/api/ac"
              className={INPUT_CLASS}
            />
          </label>
        </section>
      </div>

      {/* Energy Reference & Alert Thresholds */}
      <section className="glass-card rounded-3xl p-5 sm:p-6">
        <div className="mb-4 flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#D1E9E5] bg-[#DDF5F1] text-[#087F83]">
            <Bell className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-[#263A45]">
              Energy Reference &amp; Alert Thresholds
            </h3>
            <p className="text-xs text-[#64748B]">
              Customize daily target, electricity tariff, and automated warning triggers
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <label className="flex flex-col gap-1.5 text-xs">
            <span className="font-semibold text-[#263A45]">Daily Reference (kWh)</span>
            <input
              type="number"
              step="0.5"
              min="1"
              value={config.dailyEnergyReferenceKwh}
              onChange={(e) =>
                onUpdateConfig({ dailyEnergyReferenceKwh: Math.max(1, Number(e.target.value) || 10) })
              }
              className={INPUT_CLASS}
            />
          </label>
          <label className="flex flex-col gap-1.5 text-xs">
            <span className="font-semibold text-[#263A45]">Tariff ({config.currencySymbol}/kWh)</span>
            <input
              type="number"
              step="0.01"
              min="0"
              value={config.electricityRatePerKwh}
              onChange={(e) =>
                onUpdateConfig({ electricityRatePerKwh: Math.max(0, Number(e.target.value) || 0) })
              }
              className={INPUT_CLASS}
            />
          </label>
          <label className="flex flex-col gap-1.5 text-xs">
            <span className="font-semibold text-[#263A45]">Temp Alert (°C)</span>
            <input
              type="number"
              step="0.5"
              value={config.tempAlertThreshold}
              onChange={(e) =>
                onUpdateConfig({ tempAlertThreshold: Number(e.target.value) || 32 })
              }
              className={INPUT_CLASS}
            />
          </label>
          <label className="flex flex-col gap-1.5 text-xs">
            <span className="font-semibold text-[#263A45]">Humidity Alert (%)</span>
            <input
              type="number"
              step="1"
              value={config.humidityAlertThreshold}
              onChange={(e) =>
                onUpdateConfig({ humidityAlertThreshold: Number(e.target.value) || 80 })
              }
              className={INPUT_CLASS}
            />
          </label>
          <label className="flex flex-col gap-1.5 text-xs">
            <span className="font-semibold text-[#263A45]">Energy Alert (kWh)</span>
            <input
              type="number"
              step="0.5"
              value={config.energyAlertThresholdKwh}
              onChange={(e) =>
                onUpdateConfig({ energyAlertThresholdKwh: Number(e.target.value) || 8.5 })
              }
              className={INPUT_CLASS}
            />
          </label>
        </div>
      </section>

      {/* Ambient Snowfall Effect Settings */}
      <section className="glass-card rounded-3xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#D1E9E5] bg-[#DDF5F1] text-[#087F83]">
              <Snowflake className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#263A45]">Ambient Snowfall Effect</h3>
              <p className="text-xs text-[#64748B]">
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
                      ? 'border-[#087F83] bg-[#087F83] text-[#FFFFFF] hover:bg-[#066669]'
                      : 'border-[#D1E9E5] bg-[#FFFFFF] text-[#263A45] hover:bg-[#DDF5F1] hover:text-[#087F83]'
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
                  ? 'border-[#263A45] bg-[#263A45] text-[#FFFFFF]'
                  : 'border-[#D1E9E5] bg-[#FFFFFF] text-[#64748B] hover:bg-[#DDF5F1] hover:text-[#263A45]'
              }`}
            >
              Off
            </button>
          </div>
        </div>
      </section>

      {/* ESP32-S3 Example Payload Reference */}
      <section className="glass-card rounded-3xl p-5 sm:p-6">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Zap className="h-4.5 w-4.5 text-[#087F83]" />
            <h3 className="text-sm font-bold text-[#263A45]">
              ESP32-S3 Telemetry JSON Specification
            </h3>
          </div>
          <button
            type="button"
            onClick={handleCopyPayload}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#087F83] px-2.5 py-1 text-[11px] font-semibold text-[#FFFFFF] transition hover:bg-[#066669]"
          >
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? 'Copied' : 'Copy JSON'}
          </button>
        </div>
        <p className="mb-3 text-xs text-[#64748B]">
          Example payload only (not live hardware readings). Publish this JSON over WebSocket or
          return it from your ESP32-S3 HTTP endpoint.
        </p>
        <pre className="overflow-x-auto rounded-xl border border-[#D1E9E5] bg-[#263A45] p-4 font-mono text-xs text-[#DDF5F1]">
          {JSON.stringify(EXAMPLE_PAYLOAD, null, 2)}
        </pre>
      </section>
    </div>
  );
}
