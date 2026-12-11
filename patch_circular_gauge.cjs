const fs = require('fs');

let code = fs.readFileSync('src/pages/client/ClientDashboard.tsx', 'utf8');

const startRegex = /const DailyBalanceGauge = \(\) => \{/;
const startMatch = code.match(startRegex);

if (!startMatch) {
    console.error("Could not find DailyBalanceGauge");
    process.exit(1);
}

const startIndex = startMatch.index;
const nextComponentRegex = /export const ClientDashboard: React\.FC = \(\) => \{/;
const endMatch = code.match(nextComponentRegex);

if (!endMatch) {
    console.error("Could not find ClientDashboard");
    process.exit(1);
}

const endIndex = endMatch.index;

const newComponent = `const DailyBalanceGauge = () => {
  const { settings, tracking, activities, extras, currentUser } = useAppContext();
  const today = getTodayDateString();
  
  // Calculate consumed calories (from tracking, or simple estimation based on plan if not tracked)
  const todayExtras = (extras || []).filter(e => e.clientId === currentUser.id && e.date === today);
  const totalExtraKcal = todayExtras.reduce((sum, e) => sum + (e.kcal || 0), 0);
  
  const baseKcal = settings.baseKcal || 2000;
  const targetKcal = baseKcal + totalExtraKcal;
  
  // Calculate burned calories from activities
  const todayActivities = (activities || []).filter(a => a.clientId === currentUser.id && a.date === today && a.status !== 'Supprimée') || [];
  const totalActivityBurned = todayActivities.reduce((sum, a) => sum + (a.kcal || 0), 0);
  const reintegratedBurned = todayActivities.reduce((sum, a) => {
    if (a.status === 'Plan rééquilibré') return sum + Math.round((a.kcal || 0) * (a.appliedFactor || 0.5));
    return sum;
  }, 0);

  // Net Calories
  const netKcal = targetKcal - reintegratedBurned;
  
  // Gauge Config
  const maxScaleKcal = Math.max(baseKcal * 1.5, netKcal * 1.1); 
  const current = netKcal;
  const target = baseKcal;

  const clampedCurrent = Math.min(Math.max(current, 0), maxScaleKcal);
  const percent = clampedCurrent / maxScaleKcal;
  const angle = 180 - (percent * 180);
  const rad = (angle * Math.PI) / 180;
  
  const cx = 150;
  const cy = 130;
  const r = 110;
  
  const markerX = cx + r * Math.cos(rad);
  const markerY = cy - r * Math.sin(rad);

  const targetPercent = target / maxScaleKcal;
  const targetAngle = 180 - (targetPercent * 180);
  const targetRad = (targetAngle * Math.PI) / 180;
  const targetX = cx + (r - 22) * Math.cos(targetRad);
  const targetY = cy - (r - 22) * Math.sin(targetRad);

  return (
    <div className="bg-zinc-950 rounded-3xl p-6 border border-zinc-800/80 relative shadow-xl shadow-black/20">
      
      <div className="text-center mb-2 relative z-10">
        <h4 className="text-sm font-bold text-zinc-100 uppercase tracking-wider">Équilibre de ma journée</h4>
      </div>

      <div className="relative w-full max-w-[280px] mx-auto aspect-[2/1] mt-8 mb-6">
        <svg viewBox="0 0 300 145" className="w-full h-full overflow-visible drop-shadow-md">
          <defs>
            <linearGradient id="gaugeGradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#10b981" /> {/* Emerald */}
              <stop offset="50%" stopColor="#f59e0b" /> {/* Amber */}
              <stop offset="100%" stopColor="#ef4444" /> {/* Red */}
            </linearGradient>
            <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor="#000" floodOpacity="0.5"/>
            </filter>
            <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>
          
          {/* Background Track */}
          <path 
            d={\`M \${cx - r} \${cy} A \${r} \${r} 0 0 1 \${cx + r} \${cy}\`} 
            fill="none" 
            stroke="#18181b" 
            strokeWidth="16" 
            strokeLinecap="round" 
          />
          
          {/* Colored Arc */}
          <path 
            d={\`M \${cx - r} \${cy} A \${r} \${r} 0 0 1 \${cx + r} \${cy}\`} 
            fill="none" 
            stroke="url(#gaugeGradient)" 
            strokeWidth="16" 
            strokeLinecap="round" 
            className="opacity-90"
            filter="url(#glow)"
          />
          
          {/* Inner Dashed Scale / Ticks */}
          {Array.from({ length: 25 }).map((_, i) => {
            const tickAngle = 180 - (i * 7.5);
            const tickRad = (tickAngle * Math.PI) / 180;
            const isMajor = i % 4 === 0;
            const innerR = r - (isMajor ? 24 : 20);
            const outerR = r - 12;
            return (
              <line 
                key={i}
                x1={cx + innerR * Math.cos(tickRad)}
                y1={cy - innerR * Math.sin(tickRad)}
                x2={cx + outerR * Math.cos(tickRad)}
                y2={cy - outerR * Math.sin(tickRad)}
                stroke={isMajor ? "#71717a" : "#3f3f46"}
                strokeWidth={isMajor ? 2 : 1}
                strokeLinecap="round"
              />
            );
          })}

          {/* Target Marker Pointer */}
          <g transform={\`translate(\${targetX}, \${targetY}) rotate(\${90 - targetAngle})\`}>
            <polygon points="-6,-6 6,-6 0,4" fill="#a1a1aa" />
          </g>
          {/* Target Marker Text (unrotated so it remains horizontal) */}
          <text 
            x={targetX + (targetPercent > 0.5 ? -15 : 15)} 
            y={targetY - 12} 
            textAnchor={targetPercent > 0.5 ? "end" : "start"} 
            fill="#a1a1aa" 
            fontSize="10" 
            fontWeight="bold"
          >
            Objectif
          </text>

          {/* Current Value Marker (The dot on the track) */}
          <g transform={\`translate(\${markerX}, \${markerY})\`} className="transition-all duration-1000 ease-out" filter="url(#shadow)">
            <circle r="14" fill="#18181b" stroke="#fff" strokeWidth="3" />
            <circle r="4" fill="#fff" />
          </g>
        </svg>
        
        {/* Center Content (Numbers) */}
        <div className="absolute bottom-0 left-0 right-0 flex flex-col items-center justify-end pb-0">
          <span className="text-4xl font-black text-white tracking-tight drop-shadow-md">{current}</span>
          <span className="text-xs font-medium text-zinc-500 uppercase tracking-widest mt-1">/ {target} kcal nettes</span>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex justify-between items-center relative z-10 mt-6 gap-3">
        <button 
          onClick={() => window.dispatchEvent(new CustomEvent('navigate', { detail: 'mon_extra' }))}
          className="flex-1 flex items-center justify-center space-x-2 bg-zinc-900/80 hover:bg-emerald-500/10 border border-zinc-800 hover:border-emerald-500/50 text-zinc-400 hover:text-emerald-400 py-3 px-3 rounded-2xl transition-all group/btn"
        >
          <div className="w-6 h-6 rounded-full bg-zinc-800 group-hover/btn:bg-emerald-500/20 flex items-center justify-center transition-colors">
            <Plus className="w-3.5 h-3.5" />
          </div>
          <span className="text-xs font-bold uppercase tracking-wider">Apport</span>
        </button>
        
        <button 
          onClick={() => window.dispatchEvent(new CustomEvent('navigate', { detail: 'mes_depenses' }))}
          className="flex-1 flex items-center justify-center space-x-2 bg-zinc-900/80 hover:bg-blue-500/10 border border-zinc-800 hover:border-blue-500/50 text-zinc-400 hover:text-blue-400 py-3 px-3 rounded-2xl transition-all group/btn"
        >
          <div className="w-6 h-6 rounded-full bg-zinc-800 group-hover/btn:bg-blue-500/20 flex items-center justify-center transition-colors">
            <Plus className="w-3.5 h-3.5" />
          </div>
          <span className="text-xs font-bold uppercase tracking-wider">Dépense</span>
        </button>
      </div>
    </div>
  );
};

`;

const newFullCode = code.substring(0, startIndex) + newComponent + code.substring(endIndex);
fs.writeFileSync('src/pages/client/ClientDashboard.tsx', newFullCode);
console.log("Replaced DailyBalanceGauge with semi-circular SVG gauge successfully.");
