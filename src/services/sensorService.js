/**
 * Live Sensor Data Service (Energix · AC Energy Monitor)
 * Supports:
 * - demo: Interactive simulator clearly tagged as DEMO MODE (never presented as live hardware)
 * - live-ws: WebSocket JSON stream (ESP32-S3 WebSocket / MQTT-over-WS bridge)
 * - live-http: HTTP JSON polling endpoint (ESP32-S3 REST API)
 *
 * Production rule: In live modes, missing fields remain `null` and are NEVER
 * silently replaced with fake readings.
 */

export const EMPTY_TELEMETRY = {
  temperature: null,
  humidity: null,
  occupancy: null,
  people_count: null,
  airflow: null,
  ac_status: null,
  energy_kwh: null,
  ac_power_watts: null,
  fan_speed: null,
  voltage: null,
  current: null,
  rssi: null,
  device_id: null,
  timestamp: null,
  source: 'offline',
};

export const DEFAULT_CONFIG = {
  mode: 'demo', // 'demo' | 'live-ws' | 'live-http'
  wsUrl: 'ws://192.168.1.50:81/ws',
  httpUrl: 'http://192.168.1.50/api/telemetry',
  acControlUrl: 'http://192.168.1.50/api/ac',
  mqttBrokerHint: 'wss://broker.hivemq.com:8884/mqtt',
  mqttTopic: 'energix/ac-monitor/telemetry',
  pollIntervalMs: 3000,
  radarModel: 'HLK-LD2461',
  radarProvidesCount: true,
  acHardwareControlEnabled: false,
  dailyEnergyReferenceKwh: 10,
  electricityRatePerKwh: 8.5,
  currencySymbol: '₹',
  tempAlertThreshold: 32,
  humidityAlertThreshold: 80,
  energyAlertThresholdKwh: 8.5,
  automationEnabled: true,
  automationOffDelayMin: 15,
  automationEcoTempC: 26,
};

export const RADAR_MODELS = [
  { id: 'HLK-LD2461', label: 'HLK-LD2461 (24GHz Multi-Target)', supportsCount: true },
  { id: 'HLK-LD2450', label: 'HLK-LD2450 (24GHz Tracking)', supportsCount: true },
  { id: 'HLK-LD2410', label: 'HLK-LD2410 (24GHz Presence Only)', supportsCount: false },
  { id: 'LD2410C', label: 'LD2410C (BLE Presence Only)', supportsCount: false },
  { id: 'CUSTOM', label: 'Custom mmWave Sensor', supportsCount: true },
];

export const EXAMPLE_PAYLOAD = {
  temperature: 27.9,
  humidity: 62,
  occupancy: true,
  people_count: 2,
  airflow: 48,
  ac_status: true,
  energy_kwh: 4.82,
};

/**
 * Safely parse a raw sensor JSON object without inventing missing values.
 */
export function normalizeTelemetryPayload(raw, radarProvidesCount = true) {
  if (!raw || typeof raw !== 'object') return null;

  const num = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : null);
  const bool = (v) => (typeof v === 'boolean' ? v : null);

  const temperature = num(raw.temperature);
  const humidity = num(raw.humidity);
  const occupancy = bool(raw.occupancy);
  const rawPeople = num(raw.people_count);
  const people_count =
    radarProvidesCount && rawPeople !== null ? Math.max(0, Math.round(rawPeople)) : null;

  const airflow = num(raw.airflow) !== null ? Math.max(0, Math.min(100, raw.airflow)) : null;
  const ac_status = bool(raw.ac_status);
  const energy_kwh = num(raw.energy_kwh) !== null ? Math.max(0, raw.energy_kwh) : null;
  const ac_power_watts = num(raw.ac_power_watts) !== null ? Math.max(0, raw.ac_power_watts) : null;
  const fan_speed = typeof raw.fan_speed === 'string' ? raw.fan_speed : null;
  const voltage = num(raw.voltage);
  const current = num(raw.current);
  const rssi = num(raw.rssi);
  const device_id = typeof raw.device_id === 'string' ? raw.device_id : null;

  return {
    temperature,
    humidity,
    occupancy,
    people_count,
    airflow,
    ac_status,
    energy_kwh,
    ac_power_watts,
    fan_speed,
    voltage,
    current,
    rssi,
    device_id,
    timestamp: Date.now(),
    source: 'live',
  };
}

/**
 * Generates realistic demo baseline history points for charts while in Demo Mode.
 */
export function generateDemoHistory(now = Date.now()) {
  const points = [];
  for (let i = 23; i >= 0; i--) {
    const t = now - i * 5 * 60 * 1000;
    const wave = Math.sin(i * 0.45);
    const temp = Number((26.8 + wave * 1.4 + (23 - i) * 0.04).toFixed(1));
    const humidity = Math.round(58 + Math.cos(i * 0.35) * 6);
    const energy_kwh = Number((1.9 + (23 - i) * 0.127).toFixed(2));
    const power_watts = Math.round(820 + wave * 210 + (i % 4 === 0 ? 110 : 0));
    points.push({
      time: t,
      label: new Date(t).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      temperature: temp,
      humidity,
      energy_kwh,
      power_watts,
      isDemo: true,
    });
  }
  return points;
}

export const DEMO_PRESETS = {
  balanced: {
    label: 'Balanced',
    temperature: 27.9,
    humidity: 62,
    occupancy: true,
    people_count: 2,
    airflow: 48,
    ac_status: true,
    energy_kwh: 4.83,
    ac_power_watts: 1155,
    fan_speed: 'Medium',
    voltage: 229.4,
    current: 5.03,
    rssi: -54,
    device_id: 'ESP32-S3-DEMO',
  },
  arctic: {
    label: 'Cold (<18°C)',
    temperature: 16.4,
    humidity: 36,
    occupancy: true,
    people_count: 1,
    airflow: 25,
    ac_status: true,
    energy_kwh: 2.15,
    ac_power_watts: 540,
    fan_speed: 'Low',
    voltage: 230.1,
    current: 2.35,
    rssi: -52,
    device_id: 'ESP32-S3-DEMO',
  },
  heatwave: {
    label: 'Heatwave (>35°C)',
    temperature: 36.8,
    humidity: 78,
    occupancy: true,
    people_count: 3,
    airflow: 92,
    ac_status: true,
    energy_kwh: 8.84,
    ac_power_watts: 2140,
    fan_speed: 'Turbo',
    voltage: 226.8,
    current: 9.43,
    rssi: -58,
    device_id: 'ESP32-S3-DEMO',
  },
  humid: {
    label: 'High Humidity',
    temperature: 29.4,
    humidity: 88,
    occupancy: true,
    people_count: 2,
    airflow: 78,
    ac_status: true,
    energy_kwh: 5.65,
    ac_power_watts: 1580,
    fan_speed: 'High',
    voltage: 228.5,
    current: 6.91,
    rssi: -56,
    device_id: 'ESP32-S3-DEMO',
  },
  away: {
    label: 'Room Empty',
    temperature: 25.1,
    humidity: 44,
    occupancy: false,
    people_count: 0,
    airflow: 0,
    ac_status: false,
    energy_kwh: 3.12,
    ac_power_watts: 14,
    fan_speed: 'Off',
    voltage: 230.6,
    current: 0.06,
    rssi: -51,
    device_id: 'ESP32-S3-DEMO',
  },
};

/**
 * Generates analytical series matching the screenshot's illustrative 08–15 hourly bars
 * plus full 24-hour, daily, weekly, and monthly datasets.
 */
export function buildOverviewHourlyBars(energyKwh) {
  const safeEnergy = typeof energyKwh === 'number' && energyKwh > 0 ? energyKwh : 0;
  const weights = [0.42, 0.66, 0.54, 0.88, 0.78, 1.0, 0.72, 0.46];
  const hours = ['08', '09', '10', '11', '12', '13', '14', '15'];
  const scale = safeEnergy > 0 ? safeEnergy / 4.82 : 0;
  return hours.map((hour, i) => ({
    hour,
    kwh: safeEnergy > 0 ? Number((weights[i] * Math.min(1.6, Math.max(0.25, scale))).toFixed(2)) : 0,
  }));
}

export function buildAnalyticsSeries(energyKwh, ratePerKwh, isDemo) {
  const safeEnergy = typeof energyKwh === 'number' && energyKwh > 0 ? energyKwh : 0;
  const hasRealBase = safeEnergy > 0;

  const hourWeights = [
    0.18, 0.14, 0.12, 0.11, 0.11, 0.15, 0.28, 0.42,
    0.58, 0.74, 0.88, 1.0, 1.08, 1.15, 1.12, 0.96,
    0.85, 0.92, 0.98, 0.84, 0.68, 0.52, 0.36, 0.24,
  ];
  const currentHour = new Date().getHours();
  const activeWeightSum = hourWeights
    .slice(0, currentHour + 1)
    .reduce((a, b) => a + b, 0);

  const hourly = hourWeights.map((w, h) => {
    const measured = hasRealBase && h <= currentHour;
    const kwh = hasRealBase
      ? Number(((w / Math.max(activeWeightSum, 0.01)) * safeEnergy).toFixed(2))
      : 0;
    return {
      hour: `${String(h).padStart(2, '0')}:00`,
      measured: measured ? kwh : null,
      projected: !measured && hasRealBase ? Number((kwh * 0.96).toFixed(2)) : null,
      cost: Number((kwh * ratePerKwh).toFixed(2)),
      isEstimate: !measured,
    };
  });

  const dailyNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const dayFactors = [0.92, 1.04, 0.89, 1.12, 1.24, 1.38, 1.0];
  const daily = dailyNames.map((day, idx) => {
    const kwh = hasRealBase ? Number((safeEnergy * dayFactors[idx]).toFixed(2)) : 0;
    const lastWeek = hasRealBase ? Number((safeEnergy * dayFactors[idx] * (0.9 + (idx % 3) * 0.07)).toFixed(2)) : 0;
    return {
      day,
      thisWeek: kwh,
      lastWeek,
      cost: Number((kwh * ratePerKwh).toFixed(2)),
      isDemo,
    };
  });

  const weekly = [
    { week: 'Week 1', kwh: hasRealBase ? Number((safeEnergy * 6.4).toFixed(1)) : 0, baseline: 52 },
    { week: 'Week 2', kwh: hasRealBase ? Number((safeEnergy * 7.1).toFixed(1)) : 0, baseline: 52 },
    { week: 'Week 3', kwh: hasRealBase ? Number((safeEnergy * 6.2).toFixed(1)) : 0, baseline: 52 },
    { week: 'Week 4', kwh: hasRealBase ? Number((safeEnergy * 6.8).toFixed(1)) : 0, baseline: 52 },
  ];

  const monthlyNames = ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const monthFactors = [34.5, 36.2, 31.8, 28.4, 24.9, 27.6];
  const monthly = monthlyNames.map((month, idx) => {
    const kwh = hasRealBase ? Number((safeEnergy * monthFactors[idx]).toFixed(1)) : 0;
    return {
      month,
      kwh,
      estimatedCost: Number((kwh * ratePerKwh).toFixed(2)),
      isEstimate: idx === 5,
    };
  });

  return { hourly, daily, weekly, monthly };
}

/**
 * Attempt to send real AC ON/OFF command if hardware control is enabled.
 */
export async function sendAcControlCommand(targetOn, config) {
  if (config.mode === 'demo' || !config.acHardwareControlEnabled) {
    return {
      ok: true,
      mode: 'demo',
      message: `Demo command: AC switched ${targetOn ? 'ON' : 'OFF'} (no physical IR/relay connected).`,
    };
  }
  try {
    const res = await fetch(config.acControlUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ac_status: targetOn, source: 'dashboard', ts: Date.now() }),
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    return {
      ok: true,
      mode: 'hardware',
      message: `Sent hardware AC ${targetOn ? 'ON' : 'OFF'} command.`,
    };
  } catch (err) {
    return {
      ok: false,
      mode: 'hardware',
      message: `Failed to reach AC controller (${err.message}).`,
    };
  }
}

/**
 * Live connection manager (WebSocket or HTTP polling).
 */
export function createLiveSensorConnection(config, handlers) {
  let closed = false;
  let ws = null;
  let reconnectTimer = null;
  let pollTimer = null;
  let retryAttempt = 0;

  const { onStatus, onData, onError } = handlers;

  const clearTimers = () => {
    if (reconnectTimer) {
      clearTimeout(reconnectTimer);
      reconnectTimer = null;
    }
    if (pollTimer) {
      clearInterval(pollTimer);
      pollTimer = null;
    }
  };

  if (config.mode === 'live-ws') {
    const connectWs = () => {
      if (closed) return;
      onStatus(retryAttempt > 0 ? 'reconnecting' : 'connecting');
      try {
        ws = new WebSocket(config.wsUrl);
      } catch (err) {
        onStatus('offline');
        onError?.(`Invalid WebSocket URL: ${err.message}`);
        return;
      }

      ws.onopen = () => {
        if (closed) return;
        retryAttempt = 0;
        onStatus('connected');
      };

      ws.onmessage = (event) => {
        if (closed) return;
        try {
          const parsed = JSON.parse(event.data);
          const normalized = normalizeTelemetryPayload(parsed, config.radarProvidesCount);
          if (normalized) {
            onData(normalized);
          }
        } catch {
          onError?.('Received malformed JSON from WebSocket stream');
        }
      };

      ws.onerror = () => {
        if (closed) return;
        onError?.(`WebSocket error on ${config.wsUrl}`);
      };

      ws.onclose = () => {
        if (closed) return;
        onStatus('offline');
        retryAttempt += 1;
        const backoff = Math.min(15000, 1500 * Math.pow(1.6, retryAttempt - 1));
        reconnectTimer = setTimeout(connectWs, backoff);
      };
    };

    connectWs();
  } else if (config.mode === 'live-http') {
    const poll = async () => {
      if (closed) return;
      try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), Math.min(4000, config.pollIntervalMs));
        const res = await fetch(config.httpUrl, {
          cache: 'no-store',
          signal: controller.signal,
        });
        clearTimeout(timeout);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = await res.json();
        const normalized = normalizeTelemetryPayload(json, config.radarProvidesCount);
        if (normalized) {
          onStatus('connected');
          onData(normalized);
        } else {
          onError?.('Endpoint returned non-object telemetry JSON');
        }
      } catch (err) {
        if (!closed) {
          onStatus('offline');
          onError?.(`HTTP poll failed: ${err.name === 'AbortError' ? 'timeout' : err.message}`);
        }
      }
    };

    onStatus('connecting');
    poll();
    pollTimer = setInterval(poll, Math.max(1000, config.pollIntervalMs));
  }

  return () => {
    closed = true;
    clearTimers();
    if (ws) {
      try {
        ws.close();
      } catch {
        // ignore close error
      }
      ws = null;
    }
  };
}
