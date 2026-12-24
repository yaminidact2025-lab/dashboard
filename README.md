# ENERGIX · Smart Energy & Climate Intelligence Dashboard

A premium, interactive, animated IoT AC Energy Monitor dashboard built with **React + Vite + Tailwind CSS + Recharts**, powered by **ESP32-S3**.

## Features

- **4 Navigation Views**
  1. **Overview**: `AC Energy Usage` hero card with live electricity particle animation and daily reference (`10 kWh`), 3D `Air Conditioner` airflow visualizer with interactive toggle switch, `Environmental Monitoring` (dynamic orange SHT31 Temperature gauge, dynamic blue/cyan SHT31 Humidity droplets, `Room Occupancy` LD2461 status), `Energy Analytics` hourly bar chart preview, and `Smart Detection` animated radar scanner.
  2. **Energy Analytics**: Hourly (measured vs. estimated projection), Daily & Weekly comparison, Monthly consumption & projected billing, Peak Usage Window, and transparent data provenance labeling.
  3. **Smart Detection**: Full-size mmWave Radar scanner, Hardware Node Health status, Active Intelligence Alerts, real-time state transition event log, and Live Telemetry JSON Inspector.
  4. **Settings**: Switch between **Demo Mode**, **Live WebSocket / MQTT-over-WS**, and **Live HTTP Polling**. Configure endpoint URLs, MQTT topic reference, radar model (`LD2461`, `HLK-LD2450`, `HLK-LD2410`, etc.), optional physical AC control module, tariff rate, and alert thresholds.

- **Data Integrity**
  - Demo Mode is clearly labeled **DEMO MONITORING** and provides scenario presets (`Balanced`, `Cold (<18°C)`, `Heatwave (>35°C)`, `High Humidity`, `Room Empty`) plus sliders to test every animation live.
  - In Live Mode (`live-ws` / `live-http`), missing sensor fields stay `null` and render as `--` / `Sensor Offline`. The app **never** fabricates live sensor readings or invents people counts if the configured radar model is presence-only.
  - The AC ON/OFF switch is labeled **Demo Control** unless physical hardware control is enabled in Settings.

## Running Locally

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

## ESP32-S3 Telemetry JSON Schema

Publish this JSON over WebSocket or return it from your HTTP endpoint (example values only):

```json
{
  "temperature": 27.9,
  "humidity": 62,
  "occupancy": true,
  "people_count": 2,
  "airflow": 48,
  "ac_status": true,
  "energy_kwh": 4.82
}
```

Optional extended fields: `ac_power_watts`, `fan_speed`, `voltage`, `current`, `rssi`, `device_id`.

## Optional AC Hardware Control

When **Physical AC / IR Control Connected** is enabled in Settings, toggling AC ON/OFF sends an HTTP `POST` request to your configured AC Control URL:

```json
{ "ac_status": true, "source": "dashboard", "ts": 1735045396000 }
```
