const fs = require('fs');

const content = `import React from 'react';
import { useAppContext } from '../../store/AppContext';
import { Users, AlertTriangle, TrendingUp, Search, CheckCircle2, Pizza, Edit3, MessageCircle, Info, CheckCheck, X, Target, Activity, Dumbbell } from 'lucide-react';
import { User } from '../../types';

interface Props {
  onSelectClient?: (client: User) => void;
}

export const CoachDashboard: React.FC<Props> = ({ onSelectClient }) => {
  const { alerts, users, changeRequests, updateChangeRequestStatus, markAllChangeRequestsTreated } = useAppContext();
  const [showConfirmAll, setShowConfirmAll] = React.useState(false);

  const pendingRequests = changeRequests?.filter(r => r.status === 'pending') || [];
  const clients = users.filter(u => u.role === 'client');

  return (
    <>
      {showConfirmAll && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
          <div className="bg-zinc-950 rounded-3xl p-8 max-w-sm w-full border border-zinc-800 shadow-2xl relative overflow-hidden">
            <div className="absolute -top-12 -right-12 w-32 h-32 bg-emerald-500/10 rounded-full blur-2xl"></div>
            <h3 className="text-xl font-bold text-zinc-50 mb-3 relative z-10">Tout marquer comme traité ?</h3>
            <p className="text-sm text-zinc-400 mb-8 relative z-10">
              Cette action marquera les <strong>{pendingRequests.length}</strong> notifications comme traitées. L'historique sera conservé sur le profil des clients.
            </p>
            <div className="flex space-x-4 relative z-10">
              <button 
                onClick={() => setShowConfirmAll(false)} 
                className="flex-1 py-3 bg-zinc-900 text-zinc-300 rounded-xl hover:bg-zinc-800 font-bold transition-colors border border-zinc-800"
              >
                Annuler
              </button>
              <button 
                onClick={() => { markAllChangeRequestsTreated(); setShowConfirmAll(false); }} 
                className="flex-1 py-3 bg-emerald-500 text-zinc-950 rounded-xl hover:bg-emerald-400 font-bold transition-all shadow-lg shadow-emerald-500/20"
              >
                Confirmer
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-12">
        <div>
          <h2 className="text-3xl font-black text-zinc-50 tracking-tight">Vue d'ensemble</h2>
          <p className="text-zinc-400 mt-2 font-medium">Supervisez la progression de vos {clients.length} clients.</p>
        </div>

        {/* KPI Cards Bento Style */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-zinc-950/80 p-6 rounded-3xl border border-zinc-800/80 border-b-2 border-b-emerald-500 relative overflow-hidden group hover:border-emerald-500/30 transition-all shadow-sm">
            <div className="absolute -right-4 -bottom-4 opacity-[0.03] group-hover:opacity-10 transition-opacity">
              <Users className="w-32 h-32 text-emerald-500" />
            </div>
            <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 rounded-bl-full -mr-12 -mt-12 transition-transform group-hover:scale-110"></div>
            
            <p className="text-[11px] uppercase tracking-widest text-zinc-500 font-bold mb-3 flex items-center">
              Clients Actifs
            </p>
            <div className="flex items-end justify-between relative z-10">
              <span className="text-4xl font-black tracking-tight text-zinc-50">{clients.length}</span>
              <span className="text-xs font-bold text-emerald-500 bg-emerald-500/10 px-3 py-1.5 rounded-full mb-1">+2 ce mois</span>
            </div>
          </div>

          <div className="bg-zinc-950/80 p-6 rounded-3xl border border-zinc-800/80 border-b-2 border-b-blue-500 relative overflow-hidden group hover:border-blue-500/30 transition-all shadow-sm">
            <div className="absolute -right-4 -bottom-4 opacity-[0.03] group-hover:opacity-10 transition-opacity">
              <Activity className="w-32 h-32 text-blue-500" />
            </div>
            <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/5 rounded-bl-full -mr-12 -mt-12 transition-transform group-hover:scale-110"></div>
            
            <p className="text-[11px] uppercase tracking-widest text-zinc-500 font-bold mb-3 flex items-center">
              Adhérence Moyenne
            </p>
            <div className="flex items-end justify-between relative z-10">
              <span className="text-4xl font-black tracking-tight text-zinc-50">89%</span>
              <span className="text-xs font-bold text-blue-500 bg-blue-500/10 px-3 py-1.5 rounded-full mb-1">Stable</span>
            </div>
          </div>

          <div className="bg-zinc-950/80 p-6 rounded-3xl border border-zinc-800/80 border-b-2 border-b-amber-500 relative overflow-hidden group hover:border-amber-500/30 transition-all shadow-sm">
            <div className="absolute -right-4 -bottom-4 opacity-[0.03] group-hover:opacity-10 transition-opacity">
              <AlertTriangle className="w-32 h-32 text-amber-500" />
            </div>
            <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/5 rounded-bl-full -mr-12 -mt-12 transition-transform group-hover:scale-110"></div>
            
            <p className="text-[11px] uppercase tracking-widest text-zinc-500 font-bold mb-3 flex items-center">
              Alertes & Requêtes
            </p>
            <div className="flex items-end justify-between relative z-10">
              <span className={\`text-4xl font-black tracking-tight \${alerts.length + pendingRequests.length > 0 ? 'text-amber-500' : 'text-zinc-50'}\`}>
                {alerts.length + pendingRequests.length}
              </span>
              <span className="text-xs font-bold text-amber-500 bg-amber-500/10 px-3 py-1.5 rounded-full mb-1">À traiter</span>
            </div>
          </div>
        </div>

        {/* Priority Alerts and Change Requests */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* Alertes Système */}
          <div className="bg-zinc-900/40 p-6 lg:p-8 rounded-3xl border border-zinc-800/60 shadow-sm relative overflow-hidden group hover:border-zinc-700/50 transition-colors">
            <div className="flex justify-between items-center mb-6 relative z-10">
              <h3 className="text-xl font-bold text-zinc-100 flex items-center gap-3">
                <div className="w-2 h-6 bg-red-500 rounded-full"></div>
                Alertes Système
              </h3>
            </div>
            
            <div className="space-y-4 relative z-10">
              {alerts.length === 0 ? (
                <div className="text-sm font-medium text-zinc-500 italic p-4 bg-zinc-950/50 rounded-2xl border border-zinc-800/50 text-center">
                  Aucune alerte pour le moment.
                </div>
              ) : (
                alerts.map(alert => (
                  <div key={alert.id} className="flex items-start p-5 rounded-2xl border border-zinc-800/80 bg-zinc-950 hover:border-zinc-700 transition-colors">
                    <div className={\`w-2.5 h-2.5 mt-2 rounded-full mr-4 flex-shrink-0 shadow-[0_0_10px_rgba(0,0,0,0.5)] \${
                      alert.type === 'danger' ? 'bg-red-500 shadow-red-500/50' :
                      alert.type === 'warning' ? 'bg-amber-500 shadow-amber-500/50' : 'bg-blue-500 shadow-blue-500/50'
                    }\`} />
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-bold text-zinc-100">{alert.clientName}</h4>
                        <span className="text-[10px] font-bold tracking-wider uppercase text-zinc-400 px-2.5 py-1 bg-zinc-900 border border-zinc-800 rounded-lg">
                          {alert.title}
                        </span>
                      </div>
                      <p className="text-sm text-zinc-400 font-medium">{alert.description}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Demandes Clients */}
          <div className="bg-zinc-900/40 p-6 lg:p-8 rounded-3xl border border-zinc-800/60 shadow-sm relative overflow-hidden group hover:border-zinc-700/50 transition-colors">
            <div className="flex justify-between items-center mb-6 relative z-10">
              <h3 className="text-xl font-bold text-zinc-100 flex items-center gap-3">
                <div className="w-2 h-6 bg-emerald-500 rounded-full"></div>
                Demandes Clients
              </h3>
              {pendingRequests.length > 0 && (
                <button 
                  onClick={() => setShowConfirmAll(true)} 
                  className="flex items-center text-xs font-bold text-emerald-500 bg-emerald-500/10 hover:bg-emerald-500/20 px-4 py-2 rounded-xl transition-colors"
                >
                  <CheckCheck className="w-4 h-4 mr-1.5" /> Tout traiter
                </button>
              )}
            </div>

            <div className="space-y-4 relative z-10">
              {pendingRequests.length === 0 ? (
                <div className="text-sm font-medium text-zinc-500 italic p-4 bg-zinc-950/50 rounded-2xl border border-zinc-800/50 text-center">
                  Aucune demande en attente.
                </div>
              ) : (
                pendingRequests.map(req => (
                  <div key={req.id} className="p-5 rounded-2xl border border-emerald-900/30 bg-emerald-950/10 hover:border-emerald-900/60 transition-colors">
                    <div className="flex justify-between items-start mb-3">
                      <h4 className="font-bold text-zinc-100 flex items-center gap-2">
                        {req.clientName} 
                        <span className="text-[10px] uppercase tracking-wider font-bold text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded-md">{req.field}</span>
                      </h4>
                      <span className="text-xs font-medium text-zinc-500 bg-zinc-900 px-2 py-1 rounded-lg">{req.date}</span>
                    </div>
                    
                    <p className="text-sm text-zinc-300 font-medium italic border-l-2 border-emerald-500/30 pl-3 mb-4">
                      "{req.requestMessage}"
                    </p>
                    
                    {req.aiProposal && (
                      <div className="p-4 bg-zinc-950/80 rounded-xl border border-zinc-800/80 text-xs text-zinc-400 mb-4 flex gap-3 items-start">
                        <Target className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                        <span><strong className="text-emerald-400 mr-1">IA:</strong> {req.aiProposal}</span>
                      </div>
                    )}
                    
                    <div className="flex space-x-3 mt-4">
                      <button 
                        onClick={() => updateChangeRequestStatus(req.id, 'approved')} 
                        className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl transition-colors shadow-sm"
                      >
                        Marquer comme traité
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>
      </div>
    </>
  );
};
`;

fs.writeFileSync('src/pages/coach/CoachDashboard.tsx', content);
console.log('Rewrote CoachDashboard.tsx');
