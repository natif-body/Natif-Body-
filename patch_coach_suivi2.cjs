const fs = require('fs');
let code = fs.readFileSync('src/pages/coach/ClientProfile.tsx', 'utf8');

// replace the old suivi content
const oldSuiviRegex = /\{activeTab === 'suivi' && \([\s\S]*?<\/[dD]iv>\s*\)\}/;

const newSuivi = `
          {activeTab === 'suivi' && (
            <div className="space-y-8">
               
               {/* Check-ins Hebdomadaires */}
               <div>
                 <h3 className="text-xl font-bold text-zinc-50 border-b border-zinc-800 pb-2 mb-4">Check-ins Hebdomadaires</h3>
                 <div className="space-y-4">
                   {/* Need to get check-ins here, let's just assume we can get it from context. Wait, we didn't add checkIns to the destructuring. We will add it! */}
                   <CheckInsList clientId={client.id} />
                 </div>
               </div>

               {/* Historique des Pesées et Photos (Trackings) */}
               <div>
                 <h3 className="text-xl font-bold text-zinc-50 border-b border-zinc-800 pb-2 mb-4">Historique Quotidien (Pesées, Photos, Écarts)</h3>
                 <div className="space-y-4">
                   <TrackingList clientId={client.id} />
                 </div>
               </div>

            </div>
          )}
`;

code = code.replace(oldSuiviRegex, newSuivi);

// add the components at the end of the file
const components = `
const CheckInsList = ({ clientId }: { clientId: string }) => {
  const { checkIns } = useAppContext();
  const clientCheckIns = checkIns?.filter(c => c.clientId === clientId).sort((a,b) => b.date.localeCompare(a.date)) || [];
  
  if (clientCheckIns.length === 0) {
    return <div className="text-zinc-500 italic">Aucun check-in enregistré.</div>;
  }
  
  return (
    <>
      {clientCheckIns.map(checkIn => (
        <div key={checkIn.id} className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 shadow-sm">
          <div className="flex justify-between items-center mb-4">
            <h4 className="font-bold text-zinc-100 text-lg">{checkIn.date}</h4>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
            <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-800">
              <span className="text-xs text-zinc-400 block mb-1">Moyenne Semaine</span>
              <span className="text-lg font-bold text-emerald-400">{checkIn.weight} kg</span>
            </div>
            <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-800">
              <span className="text-xs text-zinc-400 block mb-1">Tour de taille</span>
              <span className="text-lg font-bold text-emerald-400">{checkIn.waist} cm</span>
            </div>
            <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-800">
              <span className="text-xs text-zinc-400 block mb-1">Adhérence</span>
              <span className="text-lg font-bold text-emerald-400">{checkIn.adherence}%</span>
            </div>
          </div>
          {checkIn.notes && (
            <div>
               <h5 className="text-sm font-bold text-zinc-400 uppercase tracking-wider mb-2">Notes & Ressentis</h5>
               <div className="bg-zinc-950 p-3 rounded-lg border border-zinc-800 text-sm text-zinc-300">
                 {checkIn.notes}
               </div>
            </div>
          )}
        </div>
      ))}
    </>
  );
};

const TrackingList = ({ clientId }: { clientId: string }) => {
  const { tracking } = useAppContext();
  const clientTracking = tracking?.filter(t => t.clientId === clientId).sort((a,b) => b.date.localeCompare(a.date)) || [];
  
  if (clientTracking.length === 0) {
    return <div className="text-zinc-500 italic">Aucun suivi quotidien enregistré.</div>;
  }
  
  return (
    <>
      {clientTracking.map(track => {
        // Only show if there's something to show (weight, free meals, photos)
        const hasWeight = track.weight !== undefined;
        const hasFreeMeals = track.freeMeals && track.freeMeals.length > 0;
        const hasPhotos = track.photos && (track.photos.face || track.photos.profil || track.photos.dos);
        
        if (!hasWeight && !hasFreeMeals && !hasPhotos) return null;
        
        return (
          <div key={track.date} className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 shadow-sm">
            <div className="flex justify-between items-center mb-4">
              <h4 className="font-bold text-zinc-100 text-lg">{track.date}</h4>
              {hasWeight && <span className="px-3 py-1 bg-zinc-800 text-emerald-400 font-bold rounded-lg">{track.weight} kg</span>}
            </div>
            
            {hasFreeMeals && (
              <div className="mb-4">
                <h5 className="text-sm font-bold text-zinc-400 uppercase tracking-wider mb-2">Repas Libres</h5>
                <div className="space-y-2">
                  {track.freeMeals?.map((fm, i) => (
                    <div key={i} className="bg-zinc-950 p-3 rounded-lg border border-zinc-800">
                      <strong className="text-purple-400">{fm.mealName}</strong>
                      {fm.description && <p className="text-zinc-300 text-sm mt-1">{fm.description}</p>}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {hasPhotos && (
              <div className="mb-4">
                <h5 className="text-sm font-bold text-zinc-400 uppercase tracking-wider mb-2">Photos</h5>
                <div className="grid grid-cols-3 gap-4">
                  {track.photos?.face && (
                    <div className="bg-zinc-950 p-2 rounded-lg border border-zinc-800 text-center">
                      <div className="text-xs text-zinc-500 mb-1">Face</div>
                      <img src={track.photos.face} alt="Face" className="w-full h-auto rounded" />
                    </div>
                  )}
                  {track.photos?.profil && (
                    <div className="bg-zinc-950 p-2 rounded-lg border border-zinc-800 text-center">
                      <div className="text-xs text-zinc-500 mb-1">Profil</div>
                      <img src={track.photos.profil} alt="Profil" className="w-full h-auto rounded" />
                    </div>
                  )}
                  {track.photos?.dos && (
                    <div className="bg-zinc-950 p-2 rounded-lg border border-zinc-800 text-center">
                      <div className="text-xs text-zinc-500 mb-1">Dos</div>
                      <img src={track.photos.dos} alt="Dos" className="w-full h-auto rounded" />
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        );
      })}
    </>
  );
};
`;

code = code.replace(
  "export const ClientProfile: React.FC<Props> = ({ client, onBack }) => {",
  components + "\nexport const ClientProfile: React.FC<Props> = ({ client, onBack }) => {"
);

fs.writeFileSync('src/pages/coach/ClientProfile.tsx', code);
