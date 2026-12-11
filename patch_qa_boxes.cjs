const fs = require('fs');

let code = fs.readFileSync('src/components/ClientQuickActions.tsx', 'utf8');

const regex = /<div className="flex flex-wrap items-center gap-2">[\s\S]*?<\/div>\s*\{activeModal === 'weight'/;

const newSection = `<div className="flex flex-wrap items-center gap-3">
        <button 
          onClick={() => setActiveModal('weight')}
          className="flex items-center gap-2 px-4 py-3 bg-zinc-900 border border-zinc-800 hover:border-emerald-500 hover:bg-zinc-800 rounded-xl shadow-sm transition-all group"
        >
          <div className="p-1.5 bg-emerald-500/10 rounded-lg group-hover:bg-emerald-500/20 transition-colors">
            <Activity className="w-4 h-4 text-emerald-500" />
          </div>
          <span className="font-bold text-zinc-50 text-sm">Pesée</span>
        </button>

        <button 
          onClick={() => setActiveModal('photos')}
          className="flex items-center gap-2 px-4 py-3 bg-zinc-900 border border-zinc-800 hover:border-blue-500 hover:bg-zinc-800 rounded-xl shadow-sm transition-all group"
        >
          <div className="p-1.5 bg-blue-500/10 rounded-lg group-hover:bg-blue-500/20 transition-colors">
            <Camera className="w-4 h-4 text-blue-500" />
          </div>
          <span className="font-bold text-zinc-50 text-sm">Photos</span>
        </button>

        <button 
          onClick={() => setActiveModal('request')}
          className="flex items-center gap-2 px-4 py-3 bg-zinc-900 border border-zinc-800 hover:border-amber-500 hover:bg-zinc-800 rounded-xl shadow-sm transition-all group relative"
        >
          <div className="p-1.5 bg-amber-500/10 rounded-lg group-hover:bg-amber-500/20 transition-colors">
            <MessageSquare className="w-4 h-4 text-amber-500" />
          </div>
          <span className="font-bold text-zinc-50 text-sm">Demande & Notif</span>
          {activeRequestsCount > 0 && (
            <span className="absolute -top-1.5 -right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-amber-500 text-[10px] font-bold text-zinc-950 shadow-lg">
              {activeRequestsCount}
            </span>
          )}
        </button>
      </div>

      {activeModal === 'weight'`;

code = code.replace(regex, newSection);

fs.writeFileSync('src/components/ClientQuickActions.tsx', code);
