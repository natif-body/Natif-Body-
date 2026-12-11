const fs = require('fs');
let code = fs.readFileSync('src/pages/client/ClientDashboard.tsx', 'utf8');

// Insert DailyBalanceGauge component before ClientDashboard
const gaugeComponent = `
const DailyBalanceGauge = () => {
  const { settings, tracking, activities, extras, currentUser } = useAppContext();
  const today = getTodayDateString();
  
  // Calculate consumed calories (from tracking, or simple estimation based on plan if not tracked)
  // For demo, we'll calculate based on plan + extras
  const todayExtras = extras.filter(e => e.clientId === currentUser.id && e.date === today);
  const totalExtraKcal = todayExtras.reduce((sum, e) => sum + (e.kcal || 0), 0);
  
  // Actually, we don't have eaten meals tracked fully in tracking yet, let's just show Plan + Extras
  const baseKcal = settings.baseKcal || 2000;
  const targetKcal = baseKcal + totalExtraKcal;
  
  // Calculate burned calories from activities
  const todayActivities = activities?.filter(a => a.clientId === currentUser.id && a.date === today && a.status !== 'Supprimée') || [];
  const totalActivityBurned = todayActivities.reduce((sum, a) => sum + (a.kcal || 0), 0);
  const reintegratedBurned = todayActivities.reduce((sum, a) => {
    if (a.status === 'Plan rééquilibré') return sum + Math.round((a.kcal || 0) * (a.appliedFactor || 0.5));
    return sum;
  }, 0);

  // Net Calories
  const netKcal = targetKcal - reintegratedBurned;

  const percentage = Math.min(100, Math.max(0, (netKcal / baseKcal) * 100));
  
  let colorClass = "bg-emerald-500";
  if (percentage > 105) colorClass = "bg-amber-500";
  if (percentage > 115) colorClass = "bg-red-500";

  return (
    <div className="bg-zinc-950 rounded-xl p-5 border border-zinc-800 relative overflow-hidden group">
      <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full blur-2xl -translate-y-1/2 translate-x-1/3 group-hover:bg-blue-500/10 transition-all"></div>
      
      <div className="flex justify-between items-end mb-4 relative z-10">
        <div>
          <h4 className="text-sm font-bold text-zinc-300 uppercase tracking-wider">Équilibre de ma journée</h4>
          <p className="text-xs text-zinc-500 mt-1">Apports vs Dépenses</p>
        </div>
        <div className="text-right">
          <p className="text-2xl font-black text-white">{netKcal} <span className="text-sm font-medium text-zinc-500">kcal nettes</span></p>
        </div>
      </div>

      <div className="relative z-10 space-y-2">
        <div className="w-full h-3 bg-zinc-800 rounded-full overflow-hidden flex">
          <div className={\`h-full transition-all duration-1000 ease-out \${colorClass}\`} style={{ width: \`\${percentage}%\` }}></div>
        </div>
        <div className="flex justify-between text-xs font-medium">
          <span className="text-zinc-500">Cible init. : {baseKcal} kcal</span>
          <span className="text-blue-400">-{totalActivityBurned} kcal (Sport)</span>
        </div>
      </div>
    </div>
  );
};
`;

code = code.replace('export const ClientDashboard: React.FC = () => {', gaugeComponent + '\nexport const ClientDashboard: React.FC = () => {');

// Insert it into the layout, before Mes Repas
code = code.replace(
  '<h4 className="text-sm font-bold text-zinc-400 uppercase tracking-wider mb-3">Mes Repas (Aperçu)</h4>',
  '<DailyBalanceGauge />\n            <div className="mt-6 mb-3"><h4 className="text-sm font-bold text-zinc-400 uppercase tracking-wider">Mes Repas (Aperçu)</h4></div>'
);

fs.writeFileSync('src/pages/client/ClientDashboard.tsx', code);
