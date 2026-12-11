const fs = require('fs');
let code = fs.readFileSync('src/pages/client/ClientDashboard.tsx', 'utf8');

const historySection = `
      {/* SECTION HISTORIQUE CLIENT */}
      <div className="mt-8">
        <h3 className="text-xl font-bold text-zinc-50 mb-4 border-b border-zinc-800 pb-2">Mon Historique (Photos & Mensurations)</h3>
        
        {clientTracking.filter(t => t.photos && (t.photos.face || t.photos.profil || t.photos.dos)).length === 0 ? (
           <p className="text-zinc-500 italic">Aucune photo enregistrée pour le moment.</p>
        ) : (
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
             {clientTracking.filter(t => t.photos && (t.photos.face || t.photos.profil || t.photos.dos)).sort((a,b) => b.date.localeCompare(a.date)).map((track, idx) => (
                <div key={idx} className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 shadow-sm">
                   <div className="flex justify-between items-center mb-3">
                     <span className="font-bold text-zinc-100">{track.date}</span>
                     {track.weight && <span className="text-emerald-400 font-bold">{track.weight} kg</span>}
                   </div>
                   <div className="grid grid-cols-3 gap-2">
                     {track.photos?.face && (
                       <div className="text-center">
                         <div className="text-[10px] text-zinc-500 mb-1 uppercase tracking-wider">Face</div>
                         <img src={track.photos.face} className="w-full aspect-[3/4] object-cover rounded-md border border-zinc-800" />
                       </div>
                     )}
                     {track.photos?.profil && (
                       <div className="text-center">
                         <div className="text-[10px] text-zinc-500 mb-1 uppercase tracking-wider">Profil</div>
                         <img src={track.photos.profil} className="w-full aspect-[3/4] object-cover rounded-md border border-zinc-800" />
                       </div>
                     )}
                     {track.photos?.dos && (
                       <div className="text-center">
                         <div className="text-[10px] text-zinc-500 mb-1 uppercase tracking-wider">Dos</div>
                         <img src={track.photos.dos} className="w-full aspect-[3/4] object-cover rounded-md border border-zinc-800" />
                       </div>
                     )}
                   </div>
                </div>
             ))}
           </div>
        )}
      </div>
`;

code = code.replace(
  "    </div>\n  );\n};",
  historySection + "    </div>\n  );\n};"
);

fs.writeFileSync('src/pages/client/ClientDashboard.tsx', code);
