export default function AirflowWavesBackground() {
  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
      aria-hidden="true"
    >
      {/* Subtle diagonal cool-air sheen sweeps */}
      <div className="airflow-sheen airflow-sheen-a" />
      <div className="airflow-sheen airflow-sheen-b" />

      {/* LAYER 1: Broad soft translucent airflow ribbons (right-to-left, blurred) */}
      <div className="airflow-track airflow-track-slow absolute inset-0 w-[200%] opacity-95 blur-[5px]">
        <svg
          className="h-full w-full"
          viewBox="0 0 2880 900"
          preserveAspectRatio="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="airBandBack1" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.3" />
              <stop offset="25%" stopColor="#ffffff" stopOpacity="0.58" />
              <stop offset="50%" stopColor="#14b8a6" stopOpacity="0.28" />
              <stop offset="75%" stopColor="#67e8f9" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#22d3ee" stopOpacity="0.3" />
            </linearGradient>
            <linearGradient id="airBandBack2" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#14b8a6" stopOpacity="0.24" />
              <stop offset="30%" stopColor="#67e8f9" stopOpacity="0.38" />
              <stop offset="55%" stopColor="#ffffff" stopOpacity="0.52" />
              <stop offset="80%" stopColor="#2dd4bf" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#14b8a6" stopOpacity="0.24" />
            </linearGradient>
          </defs>

          {/* Upper sweeping air sheet */}
          <path
            d="M0,190 C240,85 480,275 720,175 C960,75 1200,265 1440,190 C1680,85 1920,275 2160,175 C2400,75 2640,265 2880,190 L2880,315 C2640,390 2400,200 2160,300 C1920,400 1680,210 1440,315 C1200,390 960,200 720,300 C480,400 240,210 0,315 Z"
            fill="url(#airBandBack1)"
          />

          {/* Lower broad flowing ribbon */}
          <path
            d="M0,565 C240,455 480,660 720,550 C960,440 1200,645 1440,565 C1680,455 1920,660 2160,550 C2400,440 2640,645 2880,565 L2880,735 C2640,815 2400,610 2160,720 C1920,830 1680,625 1440,735 C1200,815 960,610 720,720 C480,830 240,625 0,735 Z"
            fill="url(#airBandBack2)"
          />
        </svg>
      </div>

      {/* LAYER 2: Mid-depth silky cyan & turquoise curved AC wave bands */}
      <div className="airflow-track airflow-track-med absolute inset-0 w-[200%] opacity-95 blur-[1px]">
        <svg
          className="h-full w-full"
          viewBox="0 0 2880 900"
          preserveAspectRatio="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="airRibbonMid1" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.28" />
              <stop offset="25%" stopColor="#ffffff" stopOpacity="0.6" />
              <stop offset="50%" stopColor="#087F83" stopOpacity="0.2" />
              <stop offset="75%" stopColor="#22d3ee" stopOpacity="0.36" />
              <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.28" />
            </linearGradient>
            <linearGradient id="airRibbonMid2" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#2dd4bf" stopOpacity="0.28" />
              <stop offset="35%" stopColor="#ffffff" stopOpacity="0.54" />
              <stop offset="65%" stopColor="#0ea5e9" stopOpacity="0.24" />
              <stop offset="100%" stopColor="#2dd4bf" stopOpacity="0.28" />
            </linearGradient>
            <linearGradient id="airRibbonBottom" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#5eead4" stopOpacity="0.38" />
              <stop offset="50%" stopColor="#67e8f9" stopOpacity="0.34" />
              <stop offset="100%" stopColor="#a5f3fc" stopOpacity="0.46" />
            </linearGradient>
          </defs>

          {/* Upper-mid diagonal-feeling air current */}
          <path
            d="M0,120 C280,220 440,35 720,115 C1000,195 1160,25 1440,120 C1720,220 1880,35 2160,115 C2440,195 2600,25 2880,120 L2880,192 C2600,97 2440,267 2160,187 C1880,107 1720,292 1440,192 C1160,97 1000,267 720,187 C440,107 280,292 0,192 Z"
            fill="url(#airRibbonMid1)"
          />

          {/* Center-crossing cool breeze sheet */}
          <path
            d="M0,415 C260,315 480,505 720,405 C960,305 1180,495 1440,415 C1700,315 1920,505 2160,405 C2400,305 2620,495 2880,415 L2880,485 C2620,565 2400,375 2160,475 C1920,575 1700,385 1440,485 C1180,565 960,375 720,475 C480,575 260,385 0,485 Z"
            fill="url(#airRibbonMid2)"
          />

          {/* Grounded bottom edge wave for framing around cards */}
          <path
            d="M0,760 C240,680 480,835 720,750 C960,665 1200,825 1440,760 C1680,680 1920,835 2160,750 C2400,665 2640,825 2880,760 L2880,900 L0,900 Z"
            fill="url(#airRibbonBottom)"
          />
        </svg>
      </div>

      {/* LAYER 3: Diagonal crisp airflow streamlines + travelling glowing air pulses */}
      <div className="absolute inset-0 -rotate-[4deg] scale-[1.12]">
        <svg
          className="h-full w-full"
          viewBox="0 0 1440 900"
          preserveAspectRatio="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="streamBase" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#0891b2" stopOpacity="0.12" />
              <stop offset="30%" stopColor="#06b6d4" stopOpacity="0.42" />
              <stop offset="55%" stopColor="#14b8a6" stopOpacity="0.38" />
              <stop offset="80%" stopColor="#ffffff" stopOpacity="0.72" />
              <stop offset="100%" stopColor="#0891b2" stopOpacity="0.12" />
            </linearGradient>

            <linearGradient id="streamGlow" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.55" />
              <stop offset="45%" stopColor="#ffffff" stopOpacity="1" />
              <stop offset="100%" stopColor="#0d9488" stopOpacity="0.6" />
            </linearGradient>

            <filter id="airflowLineGlow" x="-10%" y="-80%" width="120%" height="260%">
              <feGaussianBlur stdDeviation="3.2" result="glow" />
              <feMerge>
                <feMergeNode in="glow" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Subtle base curved airflow guide lines */}
          <g fill="none" stroke="url(#streamBase)" strokeLinecap="round">
            <path d="M-80,105 C220,25 460,185 760,105 C1060,25 1280,155 1540,85" strokeWidth="2.2" />
            <path d="M-80,215 C260,305 520,120 820,210 C1120,300 1300,150 1540,195" strokeWidth="1.6" />
            <path d="M-80,365 C220,275 490,440 790,350 C1090,260 1290,405 1540,335" strokeWidth="2" />
            <path d="M-80,505 C240,595 500,420 800,510 C1100,600 1290,445 1540,485" strokeWidth="1.6" />
            <path d="M-80,660 C230,565 490,745 790,645 C1090,545 1290,695 1540,625" strokeWidth="2.4" />
            <path d="M-80,795 C250,720 510,855 810,775 C1110,695 1300,820 1540,760" strokeWidth="1.8" />
          </g>

          {/* Travelling glowing cyan/white air streaks flowing right-to-left */}
          <g fill="none" stroke="url(#streamGlow)" strokeLinecap="round" filter="url(#airflowLineGlow)">
            <path
              className="airflow-glow-line airflow-glow-1"
              d="M-80,105 C220,25 460,185 760,105 C1060,25 1280,155 1540,85"
              strokeWidth="2.6"
              strokeDasharray="190 460"
            />
            <path
              className="airflow-glow-line airflow-glow-2"
              d="M-80,215 C260,305 520,120 820,210 C1120,300 1300,150 1540,195"
              strokeWidth="2"
              strokeDasharray="150 520"
            />
            <path
              className="airflow-glow-line airflow-glow-3"
              d="M-80,365 C220,275 490,440 790,350 C1090,260 1290,405 1540,335"
              strokeWidth="2.4"
              strokeDasharray="220 490"
            />
            <path
              className="airflow-glow-line airflow-glow-4"
              d="M-80,505 C240,595 500,420 800,510 C1100,600 1290,445 1540,485"
              strokeWidth="2"
              strokeDasharray="165 540"
            />
            <path
              className="airflow-glow-line airflow-glow-5"
              d="M-80,660 C230,565 490,745 790,645 C1090,545 1290,695 1540,625"
              strokeWidth="2.8"
              strokeDasharray="240 480"
            />
            <path
              className="airflow-glow-line airflow-glow-6"
              d="M-80,795 C250,720 510,855 810,775 C1110,695 1300,820 1540,760"
              strokeWidth="2.2"
              strokeDasharray="175 470"
            />
          </g>
        </svg>
      </div>
    </div>
  );
}
