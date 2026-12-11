const fs = require('fs');

let code = fs.readFileSync('src/components/ClientQuickActions.tsx', 'utf8');

// I am going to replace the chunk starting from return ( <> ... to {activeModal === 'request' && (
const startIndex = code.indexOf('return (');
const endIndex = code.indexOf("{activeModal === 'request' && (");

const top = code.substring(0, startIndex);
const bottom = code.substring(endIndex);

const newRender = `return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <button 
          onClick={() => setActiveModal('weight')}
          className="flex items-center gap-2 px-3 py-1.5 bg-zinc-900 border border-zinc-800 hover:border-emerald-500/50 hover:bg-emerald-500/5 rounded-lg transition-colors group"
        >
          <Activity className="w-4 h-4 text-emerald-500" />
          <span className="font-bold text-zinc-100 text-xs">Pesée</span>
        </button>

        <button 
          onClick={() => setActiveModal('photos')}
          className="flex items-center gap-2 px-3 py-1.5 bg-zinc-900 border border-zinc-800 hover:border-blue-500/50 hover:bg-blue-500/5 rounded-lg transition-colors group"
        >
          <Camera className="w-4 h-4 text-blue-500" />
          <span className="font-bold text-zinc-100 text-xs">Photos</span>
        </button>

        <button 
          onClick={() => setActiveModal('request')}
          className="flex items-center gap-2 px-3 py-1.5 bg-zinc-900 border border-zinc-800 hover:border-amber-500/50 hover:bg-amber-500/5 rounded-lg transition-colors group relative"
        >
          <MessageSquare className="w-4 h-4 text-amber-500" />
          <span className="font-bold text-zinc-100 text-xs">Demande & Notif</span>
          {activeRequestsCount > 0 && (
            <span className="absolute -top-1 -right-1 flex h-3 w-3 items-center justify-center rounded-full bg-amber-500 text-[8px] font-bold text-zinc-950">
              {activeRequestsCount}
            </span>
          )}
        </button>
      </div>

      {activeModal === 'weight' && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
          <div className="bg-zinc-900 rounded-2xl p-6 max-w-sm w-full border border-zinc-800">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold text-zinc-50">Nouvelle Pesée</h3>
              <button onClick={closeModal} className="text-zinc-400 hover:text-white"><X className="w-5 h-5" /></button>
            </div>
            <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-800 mb-4">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm text-zinc-400">Semaine en cours :</span>
                <span className="text-sm font-medium text-emerald-400">{weeklyCount}/7 pesées</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-zinc-400">Moyenne :</span>
                <span className="text-lg font-bold text-zinc-100">{weeklyAvg || '--'} kg</span>
              </div>
            </div>
            <p className="text-sm text-zinc-400 mb-4">La date d'aujourd'hui sera enregistrée.</p>
            <input 
              type="number" 
              step="0.1"
              value={weightInput}
              onChange={(e) => setWeightInput(e.target.value)}
              placeholder="Ex: 85.2"
              className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-3 text-white mb-4 focus:border-emerald-500 focus:outline-none"
            />
            <button onClick={handleSaveWeight} className="w-full bg-emerald-500 text-zinc-950 font-bold py-3 rounded-lg hover:bg-emerald-400">
              Enregistrer
            </button>
          </div>
        </div>
      )}

      `;

fs.writeFileSync('src/components/ClientQuickActions.tsx', top + newRender + bottom);
