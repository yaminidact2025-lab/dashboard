import { useState } from 'react';
import { ChevronDown, ChevronUp, Play, Radar, SlidersHorizontal, Wind } from 'lucide-react';
import { DEMO_PRESETS } from '../services/sensorService';

export default function DemoControlBar({ telemetry, onPatchTelemetry, onApplyPreset, radarProvidesCount }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="glass-card rounded-2xl border-[#D1E9E5] px-4 py-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#D1E9E5] bg-[#DDF5F1] text-[#087F83]">
            <SlidersHorizontal className="h-4 w-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-[#263A45] uppercase tracking-wider">
                Demo Mode Simulator
              </span>
              <span className="hidden rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-800 sm:inline">
                No Hardware Connected
              </span>
            </div>
            <p className="text-[11px] text-[#64748B]">
              Test temperature, humidity, AC airflow speed &amp; mmWave radar presence live
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {Object.entries(DEMO_PRESETS).map(([key, preset]) => (
            <button
              key={key}
              type="button"
              onClick={() => onApplyPreset(key)}
              className="cursor-pointer rounded-lg border border-white/60 bg-white/45 px-2.5 py-1 text-[11px] font-semibold text-[#263A45] transition hover:border-[#087F83] hover:bg-[#DDF5F1]/80 hover:text-[#087F83]"
            >
              {preset.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="ml-1 inline-flex cursor-pointer items-center gap-1 rounded-lg bg-[#087F83] px-2.5 py-1 text-[11px] font-semibold text-[#FFFFFF] shadow-xs transition hover:bg-[#066669]"
          >
            <Play className="h-3 w-3" />
            Tune
            {expanded ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
          </button>
        </div>
      </div>

      {expanded && (
        <div className="mt-4 grid grid-cols-1 gap-4 border-t border-[#D1E9E5] pt-4 sm:grid-cols-2 lg:grid-cols-4">
          {/* Temperature */}
          <label className="flex flex-col gap-1.5 text-xs">
            <div className="flex justify-between">
              <span className="font-semibold text-[#263A45]">Temperature (SHT31)</span>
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
              <span className="font-semibold text-[#263A45]">Humidity (SHT31)</span>
              <span className="font-mono font-bold text-sky-600">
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
              <span>Mist &gt;85%</span>
            </div>
          </label>

          {/* Airflow */}
          <label className="flex flex-col gap-1.5 text-xs">
            <div className="flex justify-between">
              <span className="flex items-center gap-1 font-semibold text-[#263A45]">
                <Wind className="h-3 w-3 text-[#087F83]" /> AC Airflow
              </span>
              <span className="font-mono font-bold text-[#087F83]">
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
              className="cyber-slider w-full"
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
              className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition ${
                telemetry.occupancy
                  ? 'border-[#087F83]/30 bg-[#DDF5F1] text-[#087F83]'
                  : 'border-[#D1E9E5] bg-[#FFFFFF] text-[#64748B] hover:border-[#087F83] hover:text-[#087F83]'
              }`}
            >
              <Radar className="h-3.5 w-3.5" />
              {telemetry.occupancy ? 'Presence: DETECTED (Clear)' : 'Presence: EMPTY (Detect)'}
            </button>

            <label className="flex items-center justify-between gap-2 text-[11px] font-semibold text-[#263A45]">
              <span>Energy:</span>
              <input
                type="range"
                min="0.5"
                max="12"
                step="0.05"
                value={telemetry.energy_kwh ?? 4.82}
                onChange={(e) => onPatchTelemetry({ energy_kwh: parseFloat(e.target.value) })}
                className="cyber-slider flex-1"
              />
              <span className="font-mono font-bold text-[#087F83]">
                {(telemetry.energy_kwh ?? 0).toFixed(2)}
              </span>
            </label>
          </div>
        </div>
      )}
    </div>
  );
}
