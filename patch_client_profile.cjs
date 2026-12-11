const fs = require('fs');
let code = fs.readFileSync('src/pages/coach/ClientProfile.tsx', 'utf8');

// Add getWeeklyWeightHistory import
code = code.replace(
  "import { getTodayDateString } from '../../lib/utils';",
  "import { getTodayDateString } from '../../lib/utils';\nimport { getWeeklyWeightHistory } from '../../lib/calculations';"
);

// Replace TrackingList with WeeklyHistoryList
const trackingListRegex = /const TrackingList = \(\{ clientId \}: \{ clientId: string \}\) => \{[\s\S]*?\n\};/;

const newWeeklyHistoryList = `const WeeklyHistoryList = ({ clientId }: { clientId: string }) => {
  const { tracking } = useAppContext();
  const clientTracking = tracking?.filter(t => t.clientId === clientId) || [];
  const weeklyHistory = React.useMemo(() => getWeeklyWeightHistory(clientTracking), [clientTracking]);
  
  if (weeklyHistory.length === 0) {
    return <div className="text-zinc-500 italic">Aucun historique enregistré.</div>;
  }
  
  return (
    <div className="space-y-4">
      {weeklyHistory.map((week, idx) => (
        <div key={idx} className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 shadow-sm">
           <div className="flex flex-col md:flex-row md:justify-between md:items-start mb-4 gap-4">
             <div>
               <span className="font-bold text-zinc-100 block text-lg">{week.label}</span>
               <div className="flex gap-4 mt-2">
                 <div className="bg-zinc-950 px-3 py-1.5 rounded-lg border border-zinc-800">
                    <span className="text-xs text-zinc-500 block uppercase tracking-wider">Poids Moyen</span>
                    <span className="text-emerald-400 font-bold">{week.avgWeight !== null ? \`\${week.avgWeight} kg\` : '--'}</span>
                    {week.weighInCount > 0 && <span className="text-xs text-zinc-500 ml-2">({week.weighInCount} pesées)</span>}
                 </div>
                 <div className="bg-zinc-950 px-3 py-1.5 rounded-lg border border-zinc-800">
                    <span className="text-xs text-zinc-500 block uppercase tracking-wider">Évolution</span>
                    <span className={\`font-bold \${week.evolution && week.evolution > 0 ? 'text-red-400' : 'text-emerald-400'}\`}>
                      {week.evolution !== null ? (week.evolution > 0 ? \`+\${week.evolution} kg\` : \`\${week.evolution} kg\`) : '--'}
                    </span>
                 </div>
                 <div className="bg-zinc-950 px-3 py-1.5 rounded-lg border border-zinc-800">
                    <span className="text-xs text-zinc-500 block uppercase tracking-wider">Tour de taille</span>
                    <span className="text-zinc-100 font-bold">{week.waist !== null ? \`\${week.waist} cm\` : '--'}</span>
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
  );
};`;

code = code.replace(trackingListRegex, newWeeklyHistoryList);

code = code.replace(
  /<TrackingList clientId=\{client\.id\} \/>/,
  '<WeeklyHistoryList clientId={client.id} />'
);

code = code.replace(
  /Historique Quotidien \(Pesées, Photos, Écarts\)/,
  'Historique (Poids, Mensurations & Photos)'
);

fs.writeFileSync('src/pages/coach/ClientProfile.tsx', code);
