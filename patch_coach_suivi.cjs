const fs = require('fs');
let code = fs.readFileSync('src/pages/coach/ClientProfile.tsx', 'utf8');

if (!code.includes('dailyTrackings')) {
  code = code.replace(
    "const { history, messages, settings, updateUser, updateSettings, foods, prepMyMeals, mealPlans, updateMealPlan } = useAppContext();",
    "const { history, messages, settings, updateUser, updateSettings, foods, prepMyMeals, mealPlans, updateMealPlan, dailyTrackings } = useAppContext();"
  );
}

const suiviContent = `
          {activeTab === 'suivi' && (
            <div className="space-y-6">
               <h3 className="text-xl font-bold text-zinc-50 border-b border-zinc-800 pb-2">Suivi Quotidien (Trackings)</h3>
               <div className="space-y-4">
                 {dailyTrackings && dailyTrackings.length > 0 ? (
                   dailyTrackings.slice().reverse().map(tracking => (
                     <div key={tracking.date} className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 shadow-sm">
                       <div className="flex justify-between items-center mb-4">
                         <h4 className="font-bold text-zinc-100 text-lg">{tracking.date}</h4>
                         {tracking.weight && <span className="px-3 py-1 bg-zinc-800 text-emerald-400 font-bold rounded-lg">{tracking.weight} kg</span>}
                       </div>
                       
                       {tracking.freeMeals && tracking.freeMeals.length > 0 && (
                         <div className="mb-4">
                           <h5 className="text-sm font-bold text-zinc-400 uppercase tracking-wider mb-2">Repas Libres</h5>
                           <div className="space-y-2">
                             {tracking.freeMeals.map((fm, i) => (
                               <div key={i} className="bg-zinc-950 p-3 rounded-lg border border-zinc-800">
                                 <strong className="text-purple-400">{fm.mealName}</strong>
                                 {fm.description && <p className="text-zinc-300 text-sm mt-1">{fm.description}</p>}
                               </div>
                             ))}
                           </div>
                         </div>
                       )}

                       {tracking.photos && (tracking.photos.face || tracking.photos.profil || tracking.photos.dos) && (
                         <div className="mb-4">
                           <h5 className="text-sm font-bold text-zinc-400 uppercase tracking-wider mb-2">Photos</h5>
                           <div className="grid grid-cols-3 gap-4">
                             {tracking.photos.face && (
                               <div className="bg-zinc-950 p-2 rounded-lg border border-zinc-800 text-center">
                                 <div className="text-xs text-zinc-500 mb-1">Face</div>
                                 <img src={tracking.photos.face} alt="Face" className="w-full h-auto rounded" onError={(e) => e.currentTarget.style.display = 'none'} />
                               </div>
                             )}
                             {tracking.photos.profil && (
                               <div className="bg-zinc-950 p-2 rounded-lg border border-zinc-800 text-center">
                                 <div className="text-xs text-zinc-500 mb-1">Profil</div>
                                 <img src={tracking.photos.profil} alt="Profil" className="w-full h-auto rounded" onError={(e) => e.currentTarget.style.display = 'none'} />
                               </div>
                             )}
                             {tracking.photos.dos && (
                               <div className="bg-zinc-950 p-2 rounded-lg border border-zinc-800 text-center">
                                 <div className="text-xs text-zinc-500 mb-1">Dos</div>
                                 <img src={tracking.photos.dos} alt="Dos" className="w-full h-auto rounded" onError={(e) => e.currentTarget.style.display = 'none'} />
                               </div>
                             )}
                           </div>
                         </div>
                       )}
                       
                       {tracking.notes && (
                         <div>
                            <h5 className="text-sm font-bold text-zinc-400 uppercase tracking-wider mb-2">Notes & Check-in</h5>
                            <div className="bg-zinc-950 p-3 rounded-lg border border-zinc-800 text-sm text-zinc-300">
                              {tracking.notes}
                            </div>
                         </div>
                       )}
                     </div>
                   ))
                 ) : (
                   <div className="text-center py-10 text-zinc-500 italic">Aucun suivi trouvé pour ce client.</div>
                 )}
               </div>
            </div>
          )}
`;

code = code.replace(
  /\{activeTab === 'suivi' && \([\s\S]*?<\/[dD]iv>\s*\)\}/,
  suiviContent
);

fs.writeFileSync('src/pages/coach/ClientProfile.tsx', code);
