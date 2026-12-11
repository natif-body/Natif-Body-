const fs = require('fs');

const content = `import React, { useMemo } from 'react';
import { useAppContext } from '../store/AppContext';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { formatNumber } from '../lib/utils';
import { Target, TrendingDown, TrendingUp, Flame, Activity, Zap, CheckCircle2 } from 'lucide-react';

export const Dashboard: React.FC = () => {
  const { settings, tracking } = useAppContext();

  // Sort tracking by date
  const sortedTracking = [...tracking].sort((a, b) => a.date.localeCompare(b.date));

  // Get last 7 days weight
  const last7Days = sortedTracking.filter(t => t.weight).slice(-7);
  const avgWeight = last7Days.length > 0 
    ? last7Days.reduce((acc, curr) => acc + curr.weight!, 0) / last7Days.length 
    : settings.weightKg;

  const currentWeight = sortedTracking.length > 0 && sortedTracking[sortedTracking.length - 1].weight
    ? sortedTracking[sortedTracking.length - 1].weight
    : settings.weightKg;

  // Weight trend calculation
  let trend = 'stable';
  if (last7Days.length >= 2) {
    const oldest = last7Days[0].weight!;
    const newest = last7Days[last7Days.length - 1].weight!;
    if (newest < oldest - 0.2) trend = 'baisse';
    else if (newest > oldest + 0.2) trend = 'hausse';
  }

  const latestWaist = sortedTracking.length > 0 ? sortedTracking[sortedTracking.length - 1].waist : undefined;

  // Analysis Recommendation
  let recommendation = "Besoin de plus de données (idéalement 7 jours de suivi).";
  let recColor = "text-zinc-400";
  let recBg = "bg-zinc-950/50 border-zinc-800/50";
  
  if (last7Days.length >= 7) {
    const weekStartWeight = last7Days[0].weight!;
    const weekEndWeight = last7Days[6].weight!;
    const weightDiff = weekEndWeight - weekStartWeight;
    
    if (weightDiff < -0.6) {
      recommendation = "Perte rapide (>0.6kg). Pensez à augmenter légèrement vos calories pour maintenir votre énergie.";
      recColor = "text-amber-500";
      recBg = "bg-amber-950/20 border-amber-900/50";
    } else if (weightDiff <= -0.2 && weightDiff >= -0.6) {
      recommendation = "Rythme optimal (-0.2 à -0.6kg). Continuez ainsi, c'est parfait !";
      recColor = "text-emerald-400";
      recBg = "bg-emerald-950/20 border-emerald-900/50";
    } else {
      recommendation = "Perte ralentie ou stagnation. Maintenez le cap sans stress, les paliers sont normaux.";
      recColor = "text-blue-400";
      recBg = "bg-blue-950/20 border-blue-900/50";
    }
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-12">
      <div>
        <h2 className="text-3xl font-black text-zinc-50 tracking-tight">Vue d'ensemble</h2>
        <p className="text-zinc-400 mt-2 font-medium">Votre tableau de bord métabolique et progrès hebdomadaire.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Metric Cards - Bento Style */}
        <div className="bg-zinc-950/80 p-6 rounded-3xl border border-zinc-800/80 border-b-2 border-b-emerald-500 relative overflow-hidden group hover:border-emerald-500/30 transition-all shadow-sm">
          <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 rounded-bl-full -mr-12 -mt-12 transition-transform group-hover:scale-110"></div>
          <p className="text-[11px] uppercase tracking-widest text-zinc-500 font-bold mb-3 flex items-center">
            <Target className="w-3 h-3 mr-1.5 text-emerald-500" /> Poids Actuel
          </p>
          <div className="flex items-end justify-between relative z-10">
            <span className="text-4xl font-black tracking-tight text-zinc-50">{formatNumber(currentWeight!, 1)}</span>
            <span className="text-xs font-bold text-zinc-500 mb-1">kg</span>
          </div>
        </div>

        <div className="bg-zinc-950/80 p-6 rounded-3xl border border-zinc-800/80 border-b-2 border-b-blue-500 relative overflow-hidden group hover:border-blue-500/30 transition-all shadow-sm">
          <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/5 rounded-bl-full -mr-12 -mt-12 transition-transform group-hover:scale-110"></div>
          <p className="text-[11px] uppercase tracking-widest text-zinc-500 font-bold mb-3 flex items-center">
            {trend === 'baisse' ? <TrendingDown className="w-3 h-3 mr-1.5 text-blue-500" /> : <TrendingUp className="w-3 h-3 mr-1.5 text-blue-500" />} 
            Moyenne 7J
          </p>
          <div className="flex items-end justify-between relative z-10">
            <span className="text-4xl font-black tracking-tight text-zinc-50">{formatNumber(avgWeight, 2)}</span>
            <span className="text-xs font-bold text-zinc-500 mb-1">kg</span>
          </div>
        </div>

        <div className="bg-zinc-950/80 p-6 rounded-3xl border border-zinc-800/80 border-b-2 border-b-amber-500 relative overflow-hidden group hover:border-amber-500/30 transition-all shadow-sm">
          <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/5 rounded-bl-full -mr-12 -mt-12 transition-transform group-hover:scale-110"></div>
          <p className="text-[11px] uppercase tracking-widest text-zinc-500 font-bold mb-3 flex items-center">
            <Flame className="w-3 h-3 mr-1.5 text-amber-500" /> Palier Actuel
          </p>
          <div className="flex items-end justify-between relative z-10">
            <span className="text-4xl font-black tracking-tight text-amber-500">{settings.baseKcal}</span>
            <span className="text-xs font-bold text-zinc-500 mb-1">kcal</span>
          </div>
        </div>

        <div className="bg-zinc-950/80 p-6 rounded-3xl border border-zinc-800/80 border-b-2 border-b-purple-500 relative overflow-hidden group hover:border-purple-500/30 transition-all shadow-sm">
          <div className="absolute top-0 right-0 w-24 h-24 bg-purple-500/5 rounded-bl-full -mr-12 -mt-12 transition-transform group-hover:scale-110"></div>
          <p className="text-[11px] uppercase tracking-widest text-zinc-500 font-bold mb-3 flex items-center">
            <Activity className="w-3 h-3 mr-1.5 text-purple-500" /> Masse Grasse
          </p>
          <div className="flex items-end justify-between relative z-10">
            <span className="text-4xl font-black tracking-tight text-zinc-50">{settings.bodyFatPercent ? settings.bodyFatPercent : "--"}</span>
            <span className="text-xs font-bold text-zinc-500 mb-1">%</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Évolution Graph */}
        <div className="col-span-1 lg:col-span-2 bg-zinc-900/40 p-6 lg:p-8 rounded-3xl border border-zinc-800/60 shadow-sm relative overflow-hidden">
          <div className="flex justify-between items-center mb-8">
            <h3 className="text-xl font-bold text-zinc-100 flex items-center gap-3">
              <div className="w-2 h-6 bg-blue-500 rounded-full"></div>
              Évolution du Poids
            </h3>
          </div>
          
          <div className="h-72 w-full relative z-10">
            {sortedTracking.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={sortedTracking}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#27272a" />
                  <XAxis dataKey="date" tick={{fontSize: 12, fill: '#71717a'}} axisLine={false} tickLine={false} dy={10} />
                  <YAxis domain={['auto', 'auto']} tick={{fontSize: 12, fill: '#71717a'}} axisLine={false} tickLine={false} dx={-10} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '16px', border: '1px solid #27272a', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.5)', backgroundColor: '#09090b', color: '#fafafa' }}
                    itemStyle={{ color: '#3b82f6', fontWeight: 'bold' }}
                  />
                  <Line type="monotone" dataKey="weight" stroke="#3b82f6" strokeWidth={4} dot={{r: 4, fill: '#09090b', strokeWidth: 2}} activeDot={{r: 7, fill: '#3b82f6', stroke: '#09090b', strokeWidth: 2}} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-zinc-500 bg-zinc-950/50 rounded-2xl border border-zinc-800/50 border-dashed">
                <Activity className="w-8 h-8 mb-3 opacity-20" />
                <span className="font-medium">Pas encore de données graphiques.</span>
              </div>
            )}
          </div>
        </div>

        {/* Macros & Insights Bento */}
        <div className="col-span-1 space-y-6">
          <div className="bg-zinc-900/40 p-6 lg:p-8 rounded-3xl border border-zinc-800/60 shadow-sm relative overflow-hidden group hover:border-zinc-700/50 transition-colors">
            <h3 className="text-xl font-bold text-zinc-100 flex items-center gap-3 mb-6">
              <div className="w-2 h-6 bg-emerald-500 rounded-full"></div>
              Macros Cibles
            </h3>
            
            <div className="space-y-5">
              <div>
                <div className="flex justify-between text-sm mb-1.5">
                  <span className="font-bold text-zinc-300">Protéines</span>
                  <span className="font-black text-emerald-400">{settings.proteinTarget}g</span>
                </div>
                <div className="w-full bg-zinc-950 border border-zinc-800 rounded-full h-2.5 overflow-hidden">
                  <div className="bg-emerald-500 h-full rounded-full" style={{ width: '100%' }}></div>
                </div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 mt-1.5">Cible prioritaire fixe</p>
              </div>
              
              <div>
                <div className="flex justify-between text-sm mb-1.5">
                  <span className="font-bold text-zinc-300">Lipides</span>
                  <span className="font-black text-amber-500">~60-65g</span>
                </div>
                <div className="w-full bg-zinc-950 border border-zinc-800 rounded-full h-2.5 overflow-hidden">
                  <div className="bg-amber-500 h-full rounded-full opacity-80" style={{ width: '60%' }}></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-sm mb-1.5">
                  <span className="font-bold text-zinc-300">Glucides</span>
                  <span className="font-black text-blue-400">Le reste</span>
                </div>
                <div className="w-full bg-zinc-950 border border-zinc-800 rounded-full h-2.5 overflow-hidden">
                  <div className="bg-blue-500 h-full rounded-full opacity-80" style={{ width: '80%' }}></div>
                </div>
              </div>
            </div>
            
            {latestWaist && (
              <div className="pt-6 mt-6 border-t border-zinc-800/80 flex items-center justify-between">
                <span className="text-[11px] uppercase tracking-widest text-zinc-500 font-bold">Tour de taille récent</span>
                <span className="text-lg font-black text-zinc-100">{latestWaist} <span className="text-xs text-zinc-500 font-medium">cm</span></span>
              </div>
            )}
          </div>

          <div className={"p-6 rounded-3xl border transition-colors shadow-sm " + recBg}>
            <div className="flex items-center gap-2 mb-3">
              <Zap className={"w-5 h-5 " + recColor} />
              <h4 className={"text-sm font-bold " + recColor}>Analyse Hebdomadaire</h4>
            </div>
            <p className="text-sm text-zinc-300 font-medium leading-relaxed">
              {recommendation}
            </p>
          </div>
        </div>

      </div>
    </div>
  );
};
`

fs.writeFileSync('src/pages/Dashboard.tsx', content);
console.log('Rewrote Dashboard.tsx');
