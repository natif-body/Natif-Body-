import re

content = """import React, { useState, useRef, useEffect } from 'react';
import { useAppContext } from '../store/AppContext';
import { Package, UtensilsCrossed, Search, Plus, Mic, Camera, Loader2, CheckCircle2, X } from 'lucide-react';
import { Food, PrepMyMeal } from '../types';
import { v4 as uuidv4 } from 'uuid';

export const BaseAliments: React.FC = () => {
  const { foods, prepMyMeals, addFood, addPrepMyMeal } = useAppContext();
  const [tab, setTab] = useState<'foods' | 'pmm'>('foods');
  const [search, setSearch] = useState('');
  
  // Modals state
  const [showAddModal, setShowAddModal] = useState(false);
  const [showScanModal, setShowScanModal] = useState(false);
  const [showVoiceModal, setShowVoiceModal] = useState(false);
  
  // States for actions
  const [isScanning, setIsScanning] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isAnalyzingVoice, setIsAnalyzingVoice] = useState(false);
  const [isSearchingDB, setIsSearchingDB] = useState(false);
  
  const [newItem, setNewItem] = useState({
    name: '',
    kcal: 0,
    protein: 0,
    carbs: 0,
    fat: 0,
    unit: '100g'
  });

  const [suggestions, setSuggestions] = useState<any[]>([]);
  const searchTimeout = useRef<any>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const handleNameChange = (val: string) => {
    setNewItem(prev => ({ ...prev, name: val }));
    
    if (searchTimeout.current) clearTimeout(searchTimeout.current);
    
    if (val.length > 2) {
      searchTimeout.current = setTimeout(async () => {
        setIsSearchingDB(true);
        try {
          const res = await fetch('/api/search-food-autocomplete', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ query: val })
          });
          const data = await res.json();
          if (data.suggestions) {
            setSuggestions(data.suggestions);
          }
        } catch (e) {
          console.error(e);
        } finally {
          setIsSearchingDB(false);
        }
      }, 500);
    } else {
      setSuggestions([]);
    }
  };

  const selectSuggestion = (sugg: any) => {
    setNewItem({
      name: sugg.name,
      kcal: sugg.kcal,
      protein: sugg.protein,
      carbs: sugg.carbs,
      fat: sugg.fat,
      unit: sugg.unit || '100g'
    });
    setSuggestions([]);
  };

  const filteredFoods = foods.filter(f => f.name.toLowerCase().includes(search.toLowerCase()));
  const filteredPmms = prepMyMeals.filter(p => p.name.toLowerCase().includes(search.toLowerCase()));

  const handleAddItem = () => {
    if (tab === 'foods') {
      addFood({
        id: `f_${uuidv4()}`,
        name: newItem.name,
        kcal: newItem.kcal,
        protein: newItem.protein,
        carbs: newItem.carbs,
        fat: newItem.fat,
        unit: newItem.unit as any
      });
    } else {
      addPrepMyMeal({
        id: `pmm_${uuidv4()}`,
        name: newItem.name,
        kcal: newItem.kcal,
        protein: newItem.protein,
        carbs: newItem.carbs,
        fat: newItem.fat,
        ranking: newItem.unit
      });
    }
    setShowAddModal(false);
    resetNewItem();
  };

  const resetNewItem = () => {
    setNewItem({ name: '', kcal: 0, protein: 0, carbs: 0, fat: 0, unit: '100g' });
    setSuggestions([]);
  };

  const handlePhotoCapture = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsScanning(true);
    const reader = new FileReader();
    reader.onload = async (event) => {
      const base64 = event.target?.result as string;
      try {
        const res = await fetch('/api/analyze-food-image', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ imageBase64: base64 })
        });
        const data = await res.json();
        if (data.food) {
          setNewItem({
            name: data.food.name || '',
            kcal: data.food.kcal || 0,
            protein: data.food.protein || 0,
            carbs: data.food.carbs || 0,
            fat: data.food.fat || 0,
            unit: data.food.unit || '1 portion'
          });
          setShowScanModal(false);
          setShowAddModal(true); // Open manual add to confirm
        }
      } catch (err) {
        console.error(err);
        alert("Erreur lors de l'analyse de l'image.");
      } finally {
        setIsScanning(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const startVoiceRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        setIsAnalyzingVoice(true);
        
        const reader = new FileReader();
        reader.onloadend = async () => {
          const base64Audio = reader.result as string;
          try {
            const res = await fetch('/api/parse-food-audio', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ audioBase64: base64Audio })
            });
            const data = await res.json();
            
            if (data.foods && Array.isArray(data.foods)) {
              data.foods.forEach((f: any) => {
                if (tab === 'foods') {
                  addFood({
                    id: `f_${uuidv4()}`,
                    name: f.name,
                    kcal: f.kcal,
                    protein: f.protein,
                    carbs: f.carbs,
                    fat: f.fat,
                    unit: f.unit || '100g'
                  });
                } else {
                  addPrepMyMeal({
                    id: `pmm_${uuidv4()}`,
                    name: f.name,
                    kcal: f.kcal,
                    protein: f.protein,
                    carbs: f.carbs,
                    fat: f.fat,
                    ranking: f.unit || 'Standard'
                  });
                }
              });
              alert(`${data.foods.length} aliment(s) ajouté(s) avec succès !`);
            }
          } catch (e) {
            console.error(e);
            alert("Erreur lors de l'analyse vocale.");
          } finally {
            setIsAnalyzingVoice(false);
            setShowVoiceModal(false);
          }
        };
        reader.readAsDataURL(audioBlob);
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (err) {
      console.error(err);
      alert("Accès au microphone refusé ou indisponible.");
    }
  };

  const stopVoiceRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-zinc-50">Base de Données ({tab === 'foods' ? 'Aliments' : 'Prep My Meal'})</h2>
          <p className="text-zinc-400 mt-1">Recherche intelligente par IA, scan visuel ou dictée vocale.</p>
        </div>
        
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center space-x-2 bg-zinc-900 p-1 rounded-xl shadow-sm border border-zinc-800">
            <button
              onClick={() => setTab('foods')}
              className={`flex items-center px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                tab === 'foods' ? 'bg-zinc-100 text-zinc-900' : 'text-zinc-400 hover:bg-zinc-800'
              }`}
            >
              <Package className="w-4 h-4 mr-2" />
              Aliments
            </button>
            <button
              onClick={() => setTab('pmm')}
              className={`flex items-center px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                tab === 'pmm' ? 'bg-zinc-100 text-zinc-900' : 'text-zinc-400 hover:bg-zinc-800'
              }`}
            >
              <UtensilsCrossed className="w-4 h-4 mr-2" />
              Prep My Meal
            </button>
          </div>
          
          <button 
            onClick={() => setShowVoiceModal(true)}
            className="p-2 bg-purple-500/10 text-purple-400 hover:bg-purple-500/20 rounded-xl transition-colors shadow-sm"
            title="Ajout par dictée vocale intelligente"
          >
            <Mic className="w-5 h-5" />
          </button>
          
          <button 
            onClick={() => setShowScanModal(true)}
            className="p-2 bg-blue-500/10 text-blue-400 hover:bg-blue-500/20 rounded-xl transition-colors shadow-sm"
            title="Scanner la nourriture (Photo)"
          >
            <Camera className="w-5 h-5" />
          </button>

          <button 
            onClick={() => { resetNewItem(); setShowAddModal(true); }}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-medium rounded-xl transition-colors flex items-center shadow-sm"
          >
            <Plus className="w-4 h-4 mr-2" />
            Ajouter Manuel / Recherche
          </button>
        </div>
      </div>

      <div className="bg-zinc-900 rounded-2xl shadow-sm border border-zinc-800 overflow-hidden">
        <div className="p-4 border-b border-zinc-800 flex items-center">
          <Search className="w-5 h-5 text-zinc-500 mr-3" />
          <input 
            type="text"
            placeholder={`Rechercher un ${tab === 'foods' ? 'aliment' : 'plat'} existant dans MA base...`}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="bg-transparent border-none focus:ring-0 text-zinc-100 placeholder-zinc-500 flex-1 outline-none text-sm"
          />
        </div>
        {tab === 'foods' ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-zinc-950 text-zinc-400 font-medium">
                <tr>
                  <th className="px-6 py-4">Aliment</th>
                  <th className="px-6 py-4">Kcal</th>
                  <th className="px-6 py-4">Protéines</th>
                  <th className="px-6 py-4">Glucides</th>
                  <th className="px-6 py-4">Lipides</th>
                  <th className="px-6 py-4">Unité</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800">
                {filteredFoods.length > 0 ? filteredFoods.map(f => (
                  <tr key={f.id} className="hover:bg-zinc-950">
                    <td className="px-6 py-4 font-medium text-zinc-50">{f.name}</td>
                    <td className="px-6 py-4">{f.kcal}</td>
                    <td className="px-6 py-4">{f.protein}g</td>
                    <td className="px-6 py-4">{f.carbs}g</td>
                    <td className="px-6 py-4">{f.fat}g</td>
                    <td className="px-6 py-4 text-zinc-400">{f.unit}</td>
                  </tr>
                )) : (
                  <tr><td colSpan={6} className="px-6 py-8 text-center text-zinc-500">Aucun aliment trouvé. Utilisez les outils IA pour en ajouter !</td></tr>
                )}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-zinc-950 text-zinc-400 font-medium">
                <tr>
                  <th className="px-6 py-4">Plat PMM</th>
                  <th className="px-6 py-4">Kcal</th>
                  <th className="px-6 py-4">Protéines</th>
                  <th className="px-6 py-4">Glucides</th>
                  <th className="px-6 py-4">Lipides</th>
                  <th className="px-6 py-4">Usage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800">
                {filteredPmms.length > 0 ? filteredPmms.map(p => (
                  <tr key={p.id} className="hover:bg-zinc-950">
                    <td className="px-6 py-4 font-medium text-zinc-50">{p.name}</td>
                    <td className="px-6 py-4">{p.kcal}</td>
                    <td className="px-6 py-4">{p.protein}g</td>
                    <td className="px-6 py-4">{p.carbs}g</td>
                    <td className="px-6 py-4">{p.fat}g</td>
                    <td className="px-6 py-4 text-zinc-400">{p.ranking}</td>
                  </tr>
                )) : (
                  <tr><td colSpan={6} className="px-6 py-8 text-center text-zinc-500">Aucun plat Prep My Meal trouvé.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50">
          <div className="bg-zinc-900 rounded-2xl p-6 w-full max-w-md border border-zinc-800 overflow-visible">
            <h3 className="text-xl font-bold text-zinc-50 mb-6">Ajouter un {tab === 'foods' ? 'aliment' : 'plat Prep My Meal'}</h3>
            <div className="space-y-4">
              <div className="relative">
                <label className="block text-sm font-medium text-zinc-400 mb-1">Nom (Recherche IA)</label>
                <div className="relative">
                  <input 
                    type="text" 
                    value={newItem.name} 
                    onChange={e => handleNameChange(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2 pl-3 pr-10 text-zinc-50 focus:ring-emerald-500 focus:border-emerald-500"
                    placeholder="Tapez un aliment pour chercher ses macros..."
                    autoComplete="off"
                  />
                  {isSearchingDB && (
                    <div className="absolute right-3 top-2.5">
                      <Loader2 className="w-5 h-5 text-emerald-500 animate-spin" />
                    </div>
                  )}
                </div>
                {suggestions.length > 0 && (
                  <div className="absolute z-10 w-full mt-1 bg-zinc-800 border border-zinc-700 rounded-lg shadow-xl overflow-hidden">
                    <div className="px-3 py-2 bg-zinc-900/50 text-xs font-bold text-zinc-400 uppercase tracking-wider border-b border-zinc-700">
                      Suggestions IA (≈ 100g)
                    </div>
                    {suggestions.map((s, idx) => (
                      <div 
                        key={idx} 
                        className="px-4 py-3 text-sm text-zinc-300 hover:bg-zinc-700 cursor-pointer flex justify-between items-center border-b border-zinc-700/50 last:border-0"
                        onClick={() => selectSuggestion(s)}
                      >
                        <span className="font-medium">{s.name}</span>
                        <span className="text-xs text-zinc-500">{s.kcal} kcal | {s.protein}g P</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-zinc-400 mb-1">Kcal</label>
                  <input type="number" value={newItem.kcal} onChange={e => setNewItem({...newItem, kcal: Number(e.target.value)})} className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2 text-zinc-50" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-zinc-400 mb-1">Protéines (g)</label>
                  <input type="number" value={newItem.protein} onChange={e => setNewItem({...newItem, protein: Number(e.target.value)})} className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2 text-zinc-50" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-zinc-400 mb-1">Glucides (g)</label>
                  <input type="number" value={newItem.carbs} onChange={e => setNewItem({...newItem, carbs: Number(e.target.value)})} className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2 text-zinc-50" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-zinc-400 mb-1">Lipides (g)</label>
                  <input type="number" value={newItem.fat} onChange={e => setNewItem({...newItem, fat: Number(e.target.value)})} className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2 text-zinc-50" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-zinc-400 mb-1">{tab === 'foods' ? 'Unité (ex: 100g, 1 portion)' : 'Usage (ex: Top Tier)'}</label>
                <input 
                  type="text" 
                  value={newItem.unit} 
                  onChange={e => setNewItem({...newItem, unit: e.target.value})}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2 text-zinc-50"
                  placeholder={tab === 'foods' ? '100g' : 'Top Tier'}
                />
              </div>
            </div>
            <div className="flex justify-end space-x-3 mt-8">
              <button onClick={() => setShowAddModal(false)} className="px-4 py-2 text-zinc-400 hover:text-zinc-50 transition-colors">Annuler</button>
              <button onClick={handleAddItem} className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-500 transition-colors">Enregistrer</button>
            </div>
          </div>
        </div>
      )}

      {/* Camera / Image Scan Modal */}
      {showScanModal && (
        <div className="fixed inset-0 bg-black/90 flex items-center justify-center p-4 z-50">
          <div className="bg-zinc-900 rounded-2xl p-8 w-full max-w-sm border border-zinc-800 text-center relative">
            <button onClick={() => setShowScanModal(false)} className="absolute top-4 right-4 text-zinc-500 hover:text-zinc-300">
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-xl font-bold text-zinc-50 mb-2">Scanner la nourriture</h3>
            <p className="text-zinc-400 text-sm mb-6">Prenez en photo un plat ou un produit pour en estimer les macros.</p>
            
            <input 
              type="file" 
              accept="image/*" 
              capture="environment" 
              className="hidden" 
              ref={fileInputRef}
              onChange={handlePhotoCapture}
            />

            <div 
              onClick={() => !isScanning && fileInputRef.current?.click()}
              className={`w-full h-48 bg-zinc-950 rounded-xl border-2 border-dashed ${isScanning ? 'border-emerald-500' : 'border-zinc-700 hover:border-blue-500 cursor-pointer'} flex flex-col items-center justify-center relative overflow-hidden mb-6 transition-colors`}
            >
              {isScanning ? (
                <>
                  <Loader2 className="w-10 h-10 text-emerald-500 animate-spin mb-3" />
                  <p className="text-emerald-500 font-medium text-sm animate-pulse">Analyse de l'image par l'IA...</p>
                </>
              ) : (
                <>
                  <Camera className="w-12 h-12 text-zinc-500 mb-3" />
                  <p className="text-zinc-400 font-medium text-sm">Cliquez pour prendre une photo</p>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Voice Modal */}
      {showVoiceModal && (
        <div className="fixed inset-0 bg-black/90 flex items-center justify-center p-4 z-50">
          <div className="bg-zinc-900 rounded-2xl p-8 w-full max-w-md border border-zinc-800 text-center relative">
            <button onClick={() => { stopVoiceRecording(); setShowVoiceModal(false); }} className="absolute top-4 right-4 text-zinc-500 hover:text-zinc-300">
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-xl font-bold text-zinc-50 mb-2">Dictée IA Intelligente</h3>
            <p className="text-zinc-400 text-sm mb-8">
              Nommez simplement vos aliments. L'IA va deviner leurs macronutriments et les ajouter aux 
              <span className="font-bold text-zinc-200"> {tab === 'foods' ? 'Aliments' : 'Plats Prep My Meal'}</span>.
            </p>
            
            <div className="flex flex-col items-center justify-center mb-8">
              <button 
                onMouseDown={startVoiceRecording}
                onMouseUp={stopVoiceRecording}
                onTouchStart={startVoiceRecording}
                onTouchEnd={stopVoiceRecording}
                className={`w-28 h-28 rounded-full flex items-center justify-center transition-all ${
                  isRecording 
                    ? 'bg-red-500/20 text-red-500 border-4 border-red-500 animate-pulse scale-110' 
                    : isAnalyzingVoice
                      ? 'bg-purple-500/20 text-purple-500 border-4 border-purple-500'
                      : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700 border-4 border-transparent shadow-lg'
                }`}
              >
                {isAnalyzingVoice ? <Loader2 className="w-12 h-12 animate-spin" /> : <Mic className="w-12 h-12" />}
              </button>
              
              <div className="mt-6 h-6">
                {isRecording && <p className="text-red-400 font-medium animate-pulse">Relâchez pour terminer...</p>}
                {isAnalyzingVoice && <p className="text-purple-400 font-medium animate-pulse">L'IA analyse votre demande...</p>}
                {!isRecording && !isAnalyzingVoice && <p className="text-zinc-500 font-medium">Maintenez le bouton enfoncé pour parler</p>}
              </div>
            </div>

            <div className="bg-zinc-950 p-4 rounded-xl text-left border border-zinc-800">
              <p className="text-xs text-zinc-500 mb-2 font-bold uppercase tracking-wider">Ce que vous pouvez dire :</p>
              <p className="text-sm text-zinc-300 italic mb-2">"Je veux ajouter un œuf dur et un steak haché 5%."</p>
              <p className="text-xs text-emerald-500 font-medium flex items-center">
                <CheckCircle2 className="w-3 h-3 mr-1" />
                L'IA va automatiquement trouver les calories, protéines, glucides et lipides pour vous.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
"""

with open('src/pages/BaseAliments.tsx', 'w') as f:
    f.write(content)
