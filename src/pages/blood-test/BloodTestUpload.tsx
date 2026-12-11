import React, { useState, useRef } from 'react';
import { useAppContext } from '../../store/AppContext';
import { ArrowLeft, UploadCloud, Loader2, AlertTriangle } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import { BloodTest } from '../../types';

interface Props {
  onBack: () => void;
  onComplete: (testId: string) => void;
}

export const BloodTestUpload: React.FC<Props> = ({ onBack, onComplete }) => {
  const { addBloodTest } = useAppContext();
  const [isDragging, setIsDragging] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = async (file: File) => {
    if (!file) return;
    setError(null);
    
    // Check if image
    if (!file.type.startsWith('image/') && file.type !== 'application/pdf') {
      setError("Veuillez sélectionner une image ou un PDF de votre prise de sang.");
      return;
    }

    setIsAnalyzing(true);
    try {
      const base64Data = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
      
      const res = await fetch('/api/analyze-blood-test', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ imageBase64: base64Data }),
      });

      if (!res.ok) {
        throw new Error('Erreur API (Code ' + res.status + ')');
      }

      const data = await res.json();
      
      if (!data.markers || data.markers.length === 0) {
        throw new Error("Aucun marqueur n'a été détecté dans le document.");
      }

      const newTest: BloodTest = {
        id: uuidv4(),
        clientId: 'me', // Assuming current user
        date: data.date || new Date().toISOString().split('T')[0],
        markers: data.markers,
        synthesis: data.synthesis || [],
        suggestedSupplements: data.suggestedSupplements || []
      };

      addBloodTest(newTest);
      onComplete(newTest.id);

    } catch (err: any) {
      console.error('Erreur traitement doc:', err);
      setError(err.message || "Une erreur est survenue lors de l'analyse du document.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const onDragLeave = () => {
    setIsDragging(false);
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  return (
    <div className="space-y-6">
      <button 
        onClick={onBack}
        className="text-zinc-400 hover:text-zinc-50 flex items-center text-sm transition-colors"
      >
        <ArrowLeft className="w-4 h-4 mr-1" />
        Retour à la liste
      </button>

      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
        <h3 className="text-xl font-bold text-zinc-50 mb-6">Importer une analyse de sang</h3>
        
        {error && (
          <div className="mb-6 p-4 bg-red-950/30 border border-red-900/50 rounded-xl flex items-start text-red-500">
            <AlertTriangle className="w-5 h-5 mr-3 flex-shrink-0 mt-0.5" />
            <p className="text-sm">{error}</p>
          </div>
        )}

        <div 
          onDragOver={onDragOver}
          onDragLeave={onDragLeave}
          onDrop={onDrop}
          onClick={() => !isAnalyzing && fileInputRef.current?.click()}
          className={`
            border-2 border-dashed rounded-xl p-10 text-center transition-colors cursor-pointer
            ${isDragging ? 'border-emerald-500 bg-emerald-500/5' : 'border-zinc-700 hover:border-zinc-500 bg-zinc-950/50'}
            ${isAnalyzing ? 'opacity-50 cursor-not-allowed pointer-events-none' : ''}
          `}
        >
          <input 
            type="file" 
            ref={fileInputRef}
            className="hidden" 
            accept="image/*,application/pdf"
            onChange={(e) => e.target.files && handleFile(e.target.files[0])}
          />
          
          {isAnalyzing ? (
            <div className="flex flex-col items-center">
              <Loader2 className="w-10 h-10 text-emerald-500 animate-spin mb-4" />
              <p className="text-zinc-300 font-medium">Extraction par l'IA en cours...</p>
              <p className="text-zinc-500 text-sm mt-2">Lecture des marqueurs et de l'intervalle de référence</p>
            </div>
          ) : (
            <div className="flex flex-col items-center">
              <UploadCloud className={`w-10 h-10 mb-4 ${isDragging ? 'text-emerald-500' : 'text-zinc-500'}`} />
              <p className="text-zinc-300 font-medium mb-1">
                Cliquez ou glissez-déposez votre document
              </p>
              <p className="text-zinc-500 text-sm mb-4">
                Formats acceptés : PDF, Photo, Capture d'écran
              </p>
              <span className="bg-zinc-800 text-zinc-300 px-4 py-2 rounded-lg text-sm font-medium">
                Parcourir les fichiers
              </span>
            </div>
          )}
        </div>
        
        <div className="mt-6 bg-amber-950/20 p-4 rounded-xl border border-amber-900/30">
          <p className="text-sm text-amber-400/80 leading-relaxed text-center">
            <strong>Confidentialité :</strong> Ce document médical est traité de manière sécurisée et ne sera accessible qu'à vous (et votre coach si vous l'autorisez). L'IA extrait uniquement les valeurs pour vous aider dans votre suivi.
          </p>
        </div>
      </div>
    </div>
  );
};
