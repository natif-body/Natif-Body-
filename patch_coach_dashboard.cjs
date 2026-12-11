const fs = require('fs');
let code = fs.readFileSync('src/pages/coach/CoachDashboard.tsx', 'utf8');

code = code.replace(
  "import { Users, AlertTriangle, TrendingUp, Search } from 'lucide-react';",
  "import { Users, AlertTriangle, TrendingUp, Search, CheckCircle2, Pizza, Edit3, MessageCircle, Info, CheckCheck, X } from 'lucide-react';"
);

code = code.replace(
  "const { alerts, users, changeRequests, updateChangeRequestStatus } = useAppContext();",
  "const { alerts, users, changeRequests, updateChangeRequestStatus, markAllChangeRequestsTreated } = useAppContext();\n  const [showConfirmAll, setShowConfirmAll] = React.useState(false);\n  const pendingRequests = changeRequests?.filter(r => r.status === 'pending') || [];"
);

const demandesTitleRegex = /<h3 className="text-lg font-bold text-zinc-50 mb-4 flex items-center">[\s\S]*?<\/h3>/;
const newDemandesTitle = `<div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-bold text-zinc-50 flex items-center">
              <AlertTriangle className="w-5 h-5 mr-2 text-emerald-500" /> Demandes en attente
            </h3>
            {pendingRequests.length > 0 && (
              <button onClick={() => setShowConfirmAll(true)} className="flex items-center text-xs font-bold text-emerald-500 hover:text-emerald-400">
                <CheckCheck className="w-4 h-4 mr-1" /> Tout traiter
              </button>
            )}
          </div>`;
code = code.replace(demandesTitleRegex, newDemandesTitle);

const listRegex = /\{changeRequests\?\.filter\(r => r\.status === 'pending'\)\.map\(req => \([\s\S]*?\}\)\}\s*\{changeRequests\?\.filter\(r => r\.status === 'pending'\)\.length === 0 && \([\s\S]*?\}\)/;

const newList = `{pendingRequests.map(req => {
              let Icon = Info;
              let iconColor = "text-emerald-500";
              let title = req.field;
              
              if (req.field.includes('Check-in')) {
                 Icon = CheckCircle2;
                 iconColor = "text-blue-500";
              } else if (req.field.includes('Écart')) {
                 Icon = Pizza;
                 iconColor = "text-amber-500";
              } else if (req.field.includes('modific') || req.field.includes('Ajustement')) {
                 Icon = Edit3;
                 iconColor = "text-purple-500";
              } else if (req.field.includes('Question')) {
                 Icon = MessageCircle;
                 iconColor = "text-pink-500";
              }

              return (
                <div key={req.id} className="p-4 rounded-xl border border-zinc-800 bg-zinc-950 hover:border-zinc-700 transition-colors">
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex items-center">
                      <Icon className={\`w-5 h-5 mr-3 \${iconColor}\`} />
                      <div>
                        <h4 className="font-bold text-zinc-100 flex items-center cursor-pointer hover:underline" onClick={() => {
                          const client = clients.find(c => c.id === req.clientId);
                          if (client && onSelectClient) onSelectClient(client);
                        }}>
                          {req.clientName}
                        </h4>
                        <span className="text-xs text-zinc-400 font-medium">{title}</span>
                      </div>
                    </div>
                    <span className="text-xs text-zinc-500">{req.date}</span>
                  </div>
                  <p className="text-sm text-zinc-300 mb-3 pl-8">"{req.requestMessage}"</p>
                  {req.aiProposal && (
                    <div className="ml-8 p-3 bg-zinc-900 rounded-lg border border-zinc-800 text-xs text-zinc-400 mb-3">
                      <strong className="text-emerald-400">IA:</strong> {req.aiProposal}
                    </div>
                  )}
                  <div className="flex space-x-2 pl-8">
                    <button onClick={() => updateChangeRequestStatus(req.id, 'approved')} className="px-4 py-1.5 bg-zinc-800 hover:bg-emerald-600 text-white text-xs font-bold rounded-lg transition-colors border border-zinc-700 hover:border-emerald-500">Marquer traité</button>
                    <button onClick={() => {
                        const client = clients.find(c => c.id === req.clientId);
                        if (client && onSelectClient) onSelectClient(client);
                      }} className="px-4 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-white text-xs font-bold rounded-lg transition-colors border border-zinc-700">Ouvrir le profil</button>
                  </div>
                </div>
              );
            })}
            {pendingRequests.length === 0 && (
               <div className="text-sm text-zinc-500 italic p-4 text-center border border-dashed border-zinc-800 rounded-xl">Aucune demande en attente.</div>
            )}`;

code = code.replace(listRegex, newList);

code = code.replace(
  "  return (",
  `  return (
    <>
      {showConfirmAll && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
          <div className="bg-zinc-900 rounded-2xl p-6 max-w-sm w-full border border-zinc-800">
            <h3 className="text-lg font-bold text-zinc-50 mb-2">Tout marquer comme traité ?</h3>
            <p className="text-sm text-zinc-400 mb-6">Cette action marquera les {pendingRequests.length} notifications comme traitées. Les données resteront dans l'historique des clients.</p>
            <div className="flex space-x-3">
              <button onClick={() => setShowConfirmAll(false)} className="flex-1 py-2 bg-zinc-800 text-white rounded-lg hover:bg-zinc-700 font-bold transition-colors">Annuler</button>
              <button onClick={() => { markAllChangeRequestsTreated(); setShowConfirmAll(false); }} className="flex-1 py-2 bg-emerald-500 text-zinc-950 rounded-lg hover:bg-emerald-400 font-bold transition-colors">Confirmer</button>
            </div>
          </div>
        </div>
      )}`
);

code = code.replace(
  "</div>\n  );\n};",
  "</div>\n    </>\n  );\n};"
);

fs.writeFileSync('src/pages/coach/CoachDashboard.tsx', code);
