/**
 * State classification helpers for SHT31 Temperature, SHT31 Humidity,
 * Smart AC Airflow, Energy Load, and mmWave Radar Occupancy.
 * Palette tuned for crisp industrial Teal & White UI contrast.
 */

export function getTemperatureState(temp) {
  if (temp === null || temp === undefined || Number.isNaN(temp)) {
    return {
      key: 'offline',
      label: 'Sensor Offline',
      shortLabel: 'Offline',
      accent: '#64748b',
      secondary: '#475569',
      glow: 'rgba(100, 116, 139, 0.16)',
      bgTint: 'rgba(241, 245, 249, 0.7)',
      badgeClass: 'bg-slate-100 text-slate-600 border-slate-300',
      warning: false,
      description: 'Waiting for SHT31 temperature reading',
    };
  }
  if (temp < 18) {
    return {
      key: 'cold',
      label: 'Freezing / Cold',
      shortLabel: 'Cold',
      accent: '#0284c7',
      secondary: '#0ea5e9',
      glow: 'rgba(2, 132, 199, 0.22)',
      bgTint: 'rgba(224, 242, 254, 0.5)',
      badgeClass: 'bg-sky-50 text-sky-700 border-sky-200',
      warning: temp < 14,
      warningText: temp < 14 ? 'Low temperature alert — excessive cooling' : null,
      description: 'Cool icy-blue airflow & crisp cyan breeze',
    };
  }
  if (temp < 24) {
    return {
      key: 'cool',
      label: 'Cool Breeze',
      shortLabel: 'Cool',
      accent: '#087F83',
      secondary: '#066669',
      glow: 'rgba(8, 127, 131, 0.16)',
      bgTint: 'rgba(221, 245, 241, 0.55)',
      badgeClass: 'bg-[#DDF5F1] text-[#087F83] border-[#D1E9E5]',
      warning: false,
      description: 'Gentle cool breeze & crisp teal particles',
    };
  }
  if (temp <= 30) {
    return {
      key: 'comfort',
      label: 'Optimal Comfort',
      shortLabel: 'Comfortable',
      accent: '#ea580c',
      secondary: '#f59e0b',
      glow: 'rgba(234, 88, 12, 0.18)',
      bgTint: 'rgba(255, 237, 213, 0.42)',
      badgeClass: 'bg-orange-50 text-orange-700 border-orange-200',
      warning: false,
      description: 'Balanced warm-orange climate with gentle drift',
    };
  }
  if (temp <= 35) {
    return {
      key: 'warm',
      label: 'Warm / Heat Waves',
      shortLabel: 'Warm',
      accent: '#ea580c',
      secondary: '#f97316',
      glow: 'rgba(234, 88, 12, 0.26)',
      bgTint: 'rgba(255, 237, 213, 0.65)',
      badgeClass: 'bg-orange-100 text-orange-800 border-orange-300',
      warning: true,
      warningText: 'Elevated ambient temperature — consider cooling',
      description: 'Warm orange glow, heat waves & rising embers',
    };
  }
  return {
    key: 'hot',
    label: 'High Heat Warning',
    shortLabel: 'Critical Heat',
    accent: '#dc2626',
    secondary: '#ea580c',
    glow: 'rgba(220, 38, 38, 0.26)',
    bgTint: 'rgba(254, 226, 226, 0.55)',
    badgeClass: 'bg-red-50 text-red-700 border-red-300',
    warning: true,
    warningText: 'Critical temperature (>35°C) — immediate cooling advised',
    description: 'Intense thermal surge & red-orange warning glow',
  };
}

export function getHumidityState(humidity) {
  if (humidity === null || humidity === undefined || Number.isNaN(humidity)) {
    return {
      key: 'offline',
      label: 'Sensor Offline',
      shortLabel: 'Offline',
      accent: '#64748b',
      glow: 'rgba(100, 116, 139, 0.16)',
      badgeClass: 'bg-slate-100 text-slate-600 border-slate-300',
      warning: false,
      description: 'Waiting for SHT31 humidity reading',
    };
  }
  if (humidity < 30) {
    return {
      key: 'dry',
      label: 'Dry Atmosphere',
      shortLabel: 'Dry',
      accent: '#0284c7',
      glow: 'rgba(2, 132, 199, 0.16)',
      badgeClass: 'bg-sky-50 text-sky-700 border-sky-200',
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
      accent: '#0891b2',
      glow: 'rgba(8, 145, 178, 0.18)',
      badgeClass: 'bg-cyan-50 text-cyan-700 border-cyan-200',
      warning: false,
      description: 'Light floating water droplets',
    };
  }
  if (humidity <= 70) {
    return {
      key: 'moderate',
      label: 'Optimal Moisture',
      shortLabel: 'Moderate',
      accent: '#087F83',
      glow: 'rgba(8, 127, 131, 0.18)',
      badgeClass: 'bg-[#DDF5F1] text-[#087F83] border-[#D1E9E5]',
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
      glow: 'rgba(2, 132, 199, 0.24)',
      badgeClass: 'bg-blue-50 text-blue-700 border-blue-200',
      warning: true,
      warningText: 'High humidity — dehumidification recommended',
      description: 'Dense droplets & atmospheric mist',
    };
  }
  return {
    key: 'critical',
    label: 'Heavy Moisture Alert',
    shortLabel: 'Very Humid',
    accent: '#1d4ed8',
    glow: 'rgba(29, 78, 216, 0.26)',
    badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-300',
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
      accent: '#64748b',
      badgeClass: 'bg-slate-100 text-slate-600 border-slate-300',
    };
  }
  const value = typeof airflow === 'number' ? Math.max(0, Math.min(100, airflow)) : 0;
  if (value <= 0) {
    return {
      key: 'idle',
      label: 'Idle',
      speedFactor: 0.25,
      particleCount: 10,
      accent: '#0284c7',
      badgeClass: 'bg-sky-50 text-sky-700 border-sky-200',
    };
  }
  if (value < 38) {
    return {
      key: 'low',
      label: 'LOW AIRFLOW',
      speedFactor: 0.75,
      particleCount: 28,
      accent: '#0891b2',
      badgeClass: 'bg-sky-50 text-sky-700 border-sky-200',
    };
  }
  if (value < 72) {
    return {
      key: 'medium',
      label: 'MEDIUM AIRFLOW',
      speedFactor: 1.55,
      particleCount: 54,
      accent: '#087F83',
      badgeClass: 'bg-[#DDF5F1] text-[#087F83] border-[#D1E9E5]',
    };
  }
  return {
    key: 'high',
    label: 'HIGH AIRFLOW',
    speedFactor: 2.7,
    particleCount: 92,
    accent: '#066669',
    badgeClass: 'bg-[#087F83] text-[#FFFFFF] border-[#087F83]',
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
