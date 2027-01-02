import { useCallback, useEffect, useRef, useState } from 'react';
import {
  BarChart3,
  Clock,
  LayoutDashboard,
  Menu,
  Radar,
  Settings,
  WifiOff,
  X,
  Zap,
} from 'lucide-react';
import {
  createLiveSensorConnection,
  DEFAULT_CONFIG,
  DEMO_PRESETS,
  EMPTY_TELEMETRY,
  generateDemoHistory,
  sendAcControlCommand,
} from './services/sensorService';
import { formatRelativeTime } from './utils/climateState';
import OverviewView from './views/OverviewView';
import AnalyticsView from './views/AnalyticsView';
import SmartDetectionView from './views/SmartDetectionView';
import SettingsView from './views/SettingsView';
import AirflowWavesBackground from './components/AirflowWavesBackground';

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', eyebrow: 'WORKSPACE / OVERVIEW', heading: 'Energy Overview', sub: 'Intelligent air conditioning energy management', icon: LayoutDashboard },
  { id: 'analytics', label: 'Energy Analytics', eyebrow: 'WORKSPACE / ANALYTICS', heading: 'Energy Analytics', sub: 'Measured consumption, peaks & cost projections', icon: BarChart3 },
  { id: 'detection', label: 'Smart Detection', eyebrow: 'WORKSPACE / DETECTION', heading: 'Smart Detection', sub: 'mmWave radar presence & real-time alerts', icon: Radar },
  { id: 'settings', label: 'Settings', eyebrow: 'WORKSPACE / SETTINGS', heading: 'Settings', sub: 'ESP32-S3 telemetry, radar model & alert limits', icon: Settings },
];

const STORAGE_KEY = 'energix_ac_energy_config_v3';

function loadConfig() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_CONFIG;
    return { ...DEFAULT_CONFIG, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_CONFIG;
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [config, setConfig] = useState(loadConfig);
  const [reconnectNonce, setReconnectNonce] = useState(0);

  const [telemetry, setTelemetry] = useState(() =>
    config.mode === 'demo'
      ? { ...EMPTY_TELEMETRY, ...DEMO_PRESETS.balanced, timestamp: Date.now(), source: 'demo' }
      : EMPTY_TELEMETRY
  );
  const [history, setHistory] = useState(() =>
    config.mode === 'demo' ? generateDemoHistory() : []
  );
  const [connectionStatus, setConnectionStatus] = useState(
    config.mode === 'demo' ? 'demo' : 'connecting'
  );
  const [connectionError, setConnectionError] = useState(null);
  const [events, setEvents] = useState([]);
  const [toast, setToast] = useState(null);
  const [nowTime, setNowTime] = useState(() => new Date());
  const [citLogoMissing, setCitLogoMissing] = useState(false);

  const prevStateRef = useRef(telemetry);
  const toastTimerRef = useRef(null);

  const pushEvent = useCallback((message, level = 'info') => {
    setEvents((prev) => [
      { id: `${Date.now()}-${Math.random()}`, message, level, timestamp: Date.now() },
      ...prev.slice(0, 29),
    ]);
  }, []);

  const showToast = useCallback((message, tone = 'info') => {
    setToast({ message, tone });
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 3400);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
    } catch {
      // ignore quota errors
    }
  }, [config]);

  // Live clock matching screenshot header
  useEffect(() => {
    const id = setInterval(() => setNowTime(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  // Log meaningful state transitions (presence & AC)
  useEffect(() => {
    const prev = prevStateRef.current;
    if (prev.occupancy !== null && telemetry.occupancy !== null) {
      if (prev.occupancy !== telemetry.occupancy) {
        const msg = telemetry.occupancy
          ? 'Human presence detected by mmWave radar'
          : 'Room occupancy cleared';
        pushEvent(msg, telemetry.occupancy ? 'success' : 'info');
      }
    }
    if (prev.ac_status !== null && telemetry.ac_status !== null) {
      if (prev.ac_status !== telemetry.ac_status) {
        pushEvent(`AC switched ${telemetry.ac_status ? 'ON' : 'OFF'}`, 'info');
      }
    }
    prevStateRef.current = telemetry;
  }, [telemetry, pushEvent]);

  // Data Connection Effect (Demo Simulator OR Live WS / HTTP)
  useEffect(() => {
    if (config.mode === 'demo') {
      setConnectionStatus('demo');
      setConnectionError(null);
      setTelemetry((prev) =>
        prev.source === 'demo'
          ? prev
          : { ...EMPTY_TELEMETRY, ...DEMO_PRESETS.balanced, timestamp: Date.now(), source: 'demo' }
      );
      setHistory((prev) => (prev.length > 0 && prev[0]?.isDemo ? prev : generateDemoHistory()));

      const interval = setInterval(() => {
        setTelemetry((prev) => {
          const jitterTemp = Number(((Math.random() - 0.5) * 0.2).toFixed(1));
          const jitterHum = Math.round((Math.random() - 0.5) * 1.4);
          const nextTemp = Number(
            Math.max(12, Math.min(42, (prev.temperature ?? 27.9) + jitterTemp)).toFixed(1)
          );
          const nextHum = Math.max(15, Math.min(96, Math.round((prev.humidity ?? 62) + jitterHum)));
          const nextAcWatts = prev.ac_status
            ? Math.max(
                180,
                Math.round((prev.ac_power_watts ?? 1120) + (Math.random() - 0.5) * 28)
              )
            : 14;
          const nextEnergy = Number(
            Math.max(0.1, (prev.energy_kwh ?? 4.82) + (prev.ac_status ? 0.002 : 0.0002)).toFixed(3)
          );
          const now = Date.now();

          const updated = {
            ...prev,
            temperature: nextTemp,
            humidity: nextHum,
            ac_power_watts: nextAcWatts,
            energy_kwh: nextEnergy,
            timestamp: now,
            source: 'demo',
          };

          setHistory((h) => [
            ...h.slice(-39),
            {
              time: now,
              label: new Date(now).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              temperature: nextTemp,
              humidity: nextHum,
              energy_kwh: Number(nextEnergy.toFixed(2)),
              power_watts: nextAcWatts,
              isDemo: true,
            },
          ]);

          return updated;
        });
      }, 3200);

      return () => clearInterval(interval);
    }

    // Live mode: NEVER inject fake readings
    setConnectionError(null);
    setTelemetry(EMPTY_TELEMETRY);
    setHistory([]);

    const cleanup = createLiveSensorConnection(config, {
      onStatus: (status) => {
        setConnectionStatus(status);
        if (status === 'connected') setConnectionError(null);
      },
      onError: (err) => setConnectionError(err),
      onData: (packet) => {
        setTelemetry(packet);
        const now = packet.timestamp || Date.now();
        setHistory((prev) => [
          ...prev.slice(-39),
          {
            time: now,
            label: new Date(now).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            temperature: packet.temperature,
            humidity: packet.humidity,
            energy_kwh: packet.energy_kwh,
            power_watts: typeof packet.ac_power_watts === 'number' ? packet.ac_power_watts : null,
            isDemo: false,
          },
        ]);
      },
    });

    return cleanup;
  }, [config.mode, config.wsUrl, config.httpUrl, config.pollIntervalMs, config.radarProvidesCount, reconnectNonce]);

  const handleUpdateConfig = useCallback((patch) => {
    setConfig((prev) => ({ ...prev, ...patch }));
  }, []);

  const handlePatchTelemetry = useCallback((patch) => {
    setTelemetry((prev) => {
      const next = { ...prev, ...patch, timestamp: Date.now(), source: 'demo' };
      const now = Date.now();
      setHistory((h) => [
        ...h.slice(-39),
        {
          time: now,
          label: new Date(now).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          temperature: next.temperature,
          humidity: next.humidity,
          energy_kwh: next.energy_kwh,
          power_watts: next.ac_status ? next.ac_power_watts ?? 0 : 14,
          isDemo: true,
        },
      ]);
      return next;
    });
  }, []);

  const handleApplyPreset = useCallback(
    (presetKey) => {
      const preset = DEMO_PRESETS[presetKey];
      if (!preset) return;
      const people_count = config.radarProvidesCount ? preset.people_count : null;
      handlePatchTelemetry({ ...preset, people_count });
      pushEvent(`Applied demo scenario: ${preset.label}`, 'info');
      showToast(`Scenario loaded: ${preset.label}`, 'info');
    },
    [config.radarProvidesCount, handlePatchTelemetry, pushEvent, showToast]
  );

  const handleToggleAc = useCallback(
    async (targetOn) => {
      const res = await sendAcControlCommand(targetOn, config);
      if (res.mode === 'demo') {
        handlePatchTelemetry({
          ac_status: targetOn,
          airflow: targetOn ? (telemetry.airflow && telemetry.airflow > 0 ? telemetry.airflow : 48) : 0,
          ac_power_watts: targetOn ? 1120 : 14,
          fan_speed: targetOn ? 'Medium' : 'Off',
        });
        showToast(res.message, 'info');
      } else if (res.ok) {
        setTelemetry((prev) => ({ ...prev, ac_status: targetOn }));
        showToast(res.message, 'success');
      } else {
        showToast(res.message, 'alert');
      }
    },
    [config, handlePatchTelemetry, telemetry.airflow, showToast]
  );

  const isDemo = config.mode === 'demo';
  const currentNav = NAV_ITEMS.find((n) => n.id === activeTab) || NAV_ITEMS[0];
  const formattedClock = nowTime.toLocaleTimeString([], {
    hour: 'numeric',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  });
  const formattedDate = nowTime.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  return (
    <div className="app-bg relative flex min-h-screen w-full">
      {/* Subtle Light-Lavender Ambient Curves */}
      <AirflowWavesBackground />

      {/* Desktop Sidebar — Fixed Full-Height Deep Navy-Purple Gradient */}
      <aside className="sidebar-theme hidden w-64 shrink-0 flex-col border-r border-white/10 shadow-[6px_0_28px_-14px_rgba(22,18,46,0.45)] lg:fixed lg:inset-y-0 lg:left-0 lg:flex z-30">
        {/* ENERGIX Brand Mark */}
        <div className="flex items-center gap-3 border-b border-white/10 px-5 py-5">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#8B5CF6] to-[#6D28D9] shadow-[0_8px_20px_-6px_rgba(139,92,246,0.65)]">
            <Zap className="h-5.5 w-5.5 text-white fill-white" />
          </div>
          <div className="min-w-0">
            <h1 className="text-base font-extrabold tracking-wide text-white">ENERGIX</h1>
            <p className="truncate text-[10px] font-medium tracking-wide text-violet-200/80">
              Smart AC Energy Monitor
            </p>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="flex flex-1 flex-col gap-1.5 px-3 py-5" aria-label="Primary Navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`group flex cursor-pointer items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-all duration-200 ${
                  active
                    ? 'nav-active-gradient text-white'
                    : 'text-violet-100/80 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon
                  className={`h-4.5 w-4.5 transition-colors ${
                    active ? 'text-white' : 'text-violet-300/80 group-hover:text-white'
                  }`}
                />
                <span>{item.label}</span>
                {active && (
                  <span className="ml-auto h-1.5 w-1.5 rounded-full bg-white" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Sidebar Data Source Footer */}
        <div className="border-t border-white/10 p-4">
          <div className="rounded-2xl border border-white/12 bg-white/[0.06] p-3.5 backdrop-blur-sm">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold text-violet-100">Data Source</span>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                  isDemo
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/35'
                    : connectionStatus === 'connected'
                    ? 'bg-violet-500/25 text-violet-100 border border-violet-300/40'
                    : 'bg-rose-500/20 text-rose-200 border border-rose-400/35'
                }`}
              >
                {isDemo ? 'DEMO' : connectionStatus.toUpperCase()}
              </span>
            </div>
            <p className="mt-1.5 truncate font-mono text-[10px] text-violet-200/75">
              {isDemo
                ? 'Interactive Simulator'
                : config.mode === 'live-ws'
                ? config.wsUrl
                : config.httpUrl}
            </p>
            <button
              type="button"
              onClick={() => handleUpdateConfig({ mode: isDemo ? 'live-ws' : 'demo' })}
              className="mt-2.5 w-full cursor-pointer rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#9333EA] px-2.5 py-2 text-[11px] font-semibold text-white shadow-[0_6px_16px_-8px_rgba(147,51,234,0.65)] transition hover:from-[#6D28D9] hover:to-[#7E22CE]"
            >
              {isDemo ? 'Switch to Live Hardware' : 'Return to Demo Mode'}
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-[#16122E]/50 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="sidebar-theme relative flex h-full w-64 flex-col border-r border-white/10 p-4 shadow-2xl">
            <div className="mb-5 flex items-center justify-between border-b border-white/10 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#8B5CF6] to-[#6D28D9]">
                  <Zap className="h-4.5 w-4.5 text-white fill-white" />
                </div>
                <div>
                  <span className="block text-sm font-extrabold tracking-wide text-white">ENERGIX</span>
                  <span className="block text-[9px] text-violet-200/75">Smart AC Energy Monitor</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg p-1.5 text-violet-200 hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex flex-1 flex-col gap-1.5">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                      active
                        ? 'nav-active-gradient text-white'
                        : 'text-violet-100/80 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <Icon className="h-4.5 w-4.5" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
            <div className="mt-auto rounded-xl border border-white/12 bg-white/[0.06] p-3">
              <div className="flex items-center justify-between text-[11px] font-semibold text-violet-100">
                <span>Data Source</span>
                <span className="text-emerald-300 uppercase">{isDemo ? 'DEMO' : connectionStatus}</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  handleUpdateConfig({ mode: isDemo ? 'live-ws' : 'demo' });
                  setMobileMenuOpen(false);
                }}
                className="mt-2 w-full rounded-lg bg-gradient-to-r from-[#7C3AED] to-[#9333EA] px-2.5 py-1.5 text-[11px] font-semibold text-white"
              >
                {isDemo ? 'Switch to Live Hardware' : 'Return to Demo Mode'}
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Column — offset by fixed sidebar width on desktop */}
      <div className="relative z-10 flex min-w-0 flex-1 flex-col lg:pl-64">
        {/* Top Header */}
        <header className="sticky top-0 z-30 border-b border-[#E5DFF5]/80 bg-[#F7F5FD]/85 px-4 py-4 backdrop-blur-xl sm:px-6">
          <div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#DDD6FE] bg-white text-[#6D28D9] shadow-xs lg:hidden"
                aria-label="Open menu"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#7C3AED]">
                  {currentNav.eyebrow}
                </p>
                <h2 className="truncate text-xl font-extrabold tracking-tight text-[#1E1B4B] sm:text-2xl">
                  {currentNav.heading}
                </h2>
                <p className="hidden text-xs text-[#64748B] sm:block">{currentNav.sub}</p>
              </div>
            </div>

            <div className="flex items-center gap-4 sm:gap-5">
              <div className="flex flex-col items-end gap-1">
                <div
                  className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-wider shadow-xs ${
                    isDemo
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                      : connectionStatus === 'connected'
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                      : 'border-rose-300 bg-rose-50 text-rose-700'
                  }`}
                >
                  <span className="relative flex h-2 w-2">
                    {(isDemo || connectionStatus === 'connected') && (
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-75" />
                    )}
                    <span
                      className={`relative inline-flex h-2 w-2 rounded-full ${
                        isDemo || connectionStatus === 'connected' ? 'bg-emerald-500' : 'bg-rose-500'
                      }`}
                    />
                  </span>
                  {isDemo
                    ? 'DEMO MONITORING'
                    : connectionStatus === 'connected'
                    ? 'LIVE MONITORING'
                    : connectionStatus.toUpperCase()}
                </div>

                <div className="flex items-center gap-3 text-[11px] text-[#64748B]">
                  <span className="font-mono font-semibold text-[#1E1B4B]">{formattedClock}</span>
                  <span className="hidden sm:inline">{formattedDate}</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3 w-3 text-[#7C3AED]" />
                    {formatRelativeTime(telemetry.timestamp)}
                  </span>
                </div>
              </div>

              {/* Exact Uploaded CIT Logo — original yellow circle, colors & proportions preserved */}
              {!citLogoMissing && (
                <div className="flex h-[64px] w-[64px] sm:h-[74px] sm:w-[74px] shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-white bg-white ring-1 ring-[#E5DFF5] shadow-[0_6px_18px_-6px_rgba(30,27,75,0.2)]">
                  <img
                    src="/cit-logo.png"
                    alt="Chennai Institute of Technology"
                    className="h-full w-full object-contain"
                    onError={() => setCitLogoMissing(true)}
                  />
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Offline Warning Banner */}
        {!isDemo && connectionStatus !== 'connected' && (
          <div className="mx-4 mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs text-rose-800 sm:mx-6">
            <div className="flex items-center gap-2">
              <WifiOff className="h-4 w-4 shrink-0 text-rose-600" />
              <span>
                <strong>Sensor Offline:</strong>{' '}
                {connectionError || 'Waiting for live ESP32-S3 JSON telemetry.'} Missing sensor
                values are shown as <code className="font-mono">--</code> rather than fake data.
              </span>
            </div>
            <button
              type="button"
              onClick={() => setReconnectNonce((n) => n + 1)}
              className="cursor-pointer rounded-lg border border-rose-300 bg-[#FFFFFF] px-2.5 py-1 text-[11px] font-semibold text-rose-700 hover:bg-rose-100"
            >
              Retry Now
            </button>
          </div>
        )}

        {/* Active Page View */}
        <main className="mx-auto w-full max-w-[1320px] flex-1 p-4 sm:p-6">
          {activeTab === 'overview' && (
            <OverviewView
              telemetry={telemetry}
              history={history}
              config={config}
              connectionStatus={connectionStatus}
              onToggleAc={handleToggleAc}
              onPatchTelemetry={handlePatchTelemetry}
              onApplyPreset={handleApplyPreset}
              onUpdateConfig={handleUpdateConfig}
              onNavigate={setActiveTab}
            />
          )}
          {activeTab === 'analytics' && (
            <AnalyticsView telemetry={telemetry} config={config} />
          )}
          {activeTab === 'detection' && (
            <SmartDetectionView
              telemetry={telemetry}
              config={config}
              connectionStatus={connectionStatus}
              events={events}
            />
          )}
          {activeTab === 'settings' && (
            <SettingsView
              config={config}
              onUpdateConfig={handleUpdateConfig}
              onReconnect={() => setReconnectNonce((n) => n + 1)}
              connectionStatus={connectionStatus}
            />
          )}
        </main>

        {/* Footer */}
        <footer className="mt-4 border-t border-[#E5DFF5] bg-gradient-to-r from-[#F5F2FD]/90 via-[#F8F6FE]/90 to-[#F3EEFC]/90 px-4 py-5 sm:px-6">
          <div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-2 text-[11px] font-medium text-[#6B6385]">
            <span className="font-semibold tracking-[0.08em] text-[#4C3F72]">
              ENERGIX – SMART AC ENERGY MONITORING &amp; AUTOMATION
            </span>
            <span>Chennai Institute of Technology · ESP32-S3 · SHT31-D · HLK-LD2461</span>
          </div>
        </footer>
      </div>

      {/* Live Toast Notification */}
      {toast && (
        <div
          className={`fixed right-5 bottom-5 z-50 rounded-xl border px-4 py-3 text-xs font-semibold shadow-xl backdrop-blur-xl transition-all ${
            toast.tone === 'success'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : toast.tone === 'alert'
              ? 'border-rose-300 bg-rose-50 text-rose-900'
              : 'border-[#DDD6FE] bg-white text-[#1E1B4B]'
          }`}
        >
          {toast.message}
        </div>
      )}
    </div>
  );
}
