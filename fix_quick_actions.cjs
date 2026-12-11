const fs = require('fs');

let code = fs.readFileSync('src/components/ClientQuickActions.tsx', 'utf8');

code = code.replace(/<\/div><\/div>\s*<div className="bg-zinc-950 p-4/, `</div>\n      {activeModal === 'weight' && (\n        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">\n          <div className="bg-zinc-900 rounded-2xl p-6 max-w-sm w-full border border-zinc-800">\n            <div className="flex justify-between items-center mb-6">\n              <h3 className="text-lg font-bold text-zinc-50">Nouvelle Pesée</h3>\n              <button onClick={closeModal} className="text-zinc-400 hover:text-white"><X className="w-5 h-5" /></button>\n            </div>\n            <div className="bg-zinc-950 p-4`);

fs.writeFileSync('src/components/ClientQuickActions.tsx', code);
