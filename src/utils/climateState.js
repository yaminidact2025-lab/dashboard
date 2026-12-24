/**
 * State classification helpers for SHT31 Temperature, SHT31 Humidity,
 * Smart AC Airflow, Energy Load, and mmWave Radar Occupancy.
 */

export function getTemperatureState(temp) {
  if (temp === null || temp === undefined || Number.isNaN(temp)) {
    return {
      key: 'offline',
      label: 'Sensor Offline',
      shortLabel: 'Offline',
      accent: '#64748b',
      secondary: '#475569',
      glow: 'rgba(100, 116, 139, 0.25)',
      bgTint: 'rgba(15, 23, 42, 0.4)',
      badgeClass: 'bg-slate-500/15 text-slate-300 border-slate-500/30',
      warning: false,
      description: 'Waiting for SHT31 temperature reading',
    };
  }
  if (temp < 18) {
    return {
      key: 'cold',
      label: 'Freezing / Cold',
      shortLabel: 'Cold',
      accent: '#38bdf8',
      secondary: '#fb923c',
      glow: 'rgba(56, 189, 248, 0.45)',
      bgTint: 'rgba(14, 116, 144, 0.22)',
      badgeClass: 'bg-sky-500/15 text-sky-300 border-sky-400/35',
      warning: temp < 14,
      warningText: temp < 14 ? 'Low temperature alert — frost risk' : null,
      description: 'Falling snowflakes & frosty atmosphere',
    };
  }
  if (temp < 24) {
    return {
      key: 'cool',
      label: 'Cool Breeze',
      shortLabel: 'Cool',
      accent: '#fb923c',
      secondary: '#22d3ee',
      glow: 'rgba(251, 146, 60, 0.35)',
      bgTint: 'rgba(34, 211, 238, 0.14)',
      badgeClass: 'bg-cyan-500/15 text-cyan-200 border-cyan-400/35',
      warning: false,
      description: 'Gentle cool breeze & soft cyan particles',
    };
  }
  if (temp <= 30) {
    return {
      key: 'comfort',
      label: 'Optimal Comfort',
      shortLabel: 'Comfortable',
      accent: '#fb923c',
      secondary: '#f59e0b',
      glow: 'rgba(251, 146, 60, 0.45)',
      bgTint: 'rgba(249, 115, 22, 0.12)',
      badgeClass: 'bg-orange-500/15 text-orange-300 border-orange-400/35',
      warning: false,
      description: 'Balanced warm-orange climate with gentle air drift',
    };
  }
  if (temp <= 35) {
    return {
      key: 'warm',
      label: 'Warm / Heat Waves',
      shortLabel: 'Warm',
      accent: '#f97316',
      secondary: '#fb923c',
      glow: 'rgba(249, 115, 22, 0.62)',
      bgTint: 'rgba(234, 88, 12, 0.2)',
      badgeClass: 'bg-orange-500/20 text-orange-200 border-orange-400/50',
      warning: true,
      warningText: 'Elevated ambient temperature — consider cooling',
      description: 'Warm orange glow, heat waves & rising embers',
    };
  }
  return {
    key: 'hot',
    label: 'High Heat Warning',
    shortLabel: 'Critical Heat',
    accent: '#ff5500',
    secondary: '#ef4444',
    glow: 'rgba(239, 68, 68, 0.65)',
    bgTint: 'rgba(220, 38, 38, 0.22)',
    badgeClass: 'bg-red-500/20 text-red-200 border-red-400/55',
    warning: true,
    warningText: 'Critical temperature (>35°C) — immediate cooling advised',
    description: 'Intense thermal surge & red/orange warning glow',
  };
}

export function getHumidityState(humidity) {
  if (humidity === null || humidity === undefined || Number.isNaN(humidity)) {
    return {
      key: 'offline',
      label: 'Sensor Offline',
      shortLabel: 'Offline',
      accent: '#64748b',
      glow: 'rgba(100, 116, 139, 0.22)',
      badgeClass: 'bg-slate-500/15 text-slate-300 border-slate-500/30',
      warning: false,
      description: 'Waiting for SHT31 humidity reading',
    };
  }
  if (humidity < 30) {
    return {
      key: 'dry',
      label: 'Dry Atmosphere',
      shortLabel: 'Dry',
      accent: '#38bdf8',
      glow: 'rgba(56, 189, 248, 0.25)',
      badgeClass: 'bg-sky-500/15 text-sky-200 border-sky-400/30',
      warning: humidity < 22,
      warningText: humidity < 22 ? 'Very dry air — static & comfort warning' : null,
      description: 'Very few suspended water particles',
    };
  }
  if (humidity < 50) {
    return {
      key: 'light',
      label: 'Fresh & Balanced',
      shortLabel: 'Fresh',
      accent: '#22d3ee',
      glow: 'rgba(34, 211, 238, 0.35)',
      badgeClass: 'bg-cyan-500/15 text-cyan-200 border-cyan-400/35',
      warning: false,
      description: 'Light floating water droplets',
    };
  }
  if (humidity <= 70) {
    return {
      key: 'moderate',
      label: 'Optimal Moisture',
      shortLabel: 'Moderate',
      accent: '#06b6d4',
      glow: 'rgba(6, 182, 212, 0.45)',
      badgeClass: 'bg-teal-500/15 text-teal-200 border-teal-400/35',
      warning: false,
      description: 'Moderate moisture with gentle floating droplets',
    };
  }
  if (humidity <= 85) {
    return {
      key: 'humid',
      label: 'Dense Moisture',
      shortLabel: 'Humid',
      accent: '#0284c7',
      glow: 'rgba(2, 132, 199, 0.52)',
      badgeClass: 'bg-blue-500/20 text-blue-200 border-blue-400/45',
      warning: true,
      warningText: 'High humidity — dehumidification recommended',
      description: 'Dense droplets & atmospheric mist',
    };
  }
  return {
    key: 'critical',
    label: 'Heavy Moisture Alert',
    shortLabel: 'Very Humid',
    accent: '#2563eb',
    glow: 'rgba(37, 99, 235, 0.65)',
    badgeClass: 'bg-indigo-500/25 text-indigo-100 border-indigo-400/55',
    warning: true,
    warningText: 'Humidity >85% — condensation & mold risk alert',
    description: 'Heavy moisture cascade & condensation warning',
  };
}

export function getAirflowState(airflow, acStatus) {
  if (!acStatus) {
    return {
      key: 'off',
      label: 'Standby',
      speedFactor: 0,
      particleCount: 0,
      accent: '#475569',
      badgeClass: 'bg-slate-600/20 text-slate-300 border-slate-500/35',
    };
  }
  const value = typeof airflow === 'number' ? Math.max(0, Math.min(100, airflow)) : 0;
  if (value <= 0) {
    return {
      key: 'idle',
      label: 'Idle',
      speedFactor: 0.25,
      particleCount: 10,
      accent: '#38bdf8',
      badgeClass: 'bg-sky-500/15 text-sky-300 border-sky-400/30',
    };
  }
  if (value < 38) {
    return {
      key: 'low',
      label: 'LOW AIRFLOW',
      speedFactor: 0.75,
      particleCount: 28,
      accent: '#7dd3fc',
      badgeClass: 'bg-sky-500/15 text-sky-200 border-sky-400/35',
    };
  }
  if (value < 72) {
    return {
      key: 'medium',
      label: 'MEDIUM AIRFLOW',
      speedFactor: 1.55,
      particleCount: 54,
      accent: '#22d3ee',
      badgeClass: 'bg-cyan-500/20 text-cyan-200 border-cyan-400/45',
    };
  }
  return {
    key: 'high',
    label: 'HIGH AIRFLOW',
    speedFactor: 2.7,
    particleCount: 92,
    accent: '#00f5d4',
    badgeClass: 'bg-teal-400/20 text-teal-100 border-teal-300/55',
  };
}

export function computeTrend(history, key) {
  if (!Array.isArray(history) || history.length < 4) return 'stable';
  const valid = history
    .map((pt) => pt[key])
    .filter((v) => typeof v === 'number' && !Number.isNaN(v));
  if (valid.length < 4) return 'stable';
  const recent = valid.slice(-3).reduce((a, b) => a + b, 0) / 3;
  const older = valid.slice(-6, -3);
  if (older.length === 0) return 'stable';
  const olderAvg = older.reduce((a, b) => a + b, 0) / older.length;
  const delta = recent - olderAvg;
  if (delta > 0.15) return 'rising';
  if (delta < -0.15) return 'falling';
  return 'stable';
}

export function formatRelativeTime(timestamp) {
  if (!timestamp) return 'Never';
  const diffSec = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
  if (diffSec < 3) return 'Just now';
  if (diffSec < 60) return `${diffSec}s ago`;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  return `${diffHr}h ago`;
}

export function formatTimeShort(timestamp) {
  if (!timestamp) return '--:--:--';
  return new Date(timestamp).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}
