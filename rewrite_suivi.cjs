const fs = require('fs');

const content = `import React, { useState } from 'react';
import { useAppContext } from '../store/AppContext';
import { DailyTracking } from '../types';
import { getTodayDateString, formatNumber } from '../lib/utils';
import { Save, CheckCircle2, Calendar, Scale, Activity, Moon, Utensils, MessageSquare, Dumbbell, Beaker } from 'lucide-react';

export const Suivi: React.FC = () => {
  const { currentUser, tracking, addTracking, settings } = useAppContext();
  const [date, setDate] = useState(getTodayDateString());
  const [savedMessage, setSavedMessage] = useState(false);
  
  const existingTrack = tracking.find(t => t.date === date && t.clientId === currentUser.id);
  const [formData, setFormData] = useState<Partial<DailyTracking>>(existingTrack || {
    clientId: currentUser.id,
    date,
    isTraining: false,
    targetKcal: settings.baseKcal, // simplification
    creatineStarted: false,
    performance: 'stable',
    notes: ''
  });

  // Effect to load existing data when date changes
  React.useEffect(() => {
    const track = tracking.find(t => t.date === date && t.clientId === currentUser.id);
    if (track) {
      setFormData(track);
    } else {
      setFormData({
        clientId: currentUser.id,
        date,
        isTraining: false,
        targetKcal: settings.baseKcal,
        creatineStarted: false,
        performance: 'stable',
        notes: ''
      });
    }
  }, [date, tracking, settings.baseKcal, currentUser.id]);

  const handleSave = () => {
    addTracking(formData as DailyTracking);
    setSavedMessage(true);
    setTimeout(() => setSavedMessage(false), 2000);
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-3xl font-black text-zinc-50 tracking-tight">Suivi Quotidien</h2>
          <p className="text-zinc-400 mt-2 font-medium">Enregistrez vos métriques pour ajuster votre plan.</p>
        </div>
        <div className="relative">
          <Calendar className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" />
          <input 
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="pl-12 pr-4 py-3 bg-zinc-950 border border-zinc-800 text-zinc-50 text-sm font-bold rounded-2xl focus:ring-emerald-500 focus:border-emerald-500 shadow-sm"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Métriques Corporelles */}
        <div className="bg-zinc-900/40 p-6 lg:p-8 rounded-3xl border border-zinc-800/60 shadow-sm relative overflow-hidden group hover:border-emerald-500/30 transition-colors">
          <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-bl-full -mr-16 -mt-16 transition-transform group-hover:scale-110"></div>
          <h3 className="text-xl font-bold text-zinc-100 flex items-center gap-3 mb-6 relative z-10">
            <div className="w-2 h-6 bg-emerald-500 rounded-full"></div>
            Métriques Corporelles
          </h3>
          
          <div className="space-y-6 relative z-10">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-widest text-zinc-500 mb-2 flex items-center">
                <Scale className="w-3.5 h-3.5 mr-2" /> Poids matin à jeun (kg)
              </label>
              <div className="relative">
                <input 
                  type="number" step="0.1"
                  value={formData.weight || ''}
                  onChange={e => setFormData({...formData, weight: parseFloat(e.target.value)})}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl p-4 text-2xl font-black text-zinc-50 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-shadow"
                  placeholder="ex: 75.4"
                />
                <span className="absolute right-6 top-1/2 -translate-y-1/2 text-zinc-600 font-bold">kg</span>
              </div>
            </div>
            
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-widest text-zinc-500 mb-2 flex items-center">
                <Activity className="w-3.5 h-3.5 mr-2" /> Tour de taille (cm)
              </label>
              <div className="relative">
                <input 
                  type="number" step="0.1"
                  value={formData.waist || ''}
                  onChange={e => setFormData({...formData, waist: parseFloat(e.target.value)})}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl p-4 text-2xl font-black text-zinc-50 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-shadow"
                  placeholder="ex: 82.5"
                />
                <span className="absolute right-6 top-1/2 -translate-y-1/2 text-zinc-600 font-bold">cm</span>
              </div>
            </div>
          </div>
        </div>

        {/* Mode de vie & Training */}
        <div className="bg-zinc-900/40 p-6 lg:p-8 rounded-3xl border border-zinc-800/60 shadow-sm relative overflow-hidden group hover:border-blue-500/30 transition-colors">
          <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-bl-full -mr-16 -mt-16 transition-transform group-hover:scale-110"></div>
          <h3 className="text-xl font-bold text-zinc-100 flex items-center gap-3 mb-6 relative z-10">
            <div className="w-2 h-6 bg-blue-500 rounded-full"></div>
            Mode de vie & Training
          </h3>
          
          <div className="space-y-6 relative z-10">
            <div className="flex gap-4">
              <label className={\`flex-1 flex flex-col items-center justify-center p-4 rounded-2xl border-2 cursor-pointer transition-all \${formData.isTraining ? 'border-blue-500 bg-blue-500/10' : 'border-zinc-800 bg-zinc-950 hover:border-zinc-700'}\`}>
                <input 
                  type="checkbox"
                  className="hidden"
                  checked={formData.isTraining}
                  onChange={e => setFormData({...formData, isTraining: e.target.checked})}
                />
                <Dumbbell className={\`w-6 h-6 mb-2 \${formData.isTraining ? 'text-blue-500' : 'text-zinc-500'}\`} />
                <span className={\`text-xs font-bold \${formData.isTraining ? 'text-blue-400' : 'text-zinc-400'}\`}>Entraînement</span>
              </label>

              <label className={\`flex-1 flex flex-col items-center justify-center p-4 rounded-2xl border-2 cursor-pointer transition-all \${formData.creatineStarted ? 'border-purple-500 bg-purple-500/10' : 'border-zinc-800 bg-zinc-950 hover:border-zinc-700'}\`}>
                <input 
                  type="checkbox"
                  className="hidden"
                  checked={formData.creatineStarted}
                  onChange={e => setFormData({...formData, creatineStarted: e.target.checked})}
                />
                <Beaker className={\`w-6 h-6 mb-2 \${formData.creatineStarted ? 'text-purple-500' : 'text-zinc-500'}\`} />
                <span className={\`text-xs font-bold \${formData.creatineStarted ? 'text-purple-400' : 'text-zinc-400'}\`}>Créatine</span>
              </label>
            </div>

            <div className={\`transition-opacity duration-300 \${formData.isTraining ? 'opacity-100' : 'opacity-40 pointer-events-none'}\`}>
              <label className="block text-[11px] font-bold uppercase tracking-widest text-zinc-500 mb-2">
                Performance globale
              </label>
              <select
                value={formData.performance || 'stable'}
                onChange={e => setFormData({...formData, performance: e.target.value as any})}
                disabled={!formData.isTraining}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl p-4 text-sm font-bold text-zinc-50 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 appearance-none"
              >
                <option value="baisse">📉 Baisse (Fatigue, moins de reps)</option>
                <option value="stable">⚖️ Stable (Maintien des charges)</option>
                <option value="hausse">📈 Hausse (Progression, PR)</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Nutrition */}
        <div className="bg-zinc-900/40 p-6 lg:p-8 rounded-3xl border border-zinc-800/60 shadow-sm relative overflow-hidden group hover:border-amber-500/30 transition-colors">
          <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/5 rounded-bl-full -mr-8 -mt-8 transition-transform group-hover:scale-110"></div>
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-widest text-zinc-500 mb-2 flex items-center">
              <Utensils className="w-3.5 h-3.5 mr-2 text-amber-500" /> Calories réelles estimées
            </label>
            <div className="relative">
              <input 
                type="number"
                value={formData.actualKcal || ''}
                onChange={e => setFormData({...formData, actualKcal: parseInt(e.target.value)})}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl p-4 text-2xl font-black text-amber-500 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-shadow"
                placeholder="ex: 2300"
              />
              <span className="absolute right-6 top-1/2 -translate-y-1/2 text-zinc-600 font-bold">kcal</span>
            </div>
          </div>
        </div>

        {/* Sommeil */}
        <div className="bg-zinc-900/40 p-6 lg:p-8 rounded-3xl border border-zinc-800/60 shadow-sm relative overflow-hidden group hover:border-indigo-500/30 transition-colors">
          <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/5 rounded-bl-full -mr-8 -mt-8 transition-transform group-hover:scale-110"></div>
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-widest text-zinc-500 mb-2 flex items-center">
              <Moon className="w-3.5 h-3.5 mr-2 text-indigo-500" /> Sommeil
            </label>
            <div className="relative">
              <input 
                type="number" step="0.5"
                value={formData.sleepHours || ''}
                onChange={e => setFormData({...formData, sleepHours: parseFloat(e.target.value)})}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl p-4 text-2xl font-black text-indigo-400 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-shadow"
                placeholder="ex: 7.5"
              />
              <span className="absolute right-6 top-1/2 -translate-y-1/2 text-zinc-600 font-bold">h</span>
            </div>
          </div>
        </div>
      </div>

      {/* Notes */}
      <div className="bg-zinc-900/40 p-6 lg:p-8 rounded-3xl border border-zinc-800/60 shadow-sm relative overflow-hidden group hover:border-emerald-500/30 transition-colors">
        <label className="block text-[11px] font-bold uppercase tracking-widest text-zinc-500 mb-4 flex items-center">
          <MessageSquare className="w-3.5 h-3.5 mr-2" /> Notes & Ressenti
        </label>
        <textarea 
          rows={3}
          value={formData.notes || ''}
          onChange={e => setFormData({...formData, notes: e.target.value})}
          className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl p-4 text-sm font-medium text-zinc-100 placeholder:text-zinc-600 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-shadow resize-none"
          placeholder="Ex: Faim l'après-midi, bonne digestion globale, petit coup de pompe vers 15h..."
        />
      </div>

      {/* Save Button */}
      <div className="flex justify-end pt-4 sticky bottom-6 z-20">
        <button 
          onClick={handleSave}
          className={\`flex items-center px-8 py-4 rounded-2xl font-black transition-all shadow-xl \${
            savedMessage 
              ? 'bg-emerald-500 text-zinc-950 shadow-emerald-500/20' 
              : 'bg-zinc-100 text-zinc-900 hover:bg-white hover:scale-105'
          }\`}
        >
          {savedMessage ? <CheckCircle2 className="w-5 h-5 mr-2" /> : <Save className="w-5 h-5 mr-2" />}
          {savedMessage ? 'Enregistré avec succès' : 'Enregistrer mon suivi'}
        </button>
      </div>
    </div>
  );
};
`;

fs.writeFileSync('src/pages/Suivi.tsx', content);
console.log('Rewrote Suivi.tsx');
