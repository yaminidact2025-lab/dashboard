/**
 * State classification helpers for SHT31-D Temperature, SHT31-D Humidity,
 * Smart AC Airflow, Energy Load, and HLK-LD2461 mmWave Radar Occupancy.
 * Palette tuned for the Lavender, Royal Purple, Peach & Mint theme.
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
      description: 'Waiting for SHT31-D temperature reading',
    };
  }
  if (temp < 18) {
    return {
      key: 'cold',
      label: 'Cool / Low Temp',
      shortLabel: 'Cold',
      accent: '#4F46E5',
      secondary: '#6366F1',
      glow: 'rgba(99, 102, 241, 0.22)',
      bgTint: 'rgba(238, 242, 255, 0.65)',
      badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200',
      warning: temp < 14,
      warningText: temp < 14 ? 'Low temperature alert — excessive cooling' : null,
      description: 'Cool indigo breeze & low ambient temperature',
    };
  }
  if (temp < 24) {
    return {
      key: 'cool',
      label: 'Cool Comfort',
      shortLabel: 'Cool',
      accent: '#7C3AED',
      secondary: '#8B5CF6',
      glow: 'rgba(124, 58, 237, 0.18)',
      bgTint: 'rgba(245, 243, 255, 0.65)',
      badgeClass: 'bg-violet-50 text-violet-700 border-violet-200',
      warning: false,
      description: 'Gentle cool breeze & pleasant indoor climate',
    };
  }
  if (temp <= 30) {
    return {
      key: 'comfort',
      label: 'Optimal Comfort',
      shortLabel: 'Optimal',
      accent: '#16A34A',
      secondary: '#22C55E',
      glow: 'rgba(22, 163, 74, 0.16)',
      bgTint: 'rgba(240, 253, 244, 0.55)',
      badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      warning: false,
      description: 'Balanced comfortable indoor temperature',
    };
  }
  if (temp <= 35) {
    return {
      key: 'warm',
      label: 'Warm / Heat Waves',
      shortLabel: 'Warm',
      accent: '#EA580C',
      secondary: '#F97316',
      glow: 'rgba(234, 88, 12, 0.24)',
      bgTint: 'rgba(255, 237, 213, 0.65)',
      badgeClass: 'bg-orange-100 text-orange-800 border-orange-300',
      warning: true,
      warningText: 'Elevated ambient temperature — consider cooling',
      description: 'Warm orange glow & rising thermal waves',
    };
  }
  return {
    key: 'hot',
    label: 'High Heat Warning',
    shortLabel: 'Critical Heat',
    accent: '#DC2626',
    secondary: '#EA580C',
    glow: 'rgba(220, 38, 38, 0.24)',
    bgTint: 'rgba(254, 226, 226, 0.55)',
    badgeClass: 'bg-red-50 text-red-700 border-red-300',
    warning: true,
    warningText: 'Critical temperature (>35°C) — immediate cooling advised',
    description: 'Intense thermal surge & heat warning alert',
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
      description: 'Waiting for SHT31-D humidity reading',
    };
  }
  if (humidity < 30) {
    return {
      key: 'dry',
      label: 'Dry Atmosphere',
      shortLabel: 'Dry',
      accent: '#D97706',
      glow: 'rgba(217, 119, 6, 0.16)',
      badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
      warning: humidity < 22,
      warningText: humidity < 22 ? 'Very dry air — comfort warning' : null,
      description: 'Low ambient moisture level',
    };
  }
  if (humidity < 50) {
    return {
      key: 'light',
      label: 'Fresh & Balanced',
      shortLabel: 'Fresh',
      accent: '#6366F1',
      glow: 'rgba(99, 102, 241, 0.18)',
      badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200',
      warning: false,
      description: 'Fresh indoor relative humidity',
    };
  }
  if (humidity <= 70) {
    return {
      key: 'moderate',
      label: 'Optimal Moisture',
      shortLabel: 'Optimal',
      accent: '#16A34A',
      glow: 'rgba(22, 163, 74, 0.16)',
      badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      warning: false,
      description: 'Optimal relative humidity range',
    };
  }
  if (humidity <= 85) {
    return {
      key: 'humid',
      label: 'Dense Moisture',
      shortLabel: 'Humid',
      accent: '#7C3AED',
      glow: 'rgba(124, 58, 237, 0.22)',
      badgeClass: 'bg-violet-50 text-violet-700 border-violet-200',
      warning: true,
      warningText: 'High humidity — dehumidification recommended',
      description: 'Elevated indoor moisture level',
    };
  }
  return {
    key: 'critical',
    label: 'Heavy Moisture Alert',
    shortLabel: 'Very Humid',
    accent: '#4F46E5',
    glow: 'rgba(79, 70, 229, 0.26)',
    badgeClass: 'bg-purple-100 text-purple-800 border-purple-300',
    warning: true,
    warningText: 'Humidity >85% — condensation & mold risk alert',
    description: 'High moisture warning active',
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
      accent: '#64748b',
      badgeClass: 'bg-slate-50 text-slate-700 border-slate-200',
    };
  }
  if (value < 38) {
    return {
      key: 'low',
      label: 'LOW AIRFLOW',
      speedFactor: 0.75,
      particleCount: 28,
      accent: '#22C55E',
      badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    };
  }
  if (value < 72) {
    return {
      key: 'medium',
      label: 'MEDIUM AIRFLOW',
      speedFactor: 1.55,
      particleCount: 54,
      accent: '#16A34A',
      badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-300',
    };
  }
  return {
    key: 'high',
    label: 'HIGH AIRFLOW',
    speedFactor: 2.7,
    particleCount: 92,
    accent: '#15803D',
    badgeClass: 'bg-emerald-600 text-white border-emerald-600',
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
