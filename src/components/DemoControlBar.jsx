import { useState } from 'react';
import {
  Clock,
  Droplets,
  Flame,
  Gauge,
  Radar,
  SlidersHorizontal,
  Snowflake,
  UserX,
  Wind,
} from 'lucide-react';
import { DEMO_PRESETS } from '../services/sensorService';

const PRESET_ICONS = {
  balanced: Gauge,
  arctic: Snowflake,
  heatwave: Flame,
  humid: Droplets,
  away: UserX,
};

export default function DemoControlBar({
  telemetry,
  onPatchTelemetry,
  onApplyPreset,
  radarProvidesCount,
  isHardwareConnected = false,
  radarModel = 'HLK-LD2461',
}) {
  const [expanded, setExpanded] = useState(false);
  const [activePreset, setActivePreset] = useState('balanced');
  const [timeMode, setTimeMode] = useState('live');

  const handlePresetClick = (key) => {
    setActivePreset(key);
    onApplyPreset(key);
  };

  return (
    <div className="rounded-3xl border border-[#E5DFF5] bg-white px-5 py-4 shadow-[0_10px_28px_-14px_rgba(109,40,217,0.16)]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#DDD6FE] bg-[#F5F3FF] text-[#7C3AED]">
            <SlidersHorizontal className="h-4.5 w-4.5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#1E1B4B]">
                Demo Mode Simulator
              </span>
              <span
                className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${
                  isHardwareConnected
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                    : 'border-amber-200 bg-amber-50 text-amber-800'
                }`}
              >
                {isHardwareConnected ? 'Hardware Connected' : 'No Hardware Connected'}
              </span>
            </div>
            <p className="mt-0.5 text-[11px] text-[#64748B]">
              Test temperature, humidity, AC airflow speed and {radarModel} radar presence live.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {Object.entries(DEMO_PRESETS).map(([key, preset]) => {
            const Icon = PRESET_ICONS[key] || Gauge;
            const active = activePreset === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => handlePresetClick(key)}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-1.5 text-[11px] font-semibold transition ${
                  active
                    ? 'border-[#7C3AED] bg-gradient-to-r from-[#7C3AED] to-[#9333EA] text-white shadow-[0_6px_14px_-6px_rgba(124,58,237,0.55)]'
                    : 'border-[#E5DFF5] bg-[#FAF8FF] text-[#1E1B4B] hover:border-[#C4B5FD] hover:bg-[#EDE9FE] hover:text-[#6D28D9]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{preset.label}</span>
              </button>
            );
          })}

          {/* Time dropdown control */}
          <div className="relative inline-flex items-center">
            <Clock className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-[#7C3AED]" />
            <select
              aria-label="Simulation Time Mode"
              value={timeMode}
              onChange={(e) => {
                const v = e.target.value;
                setTimeMode(v);
                if (v === 'tune') setExpanded(true);
                else if (v === 'live') setExpanded(false);
              }}
              className="cursor-pointer rounded-xl border border-[#DDD6FE] bg-[#F5F3FF] py-1.5 pl-8 pr-6 text-[11px] font-semibold text-[#5B21B6] outline-none transition hover:border-[#7C3AED] focus:ring-2 focus:ring-[#DDD6FE]"
            >
              <option value="live">Time: Live</option>
              <option value="tune">Time: Custom Sliders</option>
            </select>
          </div>
        </div>
      </div>

      {expanded && (
        <div className="mt-4 grid grid-cols-1 gap-4 border-t border-[#EDE9FE] pt-4 sm:grid-cols-2 lg:grid-cols-4">
          {/* Temperature */}
          <label className="flex flex-col gap-1.5 text-xs">
            <div className="flex justify-between">
              <span className="font-semibold text-[#1E1B4B]">Temperature (SHT31-D)</span>
              <span className="font-mono font-bold text-orange-600">
                {(telemetry.temperature ?? 27.9).toFixed(1)}°C
              </span>
            </div>
            <input
              type="range"
              min="12"
              max="42"
              step="0.2"
              value={telemetry.temperature ?? 27.9}
              onChange={(e) => onPatchTelemetry({ temperature: parseFloat(e.target.value) })}
              className="cyber-slider cyber-slider-orange w-full"
            />
            <div className="flex justify-between text-[10px] text-[#64748B]">
              <span>Cold &lt;18°</span>
              <span>Comfort</span>
              <span>Heat &gt;35°</span>
            </div>
          </label>

          {/* Humidity */}
          <label className="flex flex-col gap-1.5 text-xs">
            <div className="flex justify-between">
              <span className="font-semibold text-[#1E1B4B]">Humidity (SHT31-D)</span>
              <span className="font-mono font-bold text-[#7C3AED]">
                {Math.round(telemetry.humidity ?? 62)}%
              </span>
            </div>
            <input
              type="range"
              min="15"
              max="96"
              step="1"
              value={telemetry.humidity ?? 62}
              onChange={(e) => onPatchTelemetry({ humidity: parseInt(e.target.value, 10) })}
              className="cyber-slider w-full"
            />
            <div className="flex justify-between text-[10px] text-[#64748B]">
              <span>Dry &lt;30%</span>
              <span>Optimal</span>
              <span>High &gt;85%</span>
            </div>
          </label>

          {/* Airflow */}
          <label className="flex flex-col gap-1.5 text-xs">
            <div className="flex justify-between">
              <span className="flex items-center gap-1 font-semibold text-[#1E1B4B]">
                <Wind className="h-3 w-3 text-emerald-600" /> AC Airflow
              </span>
              <span className="font-mono font-bold text-emerald-700">
                {Math.round(telemetry.airflow ?? 0)}%
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              step="1"
              value={telemetry.airflow ?? 0}
              onChange={(e) => {
                const v = parseInt(e.target.value, 10);
                onPatchTelemetry({
                  airflow: v,
                  ac_status: v > 0 ? true : telemetry.ac_status,
                  ac_power_watts: v > 0 ? Math.round(350 + v * 19.5) : 14,
                  fan_speed: v === 0 ? 'Off' : v < 38 ? 'Low' : v < 72 ? 'Medium' : 'High',
                });
              }}
              className="cyber-slider cyber-slider-green w-full"
            />
            <div className="flex justify-between text-[10px] text-[#64748B]">
              <span>Low</span>
              <span>Medium</span>
              <span>High</span>
            </div>
          </label>

          {/* Energy & Radar Presence */}
          <div className="flex flex-col gap-2.5">
            <button
              type="button"
              onClick={() => {
                const next = !telemetry.occupancy;
                onPatchTelemetry({
                  occupancy: next,
                  people_count: radarProvidesCount ? (next ? 2 : 0) : null,
                });
              }}
              className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-[11px] font-semibold transition ${
                telemetry.occupancy
                  ? 'border-[#C4B5FD] bg-[#EDE9FE] text-[#6D28D9]'
                  : 'border-[#E5DFF5] bg-[#FAF8FF] text-[#64748B] hover:border-[#7C3AED] hover:text-[#6D28D9]'
              }`}
            >
              <Radar className="h-3.5 w-3.5" />
              {telemetry.occupancy ? 'Presence: DETECTED (Clear)' : 'Presence: EMPTY (Detect)'}
            </button>

            <label className="flex items-center justify-between gap-2 text-[11px] font-semibold text-[#1E1B4B]">
              <span>Energy:</span>
              <input
                type="range"
                min="0.5"
                max="12"
                step="0.05"
                value={telemetry.energy_kwh ?? 4.83}
                onChange={(e) => onPatchTelemetry({ energy_kwh: parseFloat(e.target.value) })}
                className="cyber-slider cyber-slider-orange flex-1"
              />
              <span className="font-mono font-bold text-orange-600">
                {(telemetry.energy_kwh ?? 0).toFixed(2)}
              </span>
            </label>
          </div>
        </div>
      )}
    </div>
  );
}
