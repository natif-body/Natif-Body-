import React, { useState, useRef } from 'react';
import { useAppContext } from '../store/AppContext';
import { Activity, MessageSquare, Plus, Target, Camera, X, CheckCircle2 } from 'lucide-react';
import { getTodayDateString, getWeekDates } from '../lib/utils';
import { v4 as uuidv4 } from 'uuid';

export const ClientQuickActions: React.FC = () => {
  const { 
    currentUser, 
    tracking,
    addTracking, 
    getTrackingByDate, 
    updateTracking, 
    addChangeRequest, 
    changeRequests,
    addCheckIn,
    checkIns
  } = useAppContext();

  const [activeModal, setActiveModal] = useState<string | null>(null);
  const closeModal = () => setActiveModal(null);

  const today = getTodayDateString();
  const trackingToday = getTrackingByDate(currentUser.id, today) || {
    clientId: currentUser.id,
    date: today,
    isTraining: false,
    targetKcal: currentUser.settings?.baseKcal || 2000,
    performance: '',
    notes: '',
    creatineStarted: false
  };

  // Calculations for Weights
  const clientTracking = tracking.filter(t => t.clientId === currentUser.id);
  const weighIns = clientTracking.filter(t => t.weight !== undefined).sort((a,b) => b.date.localeCompare(a.date));
  const lastWeight = weighIns.length > 0 ? weighIns[0].weight : null;

  const weekDates = getWeekDates(today);
  const weekWeighIns = clientTracking.filter(t => weekDates.includes(t.date) && t.weight !== undefined);
  const weeklyCount = weekWeighIns.length;
  const weeklyAvg = weeklyCount > 0 ? (weekWeighIns.reduce((sum, t) => sum + (t.weight || 0), 0) / weeklyCount).toFixed(1) : null;

  // State for forms
  const [weightInput, setWeightInput] = useState<string>('');
  const [requestInput, setRequestInput] = useState<string>('');
  const [requestCategory, setRequestCategory] = useState<string>('Demande de modification du programme');
  const [cheatMealName, setCheatMealName] = useState<string>('');
  const [cheatMealDesc, setCheatMealDesc] = useState<string>('');
  const [photosInput, setPhotosInput] = useState({ face: '', profil: '', dos: '' });
  
  // Check-in state
  const [includeWaist, setIncludeWaist] = useState(false);
  const [includeBodyFat, setIncludeBodyFat] = useState(false);
  const [checkInState, setCheckInState] = useState({
    waist: '',
    bodyFat: '',
    adherence: 100,
    notes: ''
  });

  const handleSaveWeight = () => {
    const w = parseFloat(weightInput);
    if (isNaN(w)) return;
    
    const newTracking = { ...trackingToday, weight: w };
    if (!getTrackingByDate(currentUser.id, today)) {
      addTracking(newTracking);
    } else {
      updateTracking(currentUser.id, today, newTracking);
    }
    
    closeModal();
    setWeightInput('');
  };

  const handleSaveRequest = () => {
    if (!requestInput.trim()) return;
    
    addChangeRequest({
      id: uuidv4(),
      clientId: currentUser.id,
      clientName: currentUser.name,
      date: today,
      field: requestCategory,
      requestMessage: requestInput,
      status: 'pending'
    });
    
    closeModal();
    setRequestInput('');
  };

  const handleSaveCheatMeal = () => {
    if (!cheatMealName.trim()) return;
    
    const newTracking = { ...trackingToday };
    const fm = newTracking.freeMeals || [];
    fm.push({ mealName: cheatMealName, description: cheatMealDesc });
    newTracking.freeMeals = fm;
    
    if (!getTrackingByDate(currentUser.id, today)) {
      addTracking(newTracking);
    } else {
      updateTracking(currentUser.id, today, newTracking);
    }
    
    closeModal();
    setCheatMealName('');
    setCheatMealDesc('');
    
    // Alerte Admin
    addChangeRequest({
      id: uuidv4(),
      clientId: currentUser.id,
      clientName: currentUser.name,
      date: today,
      field: 'Écart alimentaire',
      requestMessage: `${cheatMealName} ${cheatMealDesc ? '- ' + cheatMealDesc : ''}`,
      status: 'pending'
    });
  };

  // Base64 image handler
  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>, type: 'face' | 'profil' | 'dos') => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotosInput(prev => ({ ...prev, [type]: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSavePhotos = () => {
    const newTracking = { ...trackingToday };
    // Merge existing photos with new ones if they exist
    newTracking.photos = { ...newTracking.photos, ...photosInput };
    
    if (!getTrackingByDate(currentUser.id, today)) {
      addTracking(newTracking);
    } else {
      updateTracking(currentUser.id, today, newTracking);
    }
    
    closeModal();
    setPhotosInput({ face: '', profil: '', dos: '' });
  };

  const handleSaveCheckIn = () => {
    const avgW = weeklyAvg ? parseFloat(weeklyAvg) : (lastWeight || 0);
    
    addCheckIn({
      id: uuidv4(),
      clientId: currentUser.id,
      date: today,
      weight: avgW,
      waist: includeWaist ? (parseFloat(checkInState.waist) || 0) : undefined,
      bodyFat: includeBodyFat ? (parseFloat(checkInState.bodyFat) || 0) : undefined,
      adherence: checkInState.adherence,
      hunger: 5,
      energy: 5,
      sleep: 5,
      stress: 5,
      digestion: 5,
      notes: checkInState.notes
    });

    let note = `Poids moyen : ${avgW}kg (${weeklyCount} pesées).`;
    if (includeWaist) note += ` Tour de taille : ${checkInState.waist}cm.`;
    if (includeBodyFat) note += ` Masse grasse : ${checkInState.bodyFat}%.`;
    
    addChangeRequest({
      id: uuidv4(),
      clientId: currentUser.id,
      clientName: currentUser.name,
      date: today,
      field: 'Check-in validé',
      requestMessage: note,
      status: 'pending'
    });
    
    closeModal();
  };

  const activeRequestsCount = changeRequests?.filter(r => r.clientId === currentUser.id && r.status === 'pending').length || 0;
  
  // Is check-in done this week?
  const clientCheckins = checkIns?.filter(c => c.clientId === currentUser.id) || [];
  const hasCheckinThisWeek = clientCheckins.some(c => weekDates.includes(c.date));

  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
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

      {activeModal === 'request' && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
          <div className="bg-zinc-900 rounded-2xl p-6 max-w-md w-full border border-zinc-800">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-zinc-50">Demander un ajustement</h3>
              <button onClick={closeModal} className="text-zinc-400 hover:text-white"><X className="w-5 h-5" /></button>
            </div>
            <select value={requestCategory} onChange={(e) => setRequestCategory(e.target.value)} className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-3 text-white mb-4 focus:border-amber-500 focus:outline-none">
                <option value="Demande de modification du programme">Demande de modification du programme</option>
                <option value="Ajustement alimentaire">Ajustement alimentaire</option>
                <option value="Demande particulière">Demande particulière</option>
                <option value="Question">Question</option>
                <option value="Autre">Autre</option>
              </select>
              <textarea 
                value={requestInput}
                onChange={(e) => setRequestInput(e.target.value)}
                placeholder="Détaillez votre demande..."
                className="w-full h-32 bg-zinc-950 border border-zinc-800 rounded-lg p-3 text-white mb-4 focus:border-amber-500 focus:outline-none"
              ></textarea>
            <button onClick={handleSaveRequest} className="w-full bg-amber-500 text-zinc-950 font-bold py-3 rounded-lg hover:bg-amber-400">
              Envoyer la demande
            </button>
          </div>
        </div>
      )}

      {activeModal === 'cheat' && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
          <div className="bg-zinc-900 rounded-2xl p-6 max-w-md w-full border border-zinc-800">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-zinc-50">Mon extra</h3>
              <button onClick={closeModal} className="text-zinc-400 hover:text-white"><X className="w-5 h-5" /></button>
            </div>
            <input 
              type="text" 
              value={cheatMealName}
              onChange={(e) => setCheatMealName(e.target.value)}
              placeholder="Nom du repas (ex: Pizza)"
              className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-3 text-white mb-4 focus:border-purple-500 focus:outline-none"
            />
            <textarea 
              value={cheatMealDesc}
              onChange={(e) => setCheatMealDesc(e.target.value)}
              placeholder="Description (optionnel)"
              className="w-full h-24 bg-zinc-950 border border-zinc-800 rounded-lg p-3 text-white mb-4 focus:border-purple-500 focus:outline-none"
            ></textarea>
            <button onClick={handleSaveCheatMeal} className="w-full bg-purple-500 text-white font-bold py-3 rounded-lg hover:bg-purple-400">
              Valider
            </button>
          </div>
        </div>
      )}
      
      {activeModal === 'photos' && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
          <div className="bg-zinc-900 rounded-2xl p-6 max-w-md w-full border border-zinc-800">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-zinc-50">Photos de progression</h3>
              <button onClick={closeModal} className="text-zinc-400 hover:text-white"><X className="w-5 h-5" /></button>
            </div>
            <p className="text-sm text-zinc-400 mb-4">Ajoutez vos photos du jour (ou sélectionnez depuis votre galerie).</p>
            <div className="grid grid-cols-3 gap-3 mb-6">
              
              {/* Face */}
              <div className="flex flex-col items-center">
                <label className="text-sm text-zinc-400 mb-1">Face</label>
                <div className="w-full aspect-[3/4] bg-zinc-950 border border-dashed border-zinc-700 rounded-lg flex items-center justify-center relative overflow-hidden group cursor-pointer">
                  {photosInput.face ? (
                    <img src={photosInput.face} alt="Face" className="w-full h-full object-cover" />
                  ) : (
                    <Camera className="w-6 h-6 text-zinc-600" />
                  )}
                  <input type="file" accept="image/*" capture="environment" className="absolute inset-0 opacity-0 cursor-pointer" onChange={(e) => handlePhotoUpload(e, 'face')} />
                </div>
              </div>

              {/* Profil */}
              <div className="flex flex-col items-center">
                <label className="text-sm text-zinc-400 mb-1">Profil</label>
                <div className="w-full aspect-[3/4] bg-zinc-950 border border-dashed border-zinc-700 rounded-lg flex items-center justify-center relative overflow-hidden group cursor-pointer">
                  {photosInput.profil ? (
                    <img src={photosInput.profil} alt="Profil" className="w-full h-full object-cover" />
                  ) : (
                    <Camera className="w-6 h-6 text-zinc-600" />
                  )}
                  <input type="file" accept="image/*" capture="environment" className="absolute inset-0 opacity-0 cursor-pointer" onChange={(e) => handlePhotoUpload(e, 'profil')} />
                </div>
              </div>

              {/* Dos */}
              <div className="flex flex-col items-center">
                <label className="text-sm text-zinc-400 mb-1">Dos</label>
                <div className="w-full aspect-[3/4] bg-zinc-950 border border-dashed border-zinc-700 rounded-lg flex items-center justify-center relative overflow-hidden group cursor-pointer">
                  {photosInput.dos ? (
                    <img src={photosInput.dos} alt="Dos" className="w-full h-full object-cover" />
                  ) : (
                    <Camera className="w-6 h-6 text-zinc-600" />
                  )}
                  <input type="file" accept="image/*" capture="environment" className="absolute inset-0 opacity-0 cursor-pointer" onChange={(e) => handlePhotoUpload(e, 'dos')} />
                </div>
              </div>

            </div>
            <button onClick={handleSavePhotos} className="w-full bg-blue-500 text-white font-bold py-3 rounded-lg hover:bg-blue-400">
              Enregistrer la série
            </button>
          </div>
        </div>
      )}

      {activeModal === 'checkin' && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
          <div className="bg-zinc-900 rounded-2xl p-6 max-w-lg w-full border border-zinc-800 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold text-zinc-50">Check-in Hebdomadaire</h3>
              <button onClick={closeModal} className="text-zinc-400 hover:text-white"><X className="w-5 h-5" /></button>
            </div>
            
            <div className="bg-emerald-950/20 border border-emerald-900/50 rounded-xl p-4 mb-6">
              <h4 className="text-emerald-500 font-medium mb-1">Poids moyen de la semaine</h4>
              <p className="text-3xl font-bold text-zinc-50">{weeklyAvg || '--'} <span className="text-lg text-zinc-400">kg</span></p>
              <p className="text-xs text-zinc-500 mt-1">Calculé automatiquement à partir de vos {weeklyCount} pesées cette semaine.</p>
            </div>

            <div className="space-y-4 mb-6">
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm text-zinc-400">Tour de taille</label>
                <div className="flex items-center space-x-2">
                  <span className="text-xs text-zinc-500">{includeWaist ? 'Activé' : 'Désactivé'}</span>
                  <input type="checkbox" checked={includeWaist} onChange={(e) => setIncludeWaist(e.target.checked)} className="accent-emerald-500" />
                </div>
              </div>
              {includeWaist && (
                <input type="number" step="0.1" value={checkInState.waist} onChange={e => setCheckInState({...checkInState, waist: e.target.value})} className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-3 text-white mb-4 focus:border-emerald-500 focus:outline-none" placeholder="Ex: 85.5 cm" />
              )}

              <div className="flex items-center justify-between mb-2">
                <label className="text-sm text-zinc-400">Taux de masse grasse</label>
                <div className="flex items-center space-x-2">
                  <span className="text-xs text-zinc-500">{includeBodyFat ? 'Activé' : 'Désactivé'}</span>
                  <input type="checkbox" checked={includeBodyFat} onChange={(e) => setIncludeBodyFat(e.target.checked)} className="accent-emerald-500" />
                </div>
              </div>
              {includeBodyFat && (
                <input type="number" step="0.1" value={checkInState.bodyFat} onChange={e => setCheckInState({...checkInState, bodyFat: e.target.value})} className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-3 text-white mb-4 focus:border-emerald-500 focus:outline-none" placeholder="Ex: 14.5 %" />
              )}
              
              <div>
                <label className="block text-sm text-zinc-400 mb-1">Adhérence au plan (%)</label>
                <input type="range" min="0" max="100" value={checkInState.adherence} onChange={e => setCheckInState({...checkInState, adherence: parseInt(e.target.value)})} className="w-full accent-emerald-500" />
                <div className="text-right text-emerald-400 font-bold">{checkInState.adherence}%</div>
              </div>
              
              <div>
                <label className="block text-sm text-zinc-400 mb-1">Notes et ressentis (Optionnel)</label>
                <textarea value={checkInState.notes} onChange={e => setCheckInState({...checkInState, notes: e.target.value})} className="w-full h-24 bg-zinc-950 border border-zinc-800 rounded-lg p-3 text-white focus:border-emerald-500 focus:outline-none" placeholder="Comment s'est passée votre semaine ?"></textarea>
              </div>
            </div>

            <button onClick={handleSaveCheckIn} className="w-full bg-emerald-500 text-zinc-950 font-bold py-3 rounded-lg hover:bg-emerald-400">
              Valider le Check-in
            </button>
          </div>
        </div>
      )}
    </>
  );
};
