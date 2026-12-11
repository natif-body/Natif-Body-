const fs = require('fs');

let code = fs.readFileSync('src/pages/client/ClientDashboard.tsx', 'utf8');

// Find the DailyBalanceGauge component
const startRegex = /const DailyBalanceGauge = \(\) => \{/;
const startMatch = code.match(startRegex);

if (!startMatch) {
    console.error("Could not find DailyBalanceGauge");
    process.exit(1);
}

const startIndex = startMatch.index;
// We need to find the end of this function. Since it's a top-level function before export const ClientDashboard
const nextComponentRegex = /export const ClientDashboard = \(\) => \{/;
const endMatch = code.match(nextComponentRegex);

if (!endMatch) {
    console.error("Could not find ClientDashboard");
    process.exit(1);
}

const endIndex = endMatch.index;

const newComponent = `const DailyBalanceGauge = () => {
  const { settings, tracking, activities, extras, currentUser } = useAppContext();
  const navigate = useNavigate();
  const today = getTodayDateString();
  
  // Calculate consumed calories (from tracking, or simple estimation based on plan if not tracked)
  // For demo, we'll calculate based on plan + extras
  const todayExtras = (extras || []).filter(e => e.clientId === currentUser.id && e.date === today);
  const totalExtraKcal = todayExtras.reduce((sum, e) => sum + (e.kcal || 0), 0);
  
  // Actually, we don't have eaten meals tracked fully in tracking yet, let's just show Plan + Extras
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
  
  // Cursor gauge calculation
  // Let's set the scale maximum to 130% of base target to show overshoots
  const maxScaleKcal = Math.max(baseKcal * 1.3, netKcal * 1.1); 
  const positionPct = Math.min(100, Math.max(0, (netKcal / maxScaleKcal) * 100));
  const targetPct = (baseKcal / maxScaleKcal) * 100;
  
  let cursorColor = "bg-emerald-400";
  let ringColor = "ring-emerald-400/20";
  let shadowColor = "shadow-emerald-400/50";
  let textColor = "text-emerald-400";

  if (netKcal > baseKcal * 1.05) {
    cursorColor = "bg-amber-400";
    ringColor = "ring-amber-400/20";
    shadowColor = "shadow-amber-400/50";
    textColor = "text-amber-400";
  }
  if (netKcal > baseKcal * 1.15) {
    cursorColor = "bg-red-500";
    ringColor = "ring-red-500/20";
    shadowColor = "shadow-red-500/50";
    textColor = "text-red-500";
  }

  return (
    <div className="bg-zinc-950 rounded-2xl p-5 border border-zinc-800/80 relative overflow-hidden group shadow-lg shadow-black/20">
      <div className="absolute top-0 right-0 w-40 h-40 bg-zinc-800/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3"></div>
      
      <div className="flex justify-between items-start mb-6 relative z-10">
        <div>
          <h4 className="text-sm font-bold text-zinc-200 uppercase tracking-wider flex items-center space-x-2">
            <span>Équilibre du jour</span>
          </h4>
          <p className="text-xs text-zinc-500 mt-1">Solde net (Apports - Dépenses)</p>
        </div>
        <div className="text-right">
          <p className={\`text-2xl font-black \${textColor} tracking-tight\`}>{netKcal} <span className="text-xs font-medium text-zinc-500 uppercase">kcal</span></p>
        </div>
      </div>

      <div className="relative z-10 mt-10 mb-8 px-2">
        {/* Track Line */}
        <div className="w-full h-1.5 bg-zinc-800/80 rounded-full relative">
          
          {/* Target / Base Kcal Marker */}
          <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 flex flex-col items-center" style={{ left: \`\${targetPct}%\` }}>
            <div className="w-0.5 h-4 bg-zinc-600 rounded-full"></div>
            <span className="absolute top-4 text-[10px] font-bold text-zinc-500 whitespace-nowrap">Cible {baseKcal}</span>
          </div>

          {/* Cursor Indicator */}
          <div 
            className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 flex flex-col items-center transition-all duration-1000 ease-out z-20" 
            style={{ left: \`\${positionPct}%\` }}
          >
            {/* Tooltip above cursor */}
            <div className="absolute -top-8 whitespace-nowrap text-xs font-bold text-zinc-100 bg-zinc-800/90 px-2.5 py-1 rounded-md border border-zinc-700/50 shadow-lg backdrop-blur-sm">
               {netKcal}
               {/* Small triangle arrow pointing down */}
               <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-zinc-800/90 border-r border-b border-zinc-700/50 rotate-45"></div>
            </div>
            
            {/* The cursor dot */}
            <div className={\`w-5 h-5 rounded-full \${cursorColor} border-2 border-zinc-950 ring-4 \${ringColor} \${shadowColor} shadow-[0_0_15px_rgba(0,0,0,0.5)]\`}></div>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex justify-between items-center relative z-10 mt-2 gap-3">
        <button 
          onClick={() => navigate('/mon_extra')}
          className="flex-1 flex items-center justify-center space-x-2 bg-zinc-900/80 hover:bg-emerald-500/10 border border-zinc-800 hover:border-emerald-500/50 text-zinc-400 hover:text-emerald-400 py-2.5 px-3 rounded-xl transition-all text-xs font-bold group/btn"
        >
          <div className="w-5 h-5 rounded-full bg-zinc-800 group-hover/btn:bg-emerald-500/20 flex items-center justify-center transition-colors">
            <Plus className="w-3 h-3" />
          </div>
          <span>Apport</span>
        </button>
        
        <button 
          onClick={() => navigate('/mes_depenses')}
          className="flex-1 flex items-center justify-center space-x-2 bg-zinc-900/80 hover:bg-blue-500/10 border border-zinc-800 hover:border-blue-500/50 text-zinc-400 hover:text-blue-400 py-2.5 px-3 rounded-xl transition-all text-xs font-bold group/btn"
        >
          <div className="w-5 h-5 rounded-full bg-zinc-800 group-hover/btn:bg-blue-500/20 flex items-center justify-center transition-colors">
            <Plus className="w-3 h-3" />
          </div>
          <span>Dépense</span>
        </button>
      </div>
    </div>
  );
};

`;

const newFullCode = code.substring(0, startIndex) + newComponent + code.substring(endIndex);
fs.writeFileSync('src/pages/client/ClientDashboard.tsx', newFullCode);
console.log("Replaced DailyBalanceGauge successfully.");
