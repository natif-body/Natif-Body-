import React, { useState } from 'react';
import { useAppContext } from '../../store/AppContext';
import { ArrowLeft, Activity, Info, Plus, CheckCircle2, AlertTriangle, Send } from 'lucide-react';
import { BloodTest, Supplement, Notification } from '../../types';
import { v4 as uuidv4 } from 'uuid';

interface Props {
  testId: string;
  onBack: () => void;
}

export const BloodTestDetail: React.FC<Props> = ({ testId, onBack }) => {
  const { bloodTests, addSupplement, currentUser, settings, users, notifications } = useAppContext();
  const [showSupplements, setShowSupplements] = useState(false);
  const [addedSupplements, setAddedSupplements] = useState<Set<string>>(new Set());
  const [submittedToCoach, setSubmittedToCoach] = useState(false);

  const test = bloodTests.find(t => t.id === testId);

  if (!test) return null;

  const getStatusColor = (status: string) => {
    switch(status.toLowerCase()) {
      case 'dans la norme': return 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20';
      case 'bas': return 'text-blue-400 bg-blue-400/10 border-blue-400/20';
      case 'haut': return 'text-amber-400 bg-amber-400/10 border-amber-400/20';
      case 'à surveiller': return 'text-orange-400 bg-orange-400/10 border-orange-400/20';
      default: return 'text-zinc-400 bg-zinc-800 border-zinc-700';
    }
  };

  const handleAddSupplement = (suppName: string) => {
    const newSupp: Supplement = {
      id: uuidv4(),
      name: suppName,
      dose: "À définir",
      kcal: 0,
      active: true,
      startDate: new Date().toISOString().split('T')[0]
    };
    addSupplement(newSupp);
    setAddedSupplements(prev => new Set(prev).add(suppName));
  };

  const handleSubmitToCoach = () => {
    // In a real app, this would create a ChangeRequest or Notification for the coach.
    // We just simulate it here.
    setSubmittedToCoach(true);
  };

  const hasCoach = currentUser.coachId || settings.permissionMode === 'locked';

  return (
    <div className="space-y-6">
      <button 
        onClick={onBack}
        className="text-zinc-400 hover:text-zinc-50 flex items-center text-sm transition-colors"
      >
        <ArrowLeft className="w-4 h-4 mr-1" />
        Retour
      </button>

      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
        <h3 className="text-xl font-bold text-zinc-50 mb-1">Mon bilan biologique</h3>
        <p className="text-zinc-400 text-sm mb-6">Analyse du {test.date || 'Date inconnue'}</p>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
          {test.markers.map((marker, idx) => (
            <div key={idx} className="bg-zinc-950 p-4 rounded-xl border border-zinc-800/50">
              <h4 className="text-zinc-300 font-medium text-sm mb-2">{marker.name}</h4>
              <div className="flex items-baseline space-x-2 mb-2">
                <span className="text-2xl font-bold text-zinc-50">{marker.value}</span>
                <span className="text-zinc-500 text-sm">{marker.unit}</span>
              </div>
              <div className="flex justify-between items-center mt-3">
                <span className={`text-xs px-2 py-1 rounded-md border ${getStatusColor(marker.status)} capitalize`}>
                  {marker.status}
                </span>
                {(marker.minRange || marker.maxRange) && (
                  <span className="text-xs text-zinc-600">
                    Réf: {marker.minRange || '?'} - {marker.maxRange || '?'}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>

        {test.synthesis && test.synthesis.length > 0 && (
          <div className="mb-8">
            <h4 className="text-lg font-bold text-zinc-50 mb-4">Points à discuter</h4>
            <ul className="space-y-3">
              {test.synthesis.map((point, idx) => (
                <li key={idx} className="flex items-start bg-zinc-800/50 p-3 rounded-lg">
                  <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                  <span className="text-zinc-300 text-sm leading-relaxed">{point}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="bg-zinc-950 p-5 rounded-xl border border-zinc-800">
          <div className="flex justify-between items-center mb-4">
            <h4 className="text-zinc-50 font-medium flex items-center">
              <Info className="w-5 h-5 mr-2 text-zinc-400" />
              Compléments potentiellement pertinents
            </h4>
            <button
              onClick={() => setShowSupplements(!showSupplements)}
              className="text-emerald-500 text-sm font-medium hover:text-emerald-400"
            >
              {showSupplements ? 'Masquer' : 'Voir les suggestions'}
            </button>
          </div>

          {showSupplements && (
            <div className="space-y-4 animate-in fade-in slide-in-from-top-2">
              {test.suggestedSupplements.length > 0 ? (
                test.suggestedSupplements.map((supp, idx) => (
                  <div key={idx} className="bg-zinc-900 border border-zinc-800 p-4 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h5 className="font-medium text-zinc-100 mb-1">{supp.name}</h5>
                      <p className="text-sm text-zinc-400 leading-relaxed">{supp.reason}</p>
                    </div>
                    <div className="flex flex-shrink-0 gap-2">
                      {addedSupplements.has(supp.name) ? (
                        <span className="flex items-center text-emerald-500 text-sm font-medium bg-emerald-500/10 px-3 py-2 rounded-lg border border-emerald-500/20">
                          <CheckCircle2 className="w-4 h-4 mr-1.5" />
                          Ajouté
                        </span>
                      ) : (
                        <button 
                          onClick={() => handleAddSupplement(supp.name)}
                          className="flex items-center text-zinc-300 hover:text-emerald-500 bg-zinc-800 hover:bg-zinc-800/80 px-3 py-2 rounded-lg text-sm font-medium border border-zinc-700 transition-colors"
                        >
                          <Plus className="w-4 h-4 mr-1.5" />
                          Ajouter au plan
                        </button>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-zinc-400 text-sm">Aucun complément spécifiquement suggéré pour ce bilan.</p>
              )}
              
              {hasCoach && (
                <div className="pt-4 flex justify-end">
                  <button 
                    onClick={handleSubmitToCoach}
                    disabled={submittedToCoach}
                    className={`flex items-center px-4 py-2 rounded-xl text-sm font-medium transition-colors ${submittedToCoach ? 'bg-emerald-500/20 text-emerald-500 border border-emerald-500/30' : 'bg-blue-600 text-white hover:bg-blue-500'}`}
                  >
                    {submittedToCoach ? (
                      <>
                        <CheckCircle2 className="w-4 h-4 mr-2" />
                        Soumis au coach
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4 mr-2" />
                        Soumettre au coach pour validation
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="mt-8 bg-amber-950/20 p-4 rounded-xl border border-amber-900/30 flex items-start space-x-3">
          <AlertTriangle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
          <div className="text-sm text-amber-400/90 leading-relaxed">
            <strong className="block mb-1 text-amber-500">Avis médical recommandé</strong>
            L’application ne diagnostique aucune maladie et ne remplace pas un médecin. Ne démarrez pas de traitement ou de supplémentation risquée sans l'avis d'un professionnel de santé, surtout si des anomalies importantes sont signalées.
          </div>
        </div>
      </div>
    </div>
  );
};
