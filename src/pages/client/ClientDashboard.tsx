import React from 'react';

import { useAppContext } from '../../store/AppContext';
import { autoBalancePlan } from '../../lib/calculations';
import { ClientQuickActions } from '../../components/ClientQuickActions';
import { getTodayDateString, getWeekDates } from '../../lib/utils';
import { getWeeklyWeightHistory } from '../../lib/calculations';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Target, MessageSquare, Plus, Activity, AlertCircle, Dumbbell } from 'lucide-react';


const getObjectiveDisplay = (client: any, settings: any) => {
  const intensity = settings?.dietIntensity;
  if (intensity) {
    if (intensity === 'tres_peu_restrictive') return 'Sèche (Très peu restrictive)';
    if (intensity === 'moderee') return 'Sèche (Modérée)';
    if (intensity === 'tres_restrictive') return 'Sèche (Très restrictive)';
    if (intensity === 'maintien_strict') return 'Maintien calorique';
    if (intensity === 'pm_legere') return 'Prise de masse (Légère)';
    if (intensity === 'pm_intense') return 'Prise de masse (Intense)';
  }
  if (client.objective) {
    const base = client.objective === 'sèche' ? 'Sèche' : (client.objective === 'prise_de_masse' ? 'Prise de masse' : 'Maintien');
    return `${base} ${client.objectiveDetails ? '(' + client.objectiveDetails + ')' : ''}`.trim();
  }
  return 'Non défini';
};


const DailyBalanceGauge = () => {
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
            d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`} 
            fill="none" 
            stroke="#18181b" 
            strokeWidth="16" 
            strokeLinecap="round" 
          />
          
          {/* Colored Arc */}
          <path 
            d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`} 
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
          <g transform={`translate(${targetX}, ${targetY}) rotate(${90 - targetAngle})`}>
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
          <g transform={`translate(${markerX}, ${markerY})`} className="transition-all duration-1000 ease-out" filter="url(#shadow)">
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

export const ClientDashboard: React.FC = () => {
  const { currentUser, settings: globalSettings, tracking } = useAppContext();
  const clientTracking = tracking.filter(t => t.clientId === currentUser.id);
  const startWeight = clientTracking.length > 0 ? [...clientTracking].sort((a,b) => a.date.localeCompare(b.date)).find(t => t.weight)?.weight : '--';
  
  const today = getTodayDateString();
  const weekDates = getWeekDates(today);
  const weekWeighIns = clientTracking.filter(t => weekDates.includes(t.date) && t.weight !== undefined);
  const weeklyAvg = weekWeighIns.length > 0 ? (weekWeighIns.reduce((sum, t) => sum + (t.weight || 0), 0) / weekWeighIns.length).toFixed(1) : '--';
  const settings = currentUser.settings || globalSettings;

  const weeklyHistory = React.useMemo(() => getWeeklyWeightHistory(clientTracking), [clientTracking]);
  const currentAvg = weeklyHistory.length > 0 ? weeklyHistory[0].avgWeight : null;
  const startWeightNum = weeklyHistory.length > 0 && weeklyHistory[weeklyHistory.length - 1].avgWeight ? weeklyHistory[weeklyHistory.length - 1].avgWeight : null;
  const targetWeight = settings.weightKg || null;
  const totalEvolution = (currentAvg !== null && startWeightNum !== null) ? (currentAvg - startWeightNum).toFixed(1) : null;
  const chartData = [...weeklyHistory].reverse().filter(w => w.avgWeight !== null).map(w => ({ name: w.startDate.substring(5), fullDate: w.label, weight: w.avgWeight, count: w.weighInCount, ev: w.evolution }));

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-zinc-50">Bonjour, {currentUser.name}</h2>
          <div className="text-sm text-emerald-500 font-medium uppercase tracking-wider mt-1">
              Objectif : {getObjectiveDisplay(currentUser, settings)}
            </div>
          <p className="text-zinc-400 mt-1">Aperçu de ta journée et de tes objectifs.</p>
        </div>
        <div>
          <ClientQuickActions />
        </div>
      </div>

      {settings.permissionMode === 'locked' && (
        <div className="bg-emerald-950/30 border border-emerald-900/50 p-4 rounded-xl flex items-start space-x-3">
          <AlertCircle className="w-5 h-5 text-emerald-500 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-emerald-400">
            <strong>Plan défini par votre coach.</strong> Les éléments marqués d'un cadenas sont gérés par votre coach. Vous pouvez cliquer dessus pour demander un ajustement.
          </p>
        </div>
      )}

      {currentUser.publicCoachNote && (
        <div className="bg-zinc-900 p-5 rounded-2xl shadow-sm border border-zinc-800 flex items-start space-x-4">
          <div className="p-3 bg-zinc-800 text-emerald-400 rounded-xl flex-shrink-0">
            <MessageSquare className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm text-zinc-400 font-medium mb-1">Mot du coach</p>
            <p className="text-zinc-100 font-medium italic">"{currentUser.publicCoachNote}"</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Colonne Principale: Aujourd'hui & Actions */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-zinc-900 p-6 rounded-2xl shadow-sm border border-zinc-800">
            <h3 className="text-lg font-bold text-zinc-50 mb-4">Aujourd'hui</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              <div className="p-4 bg-zinc-950 border border-zinc-800 rounded-xl text-center">
                <p className="text-xs text-zinc-400 font-medium mb-1">Calories</p>
                <p className="text-xl font-bold text-zinc-50">{settings.baseKcal || "-"}</p>
              </div>
              <div className="p-4 bg-zinc-950 border border-zinc-800 rounded-xl text-center">
                <p className="text-xs text-zinc-400 font-medium mb-1">Protéines</p>
                <p className="text-xl font-bold text-zinc-50">{settings.proteinTarget}g</p>
              </div>
              <div className="p-4 bg-zinc-950 border border-zinc-800 rounded-xl text-center">
                <p className="text-xs text-zinc-400 font-medium mb-1">Glucides</p>
                <p className="text-xl font-bold text-zinc-50">{settings.carbsTarget}g</p>
              </div>
              <div className="p-4 bg-zinc-950 border border-zinc-800 rounded-xl text-center">
                <p className="text-xs text-zinc-400 font-medium mb-1">Lipides</p>
                <p className="text-xl font-bold text-zinc-50">{settings.fatsTarget}g</p>
              </div>
            </div>

            <DailyBalanceGauge />
            <div className="mt-6 mb-3"><h4 className="text-sm font-bold text-zinc-400 uppercase tracking-wider">Mes Repas (Aperçu)</h4></div>
            <div className="space-y-3">
              {(() => {
                const { mealPlans, foods, prepMyMeals } = useAppContext();
                let currentPlan = mealPlans.find(m => m.clientId === currentUser.id);
                if (currentPlan && currentPlan.isCustom && currentPlan.customMeals) {
                  return currentPlan.customMeals.map((meal, idx) => {
                    const itemNames = meal.items.slice(0, 3).map(i => {
                      const f = foods.find(f => f.id === i.foodId);
                      return f ? f.name : '';
                    }).filter(Boolean);
                    if (meal.pmms.length > 0) itemNames.push('Prep My Meal');
                    const summary = itemNames.join(', ') + (meal.items.length > 3 ? '...' : '');
                    return (
                      <div key={idx} className="flex justify-between items-center p-3 bg-zinc-950 border border-zinc-800 rounded-lg">
                        <span className="text-zinc-300 font-medium">{meal.name}</span>
                        <span className="text-zinc-500 text-sm truncate max-w-[200px] text-right" title={summary}>{summary || 'Vide'}</span>
                      </div>
                    );
                  });
                }
                return <div className="text-zinc-500 text-sm italic">Aucun repas configuré. Cliquez sur 'Plan du jour' pour le générer automatiquement.</div>;
              })()}
            </div>
          </div>

          </div>

        {/* Colonne Latérale: Objectif */}
        <div className="bg-zinc-900 p-6 rounded-2xl shadow-sm border border-zinc-800 space-y-6">
          <h3 className="text-lg font-bold text-zinc-50">Mon Objectif</h3>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-zinc-400 text-sm">Poids de départ</span>
              <span className="text-zinc-50 font-bold">{startWeightNum || '--'} kg</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-zinc-400 text-sm">Poids actuel (Moy)</span>
              <span className="text-zinc-50 font-bold">{currentAvg || '--'} kg</span>
            </div>
            {settings.bodyFatUnknown ? (
              <div className="flex items-center justify-between">
                <span className="text-zinc-400 text-sm">Masse Grasse</span>
                <span className="text-zinc-50 font-bold text-xs">Non renseignée</span>
              </div>
            ) : settings.bodyFatPercent ? (
              <div className="flex items-center justify-between">
                <span className="text-zinc-400 text-sm">Masse Grasse</span>
                <span className="text-zinc-50 font-bold">{settings.bodyFatPercent}%</span>
              </div>
            ) : null}
            <div className="flex items-center justify-between pt-4 border-t border-zinc-800">
              <span className="text-zinc-400 text-sm">Évolution totale</span>
              <span className={`font-bold ${Number(totalEvolution) > 0 ? 'text-red-400' : 'text-emerald-400'}`}>
                {totalEvolution ? (Number(totalEvolution) > 0 ? `+${totalEvolution}` : totalEvolution) : '--'} kg
              </span>
            </div>
          </div>

          <div className="pt-4 border-t border-zinc-800 h-48">
            <h4 className="text-sm font-bold text-zinc-400 uppercase tracking-wider mb-4">Évolution du Poids</h4>
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 5, right: 5, bottom: 5, left: -25 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                  <XAxis dataKey="name" stroke="#52525b" fontSize={10} tickLine={false} axisLine={false} />
                  <YAxis stroke="#52525b" fontSize={10} tickLine={false} axisLine={false} domain={['dataMin - 1', 'dataMax + 1']} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a', borderRadius: '0.5rem', color: '#f4f4f5' }}
                    itemStyle={{ color: '#34d399' }}
                    labelStyle={{ color: '#a1a1aa', marginBottom: '4px' }}
                    formatter={(value: any, name: any, props: any) => [
                      <div key="tooltip">
                        <div className="font-bold">{value} kg</div>
                        <div className="text-xs text-zinc-400 mt-1">{props.payload.count} pesées</div>
                        {props.payload.ev !== null && (
                          <div className={`text-xs mt-1 ${props.payload.ev > 0 ? 'text-red-400' : 'text-emerald-400'}`}>
                            {props.payload.ev > 0 ? '+' : ''}{props.payload.ev} kg vs sem. préc.
                          </div>
                        )}
                      </div>,
                      ""
                    ]}
                    labelFormatter={(label, payload) => payload?.[0]?.payload?.fullDate || label}
                  />
                  <Line type="monotone" dataKey="weight" stroke="#34d399" strokeWidth={3} dot={{ r: 4, fill: '#18181b', stroke: '#34d399', strokeWidth: 2 }} activeDot={{ r: 6, fill: '#34d399' }} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-zinc-500 text-sm italic">Pas assez de données</div>
            )}
          </div>
        </div>
      </div>

      {/* SECTION HISTORIQUE CLIENT */}
      <div className="mt-8">
        <h3 className="text-xl font-bold text-zinc-50 mb-4 border-b border-zinc-800 pb-2">Mon Historique (Poids, Mensurations & Photos)</h3>
        
        {weeklyHistory.length === 0 ? (
           <p className="text-zinc-500 italic">Aucun historique pour le moment.</p>
        ) : (
           <div className="space-y-4">
             {weeklyHistory.map((week, idx) => (
                <div key={idx} className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 shadow-sm">
                   <div className="flex flex-col md:flex-row md:justify-between md:items-start mb-4 gap-4">
                     <div>
                       <span className="font-bold text-zinc-100 block text-lg">{week.label}</span>
                       <div className="flex gap-4 mt-2">
                         <div className="bg-zinc-950 px-3 py-1.5 rounded-lg border border-zinc-800">
                            <span className="text-xs text-zinc-500 block uppercase tracking-wider">Poids Moyen</span>
                            <span className="text-emerald-400 font-bold">{week.avgWeight !== null ? `${week.avgWeight} kg` : '--'}</span>
                            {week.weighInCount > 0 && <span className="text-xs text-zinc-500 ml-2">({week.weighInCount} pesées)</span>}
                         </div>
                         <div className="bg-zinc-950 px-3 py-1.5 rounded-lg border border-zinc-800">
                            <span className="text-xs text-zinc-500 block uppercase tracking-wider">Évolution</span>
                            <span className={`font-bold ${week.evolution && week.evolution > 0 ? 'text-red-400' : 'text-emerald-400'}`}>
                              {week.evolution !== null ? (week.evolution > 0 ? `+${week.evolution} kg` : `${week.evolution} kg`) : '--'}
                            </span>
                         </div>
                         <div className="bg-zinc-950 px-3 py-1.5 rounded-lg border border-zinc-800">
                            <span className="text-xs text-zinc-500 block uppercase tracking-wider">Tour de taille</span>
                            <span className="text-zinc-100 font-bold">{week.waist !== null ? `${week.waist} cm` : '--'}</span>
                         </div>
                       </div>
                     </div>
                   </div>
                   
                   {week.photos && (week.photos.face || week.photos.profil || week.photos.dos) && (
                     <div className="grid grid-cols-3 gap-4 mt-4 pt-4 border-t border-zinc-800/50">
                       {week.photos.face && (
                         <div className="text-center">
                           <div className="text-xs text-zinc-500 mb-2 uppercase tracking-wider font-medium">Face</div>
                           <img src={week.photos.face} className="w-full aspect-[3/4] object-cover rounded-xl border border-zinc-700 shadow-md" />
                         </div>
                       )}
                       {week.photos.profil && (
                         <div className="text-center">
                           <div className="text-xs text-zinc-500 mb-2 uppercase tracking-wider font-medium">Profil</div>
                           <img src={week.photos.profil} className="w-full aspect-[3/4] object-cover rounded-xl border border-zinc-700 shadow-md" />
                         </div>
                       )}
                       {week.photos.dos && (
                         <div className="text-center">
                           <div className="text-xs text-zinc-500 mb-2 uppercase tracking-wider font-medium">Dos</div>
                           <img src={week.photos.dos} className="w-full aspect-[3/4] object-cover rounded-xl border border-zinc-700 shadow-md" />
                         </div>
                       )}
                     </div>
                   )}
                </div>
             ))}
           </div>
        )}
      </div>
    </div>
  );
};
