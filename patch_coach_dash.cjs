const fs = require('fs');
let code = fs.readFileSync('src/pages/coach/CoachDashboard.tsx', 'utf8');

if (!code.includes('changeRequests')) {
  code = code.replace(
    "const { alerts, users } = useAppContext();",
    "const { alerts, users, changeRequests, updateChangeRequestStatus } = useAppContext();"
  );
}

const newDemandes = `
          <h3 className="text-lg font-bold text-zinc-50 mb-4 flex items-center">
            <AlertTriangle className="w-5 h-5 mr-2 text-emerald-500" /> Demandes en attente
          </h3>
          <div className="space-y-3">
            {changeRequests?.filter(r => r.status === 'pending').map(req => (
              <div key={req.id} className="p-4 rounded-xl border border-emerald-900/50 bg-emerald-950/20">
                <div className="flex justify-between items-start mb-2">
                  <h4 className="font-bold text-zinc-100">{req.clientName} <span className="text-emerald-500 text-xs ml-2">{req.field}</span></h4>
                  <span className="text-xs text-zinc-500">{req.date}</span>
                </div>
                <p className="text-sm text-zinc-300 mb-2">"{req.requestMessage}"</p>
                {req.aiProposal && (
                  <div className="p-3 bg-zinc-950 rounded-lg border border-zinc-800 text-xs text-zinc-400 mb-3">
                    <strong className="text-emerald-400">IA:</strong> {req.aiProposal}
                  </div>
                )}
                <div className="flex space-x-2 mt-3">
                  <button onClick={() => updateChangeRequestStatus(req.id, 'approved')} className="flex-1 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-lg transition-colors">Traité</button>
                </div>
              </div>
            ))}
            {changeRequests?.filter(r => r.status === 'pending').length === 0 && (
               <div className="text-sm text-zinc-500 italic">Aucune demande en attente.</div>
            )}
          </div>
`;

code = code.replace(
  /<h3 className="text-lg font-bold text-zinc-50 mb-4 flex items-center">\s*<AlertTriangle className="w-5 h-5 mr-2 text-emerald-500" \/> Demandes en attente\s*<\/h3>[\s\S]*?(?=<div className="bg-zinc-900 p-6 rounded-2xl shadow-sm border border-zinc-800">|<\/div>\s*<\/div>\s*<\/div>\s*\);\s*\};)/,
  newDemandes + "        </div>      </div>    </div>  );\n};"
);

fs.writeFileSync('src/pages/coach/CoachDashboard.tsx', code);
