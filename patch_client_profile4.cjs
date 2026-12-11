const fs = require('fs');
let code = fs.readFileSync('src/pages/coach/ClientProfile.tsx', 'utf8');

const oldCheckInStats = `<div className="bg-zinc-950 p-3 rounded-xl border border-zinc-800">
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
            </div>`;

const newCheckInStats = `<div className="bg-zinc-950 p-3 rounded-xl border border-zinc-800">
              <span className="text-xs text-zinc-400 block mb-1">Moyenne Semaine</span>
              <span className="text-lg font-bold text-emerald-400">{checkIn.weight} kg</span>
            </div>
            {checkIn.waist !== undefined && (
              <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-800">
                <span className="text-xs text-zinc-400 block mb-1">Tour de taille</span>
                <span className="text-lg font-bold text-emerald-400">{checkIn.waist} cm</span>
              </div>
            )}
            {checkIn.bodyFat !== undefined && (
              <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-800">
                <span className="text-xs text-zinc-400 block mb-1">Masse grasse</span>
                <span className="text-lg font-bold text-emerald-400">{checkIn.bodyFat}%</span>
              </div>
            )}
            <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-800">
              <span className="text-xs text-zinc-400 block mb-1">Adhérence</span>
              <span className="text-lg font-bold text-emerald-400">{checkIn.adherence}%</span>
            </div>`;

code = code.replace(oldCheckInStats, newCheckInStats);

fs.writeFileSync('src/pages/coach/ClientProfile.tsx', code);
