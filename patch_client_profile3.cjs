const fs = require('fs');
let code = fs.readFileSync('src/pages/coach/ClientProfile.tsx', 'utf8');

// Add Pizza icon import
code = code.replace(
  "import { Save, Plus, ArrowLeft, Trash2, Calendar, Edit3, History, MessageSquare, AlertTriangle, FileText, CheckCircle, BrainCircuit } from 'lucide-react';",
  "import { Save, Plus, ArrowLeft, Trash2, Calendar, Edit3, History, MessageSquare, AlertTriangle, FileText, CheckCircle, BrainCircuit, Pizza } from 'lucide-react';"
);

// Add EcartsList component
const ecartsListComp = `
const EcartsList = ({ clientId }: { clientId: string }) => {
  const { tracking } = useAppContext();
  const clientTracking = tracking?.filter(t => t.clientId === clientId).sort((a,b) => b.date.localeCompare(a.date)) || [];
  
  const allEcarts = [];
  clientTracking.forEach(track => {
    if (track.freeMeals && track.freeMeals.length > 0) {
      track.freeMeals.forEach(fm => {
        allEcarts.push({ date: track.date, ...fm });
      });
    }
  });

  if (allEcarts.length === 0) {
    return <div className="text-zinc-500 italic mb-8">Aucun écart alimentaire déclaré.</div>;
  }

  return (
    <div className="mb-8">
      <h3 className="text-xl font-bold text-zinc-50 border-b border-zinc-800 pb-2 mb-4 flex items-center">
        <Pizza className="w-5 h-5 mr-2 text-amber-500" /> Écarts Alimentaires
      </h3>
      <div className="space-y-3">
        {allEcarts.map((ecart, idx) => (
          <div key={idx} className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 flex justify-between items-start">
            <div>
              <span className="font-bold text-zinc-100">{ecart.mealName}</span>
              {ecart.description && <p className="text-sm text-zinc-400 mt-1">{ecart.description}</p>}
            </div>
            <span className="text-xs text-zinc-500 font-mono bg-zinc-950 px-2 py-1 rounded">{ecart.date}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
`;

code = code.replace(
  "const WeeklyHistoryList",
  ecartsListComp + "\nconst WeeklyHistoryList"
);

// Add to the render tree
code = code.replace(
  "{/* Historique des Pesées et Photos (Trackings) */}",
  "<EcartsList clientId={client.id} />\n               {/* Historique des Pesées et Photos (Trackings) */}"
);

fs.writeFileSync('src/pages/coach/ClientProfile.tsx', code);
