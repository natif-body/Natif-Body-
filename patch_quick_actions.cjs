const fs = require('fs');

let code = fs.readFileSync('src/components/ClientQuickActions.tsx', 'utf8');

// 1. We remove the "mon extra" logic and cheat meal modal.
// 2. We rewrite the render part to be smaller buttons.

// Remove "mon extra" button
code = code.replace(/<button[\s\S]*?setActiveModal\('cheat'\)[\s\S]*?<\/button>/g, '');

// Rewrite the grid layout to a flex layout with smaller buttons
const newGrid = `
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
`;

code = code.replace(/<div className="grid grid-cols-2 md:grid-cols-5 gap-4">[\s\S]*?(?=<\/div>\s*<)/, newGrid);

fs.writeFileSync('src/components/ClientQuickActions.tsx', code);
