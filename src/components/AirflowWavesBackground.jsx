export default function AirflowWavesBackground() {
  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
      aria-hidden="true"
    >
      {/* Very subtle ambient purple-lavender curves */}
      <svg
        className="lavender-curve-drift h-full w-[104%] opacity-70"
        viewBox="0 0 1440 900"
        preserveAspectRatio="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="lavCurveTop" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#DDD6FE" stopOpacity="0.45" />
            <stop offset="50%" stopColor="#EDE9FE" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#F5F3FF" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="lavCurveMid" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#C4B5FD" stopOpacity="0" />
            <stop offset="45%" stopColor="#DDD6FE" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#E9D5FF" stopOpacity="0.16" />
          </linearGradient>
          <linearGradient id="lavCurveBottom" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#DDD6FE" stopOpacity="0.34" />
            <stop offset="55%" stopColor="#EDE9FE" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>
        </defs>

        <path
          d="M0,0 L1440,0 L1440,220 C1180,150 920,295 620,210 C340,130 160,240 0,185 Z"
          fill="url(#lavCurveTop)"
        />
        <path
          d="M0,455 C280,385 560,540 860,440 C1130,350 1300,455 1440,420 L1440,560 C1240,600 1020,490 780,565 C480,655 240,505 0,575 Z"
          fill="url(#lavCurveMid)"
        />
        <path
          d="M0,745 C320,680 620,825 940,740 C1190,675 1330,740 1440,715 L1440,900 L0,900 Z"
          fill="url(#lavCurveBottom)"
        />
      </svg>
    </div>
  );
}
