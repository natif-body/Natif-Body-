const fs = require('fs');

const content = `import React from 'react';
import { useAppContext } from '../../store/AppContext';
import { Search, User as UserIcon, X, Target, TrendingDown, TrendingUp, Activity } from 'lucide-react';
import { User } from '../../types';

interface Props {
  onSelectClient?: (client: User) => void;
}

export const ClientList: React.FC<Props> = ({ onSelectClient }) => {
  const { users, deleteUser } = useAppContext();
  const [searchTerm, setSearchTerm] = React.useState('');
  
  const clients = users.filter(u => u.role === 'client' && u.name.toLowerCase().includes(searchTerm.toLowerCase()));

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-black text-zinc-50 tracking-tight">Vos Clients</h2>
          <p className="text-zinc-400 mt-2 font-medium">Gérez et suivez l'évolution de votre équipe ({users.filter(u => u.role === 'client').length} athlètes).</p>
        </div>
        
        <div className="relative w-full md:w-72">
          <Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" />
          <input 
            type="text" 
            placeholder="Rechercher un athlète..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-zinc-950 border border-zinc-800 rounded-2xl text-sm font-medium text-zinc-300 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all shadow-sm"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {clients.map(client => (
          <div 
            key={client.id} 
            className="bg-zinc-900/40 rounded-3xl border border-zinc-800/60 shadow-sm relative overflow-hidden group hover:border-emerald-500/30 transition-all flex flex-col cursor-pointer"
            onClick={() => onSelectClient?.(client)}
          >
            {/* Background Decoration */}
            <div className="absolute -right-4 -bottom-4 opacity-[0.02] group-hover:opacity-[0.05] transition-opacity">
              <UserIcon className="w-48 h-48 text-emerald-500" />
            </div>
            <div className="absolute top-0 right-0 w-24 h-24 bg-zinc-800/20 rounded-bl-full -mr-12 -mt-12 transition-transform group-hover:scale-110"></div>
            
            <div className="p-6 relative z-10 flex-1">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h3 className="text-xl font-bold text-zinc-100 group-hover:text-emerald-400 transition-colors">{client.name}</h3>
                  <div className="flex items-center mt-2 space-x-2">
                    <span className="text-[10px] uppercase tracking-wider font-bold text-zinc-400 bg-zinc-950 px-2 py-1 rounded-md border border-zinc-800 flex items-center">
                      <Target className="w-3 h-3 mr-1" /> Sèche (12%)
                    </span>
                  </div>
                </div>
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    if (window.confirm('Supprimer cet utilisateur ?')) {
                      deleteUser(client.id);
                    }
                  }}
                  className="text-zinc-500 hover:text-red-400 hover:bg-red-400/10 p-2 rounded-xl transition-colors"
                  title="Supprimer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="bg-zinc-950/80 p-3 rounded-2xl border border-zinc-800/80">
                  <p className="text-[10px] uppercase tracking-wider text-zinc-500 font-bold mb-1 flex items-center">
                    <TrendingDown className="w-3 h-3 mr-1 text-emerald-500" /> Var. 7J
                  </p>
                  <p className="text-lg font-black text-zinc-100">-0.4 <span className="text-xs font-medium text-zinc-500">kg</span></p>
                </div>
                
                <div className="bg-zinc-950/80 p-3 rounded-2xl border border-zinc-800/80">
                  <p className="text-[10px] uppercase tracking-wider text-zinc-500 font-bold mb-1 flex items-center">
                    <Activity className="w-3 h-3 mr-1 text-blue-500" /> Adhérence
                  </p>
                  <div className="flex items-center justify-between">
                    <p className="text-lg font-black text-zinc-100">92%</p>
                    <div className="w-12 bg-zinc-800 rounded-full h-1.5 overflow-hidden">
                      <div className="bg-emerald-500 h-1.5 rounded-full" style={{ width: '92%' }}></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-4 bg-zinc-950/50 border-t border-zinc-800/50 relative z-10 flex justify-end">
              <button 
                onClick={() => onSelectClient?.(client)}
                className="w-full text-zinc-50 font-bold text-sm bg-zinc-800 hover:bg-emerald-600 px-4 py-2.5 rounded-xl transition-colors flex items-center justify-center group-hover:bg-emerald-600"
              >
                Voir profil de l'athlète
              </button>
            </div>
          </div>
        ))}
        {clients.length === 0 && (
          <div className="col-span-full py-12 text-center text-zinc-500 bg-zinc-900/40 rounded-3xl border border-zinc-800/60 border-dashed">
            Aucun athlète trouvé.
          </div>
        )}
      </div>
    </div>
  );
};
`;

fs.writeFileSync('src/pages/coach/ClientList.tsx', content);
console.log('Rewrote ClientList.tsx');
