import React, { useState, useEffect, useRef } from 'react';
import { useAppContext } from '../store/AppContext';
import { BilanDeFormeData, User } from '../types';
import { 
  ChevronLeft, ArrowRight, CheckCircle2, AlertTriangle, 
  Calendar, Clock, Heart, Sparkles, User as UserIcon, 
  Dumbbell, Shield, Send, Check, Edit3, MapPin, Phone, Mail, Briefcase, Loader2,
  Moon, Droplets, Cigarette, Utensils, Target, Activity, KeyRound, LogIn
} from 'lucide-react';

interface Props {
  onComplete: () => void;
  onCancel: () => void;
  onDirectLogin?: (user: User) => void;
}

export const BilanDeFormeWizard: React.FC<Props> = ({ onComplete, onCancel, onDirectLogin }) => {
  const { registerFromBilan } = useAppContext();
  const [step, setStep] = useState(1);
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const totalSteps = 17;

  // --- State for all steps ---
  const [conditionPhysique, setConditionPhysique] = useState<'Mauvaise' | 'Moyenne' | 'Excellente' | ''>('');
  const [ressentis, setRessentis] = useState<string[]>([]);
  const [dureeSituation, setDureeSituation] = useState('');
  const [aucuneContrainte, setAucuneContrainte] = useState(true);
  const [contraintesPhysiquesDetails, setContraintesPhysiquesDetails] = useState('');
  
  // Mode de vie & Habitudes
  const [sommeil, setSommeil] = useState('7h - 8h (Réparateur)');
  const [stress, setStress] = useState<number>(5);
  const [eauParJour, setEauParJour] = useState('1,5L à 2L');
  const [tabac, setTabac] = useState('Tous les jours');
  const [alimentationType, setAlimentationType] = useState('Désordonnée');
  const [alimentationContraintes, setAlimentationContraintes] = useState('Aucune');
  const [activitePhysiqueNiveau, setActivitePhysiqueNiveau] = useState('Léger');
  const [activitePhysiqueDetails, setActivitePhysiqueDetails] = useState('Vélo et marche');

  const [declic, setDeclic] = useState('');
  const [resultatsRecherches, setResultatsRecherches] = useState<string[]>([]);
  const [objectifPrioritaire, setObjectifPrioritaire] = useState('');
  const [premiersResultatsDelai, setPremiersResultatsDelai] = useState('');
  const [impactAttendu, setImpactAttendu] = useState('');
  const [importancePersonnelle, setImportancePersonnelle] = useState('');
  const [tempsPenseeReprise, setTempsPenseeReprise] = useState('Quelques mois');
  const [determination, setDetermination] = useState<number>(8);
  const [frequenceHebdo, setFrequenceHebdo] = useState<number>(3);
  
  // Disponibilités: Jours x Créneaux
  const joursSemaine = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];
  const creneauxHoraires = ['Matin', 'Midi', 'Après-midi', 'Soir'];
  const [disponibilites, setDisponibilites] = useState<{ [jour: string]: string[] }>({
    'Lundi': ['Soir'],
    'Mercredi': ['Soir'],
    'Vendredi': ['Soir']
  });

  const [encouragement, setEncouragement] = useState('');
  const [demarrage, setDemarrage] = useState<'Aujourd’hui' | 'La semaine prochaine' | ''>('La semaine prochaine');
  
  // Coordonnées & Profil
  const [nom, setNom] = useState('');
  const [prenom, setPrenom] = useState('');
  const [sexe, setSexe] = useState<'Homme' | 'Femme' | ''>('');
  const [dateNaissance, setDateNaissance] = useState('');
  const [telephone, setTelephone] = useState('');
  const [meilleurHoraireContact, setMeilleurHoraireContact] = useState('');
  const [email, setEmail] = useState('');
  const [profession, setProfession] = useState('');
  const [adressePostale, setAdressePostale] = useState('');
  const [addressSuggestions, setAddressSuggestions] = useState<string[]>([]);
  const [isLoadingAddress, setIsLoadingAddress] = useState(false);
  const [showAddressDropdown, setShowAddressDropdown] = useState(false);
  const addressContainerRef = useRef<HTMLDivElement>(null);

  const [isSubmitted, setIsSubmitted] = useState(false);
  const [createdAccount, setCreatedAccount] = useState<User | null>(null);

  // Address search query with debouncing
  useEffect(() => {
    if (adressePostale.trim().length < 3) {
      setAddressSuggestions([]);
      return;
    }

    const timer = setTimeout(async () => {
      setIsLoadingAddress(true);
      try {
        const res = await fetch(
          `https://api-adresse.data.gouv.fr/search/?q=${encodeURIComponent(adressePostale)}&limit=5`
        );
        if (res.ok) {
          const json = await res.json();
          const labels: string[] = (json.features || []).map((f: any) => f.properties?.label).filter(Boolean);
          setAddressSuggestions(labels);
        }
      } catch (err) {
        console.error('Erreur autocomplétion adresse:', err);
      } finally {
        setIsLoadingAddress(false);
      }
    }, 280);

    return () => clearTimeout(timer);
  }, [adressePostale]);

  // Click outside to close address dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (addressContainerRef.current && !addressContainerRef.current.contains(event.target as Node)) {
        setShowAddressDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Available options
  const ressentisOptions = [
    { id: 'Vite essoufflé', label: 'Vite essoufflé(e)' },
    { id: 'Mauvais sommeil', label: 'Mauvais sommeil / Réveils nocturnes' },
    { id: 'Prise de poids et de gras', label: 'Prise de poids et de masse grasse' },
    { id: 'Mauvaise apparence', label: 'Insatisfaction de mon apparence physique' },
    { id: 'Baisse de moral', label: 'Baisse de moral / Manque d’entrain' },
    { id: 'Stress', label: 'Stress et charge mentale élevés' },
    { id: 'Problèmes de santé', label: 'Problèmes de santé ou alertes médicales' },
    { id: 'Fatigue physique', label: 'Fatigue physique persistante' },
  ];

  const resultatsOptions = [
    'Augmenter mon énergie et ma vitalité',
    'Perdre du poids, du gras ou mincir',
    'Améliorer mon souffle et mon cœur',
    'Me muscler, me dessiner ou être plus fort',
    'Faire baisser ma fatigue',
    'Tonifier, raffermir ou sculpter mon corps',
    'Augmenter mon endurance',
    'Me transformer physiquement',
    'Effectuer une préparation physique pour un autre sport',
    'Travailler ma posture et ma musculature profonde',
    'Me dépenser et prendre du plaisir',
    'Prendre soin de moi dans une démarche de sport, santé et bien-être',
    'Retrouver confiance en moi',
    'Prévenir le stress et la pression professionnelle'
  ];

  const premiersResultatsOptions = [
    'D’ici 2 à 4 semaines',
    'D’ici 1 à 2 mois',
    'D’ici 3 mois',
    'D’ici 6 mois',
    'D’ici 1 an',
    'Dès que possible'
  ];

  const handleToggleCreneau = (jour: string, creneau: string) => {
    setDisponibilites(prev => {
      const current = prev[jour] || [];
      const exists = current.includes(creneau);
      const updated = exists ? current.filter(c => c !== creneau) : [...current, creneau];
      return {
        ...prev,
        [jour]: updated
      };
    });
  };

  const validateStep = () => {
    switch(step) {
      case 1: return conditionPhysique !== '';
      case 2: return ressentis.length > 0;
      case 3: return dureeSituation.trim().length > 0;
      case 4: return aucuneContrainte || contraintesPhysiquesDetails.trim().length > 0;
      case 5: return declic.trim().length > 0;
      case 6: return resultatsRecherches.length > 0;
      case 7: return objectifPrioritaire !== '';
      case 8: return premiersResultatsDelai !== '';
      case 9: return impactAttendu.trim().length > 0;
      case 10: return importancePersonnelle.trim().length > 0;
      case 11: return tempsPenseeReprise.trim().length > 0;
      case 12: return frequenceHebdo >= 1 && frequenceHebdo <= 7;
      case 13: return Object.values(disponibilites).some((creneaux: any) => Array.isArray(creneaux) && creneaux.length > 0);
      case 14: return encouragement.trim().length > 0;
      case 15: return demarrage !== '';
      case 16: return prenom.trim().length > 0 && telephone.trim().length > 0 && email.includes('@') && password.length >= 6;
      case 17: return true;
      default: return true;
    }
  };

  const handleNext = () => {
    if (step === 6) {
      // If priority objective is not among selected results, reset or default
      if (!resultatsRecherches.includes(objectifPrioritaire)) {
        setObjectifPrioritaire(resultatsRecherches[0] || '');
      }
    }
    if (step < totalSteps) {
      setStep(step + 1);
    } else if (step === totalSteps) {
      handleSubmitBilan();
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
    } else {
      onCancel();
    }
  };

  const handleSubmitBilan = async () => {
    let computedAge: number | undefined = undefined;
    if (dateNaissance) {
      const dob = new Date(dateNaissance);
      if (!Number.isNaN(dob.getTime())) {
        const today = new Date();
        let years = today.getFullYear() - dob.getFullYear();
        const m = today.getMonth() - dob.getMonth();
        if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) {
          years--;
        }
        if (years > 10 && years < 110) computedAge = years;
      }
    }

    const data: BilanDeFormeData = {
      conditionPhysique: conditionPhysique as any,
      ressentis,
      dureeSituation,
      aucuneContrainte,
      contraintesPhysiquesDetails,
      sommeil,
      stress,
      eauParJour,
      tabac,
      alimentationType,
      alimentationContraintes,
      activitePhysiqueNiveau,
      activitePhysiqueDetails,
      determination,
      declic,
      resultatsRecherches,
      objectifPrioritaire,
      premiersResultatsDelai,
      impactAttendu,
      importancePersonnelle,
      tempsPenseeReprise,
      frequenceHebdo,
      disponibilites,
      encouragement,
      demarrage: demarrage as any,
      nom,
      prenom,
      sexe: sexe || undefined,
      dateNaissance: dateNaissance || undefined,
      age: computedAge,
      telephone,
      meilleurHoraireContact,
      email,
      profession,
      adressePostale
    };

    setSubmitting(true);
    setSubmitError('');
    try {
      const user = await registerFromBilan(data, password);
      setCreatedAccount(user);
      setIsSubmitted(true);
    } catch (err: any) {
      setSubmitError(err.message || "L'envoi a échoué, réessaie.");
    } finally {
      setSubmitting(false);
    }
  };

  const getProgress = () => {
    return Math.round((step / totalSteps) * 100);
  };

  if (isSubmitted) {
    return (
      <div className="fixed inset-0 bg-zinc-950 z-50 flex flex-col items-center justify-center p-6 text-center animate-in fade-in duration-500 font-sans overflow-y-auto">
        <div className="w-20 h-20 bg-emerald-500/10 border-2 border-emerald-500/30 rounded-3xl mx-auto flex items-center justify-center mb-5 shadow-[0_0_50px_rgba(16,185,129,0.25)]">
          <CheckCircle2 className="w-10 h-10 text-emerald-400" />
        </div>
        
        <h2 className="text-3xl md:text-4xl font-black text-white tracking-tight mb-3">
          Ton espace Natif Body est créé !
        </h2>
        
        <div className="max-w-lg mx-auto w-full bg-zinc-900/70 border border-zinc-800 rounded-3xl p-6 sm:p-8 space-y-5 text-left shadow-2xl backdrop-blur-xl">
          <div className="flex items-center space-x-2.5 text-emerald-400 font-bold text-sm">
            <Sparkles className="w-5 h-5 flex-shrink-0" />
            <span>Bilan transmis & compte créé automatiquement</span>
          </div>

          <p className="text-zinc-300 text-sm sm:text-base leading-relaxed">
            Merci <strong>{prenom}</strong> ! Ton bilan de forme a bien été transmis à ton coach <strong>Natif Body</strong>. Ton espace personnel vient d'être créé : connecte-toi avec <strong className="text-white">{createdAccount?.email || email}</strong> et le mot de passe que tu as choisi.
          </p>

          {createdAccount && (
            <div className="bg-zinc-950 border border-emerald-500/30 rounded-2xl p-4 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-emerald-400 uppercase tracking-wider">
                <KeyRound className="w-4 h-4" />
                <span>Tes identifiants de connexion</span>
              </div>
              <div className="text-xs font-mono text-zinc-200 space-y-1.5 pt-1">
                <p><span className="text-zinc-500">Identifiant :</span> <strong className="text-white">{createdAccount.email}</strong></p>
                <p><span className="text-zinc-500">Mot de passe :</span> <strong className="text-emerald-400">celui que tu viens de choisir</strong></p>
              </div>
            </div>
          )}

          <p className="text-xs text-zinc-400 leading-relaxed bg-zinc-950/60 border border-zinc-800 rounded-xl p-3.5">
            Lors de ta première connexion, il te restera quelques petites questions rapides (<strong>Natif Training</strong> puis <strong>Natif Food</strong>) pour que ton coach valide ton programme sportif et ton plan alimentaire sur-mesure.
          </p>

          <div className="pt-2 border-t border-zinc-800/80 text-xs text-zinc-400 space-y-1">
            <p><strong>Objectif prioritaire :</strong> <span className="text-zinc-200">{objectifPrioritaire}</span></p>
            <p><strong>Téléphone :</strong> <span className="text-zinc-200">{telephone}</span></p>
          </div>
        </div>

        <div className="mt-7 flex flex-col sm:flex-row items-center gap-3 w-full max-w-lg">
          {onDirectLogin && createdAccount && (
            <button
              onClick={() => onDirectLogin(createdAccount)}
              className="w-full sm:flex-1 px-6 py-4 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-black text-base rounded-2xl transition-all shadow-[0_0_25px_rgba(16,185,129,0.3)] hover:scale-[1.01] flex items-center justify-center gap-2"
            >
              <LogIn className="w-5 h-5" />
              <span>Me connecter maintenant</span>
            </button>
          )}
          <button 
            onClick={onComplete}
            className="w-full sm:w-auto px-7 py-4 bg-zinc-800 hover:bg-zinc-700 text-white font-bold text-sm rounded-2xl transition-all border border-zinc-700"
          >
            Retour à l'accueil
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-zinc-950 z-50 flex flex-col items-center overflow-y-auto font-sans">
      
      {/* HEADER & PROGRESS */}
      <div className="w-full max-w-3xl mx-auto pt-6 px-6 pb-4 sticky top-0 bg-zinc-950/90 backdrop-blur-xl z-20">
        <div className="flex justify-between items-center mb-3">
          <button onClick={handleBack} className="p-2 -ml-2 text-zinc-400 hover:text-white transition-colors rounded-full hover:bg-zinc-900 flex items-center gap-1 text-sm font-semibold">
            <ChevronLeft className="w-5 h-5" />
            <span>Retour</span>
          </button>
          <div className="text-center">
            <span className="text-emerald-500 font-bold text-xs tracking-widest uppercase block">Bilan de forme Natif Body</span>
          </div>
          <div className="w-14"></div> 
        </div>
        <div className="h-1.5 bg-zinc-900 rounded-full overflow-hidden w-full">
          <div className="h-full bg-emerald-500 transition-all duration-500 ease-out" style={{ width: `${getProgress()}%` }} />
        </div>
      </div>

      {/* STEP CONTENT */}
      <div className="flex-1 w-full max-w-2xl mx-auto px-6 py-6 flex flex-col min-h-[580px]">
        <div key={step} className="flex-1 flex flex-col animate-in fade-in slide-in-from-bottom-6 duration-300">
          
          {/* Étape 1 – Condition physique */}
          {step === 1 && (
            <div className="flex-1 flex flex-col justify-center space-y-8">
              <div className="text-center space-y-3">
                <div className="w-16 h-16 bg-emerald-500/10 rounded-2xl mx-auto flex items-center justify-center text-emerald-400 border border-emerald-500/20">
                  <Heart className="w-8 h-8" />
                </div>
                <h2 className="text-3xl font-black text-white tracking-tight">Condition physique</h2>
                <p className="text-zinc-400 font-medium text-lg">Comment évaluez-vous votre condition physique actuellement ?</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-xl mx-auto w-full">
                {[
                  { id: 'Mauvaise', label: 'Mauvaise', desc: 'Essoufflement rapide, fatigue fréquente, sédentarité' },
                  { id: 'Moyenne', label: 'Moyenne', desc: 'Activité occasionnelle mais manque d’endurance ou de tonus' },
                  { id: 'Excellente', label: 'Excellente', desc: 'Régulièrement actif, bonne vitalité générale' }
                ].map(opt => (
                  <button
                    key={opt.id}
                    onClick={() => setConditionPhysique(opt.id as any)}
                    className={`p-6 rounded-2xl text-center border-2 transition-all flex flex-col items-center justify-center space-y-2 ${conditionPhysique === opt.id ? 'border-emerald-500 bg-emerald-500/10 text-white shadow-lg shadow-emerald-500/10' : 'border-zinc-800 bg-zinc-900/50 text-zinc-300 hover:border-zinc-700'}`}
                  >
                    <span className="text-xl font-bold">{opt.label}</span>
                    <span className="text-xs text-zinc-400">{opt.desc}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Étape 2 – Ressenti actuel */}
          {step === 2 && (
            <div className="flex-1 flex flex-col justify-center space-y-6">
              <div className="text-center space-y-2">
                <h2 className="text-3xl font-black text-white tracking-tight">Ressenti actuel</h2>
                <p className="text-zinc-400 font-medium">À quoi percevez-vous cet état ? (Plusieurs réponses possibles)</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-xl mx-auto w-full">
                {ressentisOptions.map(opt => {
                  const isChecked = ressentis.includes(opt.id);
                  return (
                    <button
                      key={opt.id}
                      onClick={() => {
                        if (isChecked) setRessentis(ressentis.filter(r => r !== opt.id));
                        else setRessentis([...ressentis, opt.id]);
                      }}
                      className={`p-4 rounded-2xl text-left border-2 transition-all flex items-center justify-between ${isChecked ? 'border-emerald-500 bg-emerald-500/10 text-emerald-300' : 'border-zinc-800 bg-zinc-900/50 text-zinc-300 hover:border-zinc-700'}`}
                    >
                      <span className="font-semibold text-sm">{opt.label}</span>
                      <div className={`w-5 h-5 rounded-md flex items-center justify-center border ${isChecked ? 'bg-emerald-500 border-emerald-500 text-zinc-950' : 'border-zinc-700'}`}>
                        {isChecked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Étape 3 – Durée de la situation */}
          {step === 3 && (
            <div className="flex-1 flex flex-col justify-center space-y-6">
              <div className="text-center space-y-2">
                <h2 className="text-3xl font-black text-white tracking-tight">Durée de la situation</h2>
                <p className="text-zinc-400 font-medium">Depuis combien de temps êtes-vous dans cette condition ?</p>
              </div>

              <div className="max-w-xl mx-auto w-full space-y-4">
                <div className="relative">
                  <textarea
                    rows={4}
                    value={dureeSituation}
                    onChange={e => setDureeSituation(e.target.value)}
                    placeholder="Ex: Depuis environ 2 ans, suite à une reconversion professionnelle sédentaire..."
                    className="w-full bg-zinc-900/60 border-2 border-zinc-800 rounded-2xl p-5 text-base font-medium text-white focus:outline-none focus:border-emerald-500 transition-all placeholder:text-zinc-600"
                  />
                </div>
                <div className="flex flex-wrap gap-2">
                  {['Depuis 6 mois', 'Depuis 1 an', 'Depuis 2 à 3 ans', 'Depuis plus de 5 ans'].map(sugg => (
                    <button 
                      key={sugg} 
                      onClick={() => setDureeSituation(sugg)}
                      className="px-3.5 py-1.5 bg-zinc-900 border border-zinc-800 hover:border-zinc-700 rounded-xl text-xs font-semibold text-zinc-300 transition-all"
                    >
                      {sugg}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Étape 4 – Contraintes physiques (Clairement mise en avant) */}
          {step === 4 && (
            <div className="flex-1 flex flex-col justify-center space-y-6">
              <div className="text-center space-y-2">
                <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-bold uppercase tracking-wider mb-1">
                  <AlertTriangle className="w-4 h-4" />
                  <span>Important pour la sécurité de vos séances</span>
                </div>
                <h2 className="text-3xl font-black text-white tracking-tight">Contraintes physiques</h2>
                <p className="text-zinc-400 font-medium">Avez-vous des accidents, opérations, douleurs récurrentes ou autres difficultés ?</p>
              </div>

              <div className="max-w-xl mx-auto w-full space-y-4">
                <button
                  onClick={() => {
                    setAucuneContrainte(true);
                    setContraintesPhysiquesDetails('');
                  }}
                  className={`w-full p-5 rounded-2xl text-left border-2 transition-all flex items-center justify-between ${aucuneContrainte ? 'border-emerald-500 bg-emerald-500/10 text-emerald-300' : 'border-zinc-800 bg-zinc-900/50 text-zinc-300 hover:border-zinc-700'}`}
                >
                  <div>
                    <span className="font-bold text-base block">Je n’ai aucune contrainte physique à signaler</span>
                    <span className="text-xs text-zinc-400">Aucune douleur articulaire, blessure passée ni contre-indication</span>
                  </div>
                  <div className={`w-5 h-5 rounded-md flex items-center justify-center border ${aucuneContrainte ? 'bg-emerald-500 border-emerald-500 text-zinc-950' : 'border-zinc-700'}`}>
                    {aucuneContrainte && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                  </div>
                </button>

                <div className="pt-2">
                  <button
                    onClick={() => setAucuneContrainte(false)}
                    className={`w-full p-4 rounded-2xl text-left border-2 transition-all mb-3 ${!aucuneContrainte ? 'border-amber-500 bg-amber-500/10 text-amber-200' : 'border-zinc-800 bg-zinc-900/40 text-zinc-400 hover:border-zinc-700'}`}
                  >
                    <span className="font-bold text-sm block">Oui, j’ai des antécédents ou des contraintes à signaler</span>
                    <span className="text-xs text-zinc-400">Genou, dos, épaule, opération chirurgicale, accident...</span>
                  </button>

                  {!aucuneContrainte && (
                    <div className="space-y-2 animate-in fade-in slide-in-from-top-3 duration-200">
                      <label className="text-xs font-bold text-amber-400 uppercase tracking-wider block">
                        Détaillez vos contraintes (votre coach adaptera le programme) :
                      </label>
                      <textarea
                        rows={3}
                        value={contraintesPhysiquesDetails}
                        onChange={e => setContraintesPhysiquesDetails(e.target.value)}
                        placeholder="Ex: Douleur au bas du dos lors de charges lourdes, opération ménisque genou droit il y a 3 ans..."
                        className="w-full bg-zinc-900 border-2 border-amber-500/50 rounded-2xl p-4 text-sm font-medium text-white focus:outline-none focus:border-amber-400 placeholder:text-zinc-600"
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Étape 5 – Déclic */}
          {step === 5 && (
            <div className="flex-1 flex flex-col justify-center space-y-6">
              <div className="text-center space-y-2">
                <h2 className="text-3xl font-black text-white tracking-tight">Le déclic</h2>
                <p className="text-zinc-400 font-medium">Quel a été le déclic pour venir nous voir aujourd'hui ?</p>
              </div>

              <div className="max-w-xl mx-auto w-full space-y-4">
                <textarea
                  rows={4}
                  value={declic}
                  onChange={e => setDeclic(e.target.value)}
                  placeholder="Ex: En voyant les photos de vacances, ou après avoir ressenti un manque d’énergie au quotidien..."
                  className="w-full bg-zinc-900/60 border-2 border-zinc-800 rounded-2xl p-5 text-base font-medium text-white focus:outline-none focus:border-emerald-500 transition-all placeholder:text-zinc-600"
                />
              </div>
            </div>
          )}

          {/* Étape 6 – Résultats recherchés (14 choix multi-sélection) */}
          {step === 6 && (
            <div className="flex-1 flex flex-col justify-center space-y-6">
              <div className="text-center space-y-2">
                <h2 className="text-3xl font-black text-white tracking-tight">Résultats recherchés</h2>
                <p className="text-zinc-400 font-medium">Quels types de résultats recherchez-vous ? (Sélectionnez tous ceux qui comptent)</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-w-2xl mx-auto w-full max-h-[380px] overflow-y-auto pr-1">
                {resultatsOptions.map(res => {
                  const isChecked = resultatsRecherches.includes(res);
                  return (
                    <button
                      key={res}
                      onClick={() => {
                        if (isChecked) {
                          setResultatsRecherches(resultatsRecherches.filter(r => r !== res));
                        } else {
                          setResultatsRecherches([...resultatsRecherches, res]);
                        }
                      }}
                      className={`p-3.5 rounded-xl text-left border transition-all flex items-center justify-between text-xs font-semibold ${isChecked ? 'border-emerald-500 bg-emerald-500/15 text-emerald-300' : 'border-zinc-800 bg-zinc-900/50 text-zinc-300 hover:border-zinc-700'}`}
                    >
                      <span className="pr-2">{res}</span>
                      <div className={`w-4 h-4 rounded flex items-center justify-center flex-shrink-0 border ${isChecked ? 'bg-emerald-500 border-emerald-500 text-zinc-950' : 'border-zinc-700'}`}>
                        {isChecked && <Check className="w-3 h-3 stroke-[3]" />}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Étape 7 – Objectif prioritaire (#1 from step 6) */}
          {step === 7 && (
            <div className="flex-1 flex flex-col justify-center space-y-6">
              <div className="text-center space-y-2">
                <div className="inline-flex items-center space-x-1 text-emerald-400 text-xs font-bold uppercase tracking-wider">
                  <Sparkles className="w-4 h-4" />
                  <span>Priorité absolue</span>
                </div>
                <h2 className="text-3xl font-black text-white tracking-tight">Objectif numéro 1</h2>
                <p className="text-zinc-400 font-medium">Parmi vos choix, quel est votre objectif prioritaire ?</p>
              </div>

              <div className="space-y-3 max-w-xl mx-auto w-full">
                {resultatsRecherches.length === 0 ? (
                  <p className="text-zinc-500 text-center italic">Veuillez d’abord sélectionner au moins un résultat à l’étape précédente.</p>
                ) : (
                  resultatsRecherches.map(res => (
                    <button
                      key={res}
                      onClick={() => setObjectifPrioritaire(res)}
                      className={`w-full p-4 rounded-2xl text-left border-2 transition-all flex items-center justify-between ${objectifPrioritaire === res ? 'border-emerald-500 bg-emerald-500/10 text-emerald-300 shadow-md shadow-emerald-500/10' : 'border-zinc-800 bg-zinc-900/50 text-zinc-300 hover:border-zinc-700'}`}
                    >
                      <span className="font-bold text-sm">{res}</span>
                      <div className={`w-5 h-5 rounded-full flex items-center justify-center border-2 ${objectifPrioritaire === res ? 'border-emerald-500 bg-emerald-500 text-zinc-950' : 'border-zinc-700'}`}>
                        {objectifPrioritaire === res && <div className="w-2 h-2 rounded-full bg-zinc-950" />}
                      </div>
                    </button>
                  ))
                )}
              </div>
            </div>
          )}

          {/* Étape 8 – Premiers résultats */}
          {step === 8 && (
            <div className="flex-1 flex flex-col justify-center space-y-6">
              <div className="text-center space-y-2">
                <h2 className="text-3xl font-black text-white tracking-tight">Premiers résultats</h2>
                <p className="text-zinc-400 font-medium">Quand souhaitez-vous obtenir vos premiers résultats ?</p>
              </div>

              <div className="space-y-3 max-w-xl mx-auto w-full">
                {premiersResultatsOptions.map(opt => (
                  <button
                    key={opt}
                    onClick={() => setPremiersResultatsDelai(opt)}
                    className={`w-full p-4 rounded-2xl text-left border-2 transition-all flex items-center justify-between ${premiersResultatsDelai === opt ? 'border-emerald-500 bg-emerald-500/10 text-emerald-300' : 'border-zinc-800 bg-zinc-900/50 text-zinc-300 hover:border-zinc-700'}`}
                  >
                    <span className="font-bold text-sm">{opt}</span>
                    <div className={`w-5 h-5 rounded-full flex items-center justify-center border-2 ${premiersResultatsDelai === opt ? 'border-emerald-500 bg-emerald-500 text-zinc-950' : 'border-zinc-700'}`}>
                      {premiersResultatsDelai === opt && <div className="w-2 h-2 rounded-full bg-zinc-950" />}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Étape 9 – Impact attendu */}
          {step === 9 && (
            <div className="flex-1 flex flex-col justify-center space-y-6">
              <div className="text-center space-y-2">
                <h2 className="text-3xl font-black text-white tracking-tight">Impact attendu</h2>
                <p className="text-zinc-400 font-medium">Quel impact aura pour vous l’obtention de ces résultats ?</p>
              </div>

              <div className="max-w-xl mx-auto w-full space-y-4">
                <textarea
                  rows={4}
                  value={impactAttendu}
                  onChange={e => setImpactAttendu(e.target.value)}
                  placeholder="Ex: Me sentir plus confiant, remettre mes vêtements préférés, avoir plus de vitalité avec mes proches..."
                  className="w-full bg-zinc-900/60 border-2 border-zinc-800 rounded-2xl p-5 text-base font-medium text-white focus:outline-none focus:border-emerald-500 transition-all placeholder:text-zinc-600"
                />
              </div>
            </div>
          )}

          {/* Étape 10 – Importance personnelle */}
          {step === 10 && (
            <div className="flex-1 flex flex-col justify-center space-y-6">
              <div className="text-center space-y-2">
                <h2 className="text-3xl font-black text-white tracking-tight">Importance personnelle</h2>
                <p className="text-zinc-400 font-medium">En quoi est-ce particulièrement important pour vous aujourd'hui ?</p>
              </div>

              <div className="max-w-xl mx-auto w-full space-y-4">
                <textarea
                  rows={4}
                  value={importancePersonnelle}
                  onChange={e => setImportancePersonnelle(e.target.value)}
                  placeholder="Ex: C’est un cap pour ma santé à long terme, pour préserver mon avenir et être bien dans ma peau..."
                  className="w-full bg-zinc-900/60 border-2 border-zinc-800 rounded-2xl p-5 text-base font-medium text-white focus:outline-none focus:border-emerald-500 transition-all placeholder:text-zinc-600"
                />
              </div>
            </div>
          )}

          {/* Étape 11 – Reprise d'activité */}
          {step === 11 && (
            <div className="flex-1 flex flex-col justify-center space-y-6">
              <div className="text-center space-y-2">
                <h2 className="text-3xl font-black text-white tracking-tight">Reprise d’activité</h2>
                <p className="text-zinc-400 font-medium">Depuis combien de temps pensez-vous à reprendre une activité physique ?</p>
              </div>

              <div className="max-w-xl mx-auto w-full space-y-4">
                <textarea
                  rows={3}
                  value={tempsPenseeReprise}
                  onChange={e => setTempsPenseeReprise(e.target.value)}
                  placeholder="Ex: Depuis plusieurs mois, j'attendais le bon moment pour m'y mettre sérieusement..."
                  className="w-full bg-zinc-900/60 border-2 border-zinc-800 rounded-2xl p-5 text-base font-medium text-white focus:outline-none focus:border-emerald-500 transition-all placeholder:text-zinc-600"
                />
                <div className="flex flex-wrap gap-2">
                  {['Quelques semaines', 'Plusieurs mois', 'Plus d’un an', 'C’est tout récent'].map(sugg => (
                    <button 
                      key={sugg} 
                      onClick={() => setTempsPenseeReprise(sugg)}
                      className="px-3.5 py-1.5 bg-zinc-900 border border-zinc-800 hover:border-zinc-700 rounded-xl text-xs font-semibold text-zinc-300 transition-all"
                    >
                      {sugg}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Étape 12 – Fréquence */}
          {step === 12 && (
            <div className="flex-1 flex flex-col justify-center space-y-8">
              <div className="text-center space-y-2">
                <h2 className="text-3xl font-black text-white tracking-tight">Fréquence des entraînements</h2>
                <p className="text-zinc-400 font-medium">Combien de fois par semaine êtes-vous sûr de pouvoir venir au club ?</p>
              </div>

              <div className="max-w-md mx-auto w-full space-y-4">
                <div className="grid grid-cols-7 gap-2">
                  {[1, 2, 3, 4, 5, 6, 7].map(num => (
                    <button
                      key={num}
                      onClick={() => setFrequenceHebdo(num)}
                      className={`py-5 rounded-2xl font-black text-xl transition-all border-2 ${frequenceHebdo === num ? 'border-emerald-500 bg-emerald-500/20 text-emerald-400 scale-105' : 'border-zinc-800 bg-zinc-900/50 text-zinc-200 hover:border-zinc-700'}`}
                    >
                      {num}
                    </button>
                  ))}
                </div>
                <p className="text-center text-xs text-zinc-400">
                  {frequenceHebdo} séance{frequenceHebdo > 1 ? 's' : ''} par semaine garantie{frequenceHebdo > 1 ? 's' : ''}
                </p>
              </div>
            </div>
          )}

          {/* Étape 13 – Disponibilités (Grille interactive) */}
          {step === 13 && (
            <div className="flex-1 flex flex-col justify-center space-y-4">
              <div className="text-center space-y-1">
                <h2 className="text-2xl md:text-3xl font-black text-white tracking-tight">Vos disponibilités</h2>
                <p className="text-zinc-400 text-sm font-medium">Cochez les créneaux où vous pouvez vous entraîner :</p>
              </div>

              <div className="w-full max-w-xl mx-auto overflow-x-auto bg-zinc-900/50 border border-zinc-800 rounded-2xl p-4 shadow-xl">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-zinc-800 text-zinc-400">
                      <th className="pb-3 font-bold pl-2">Jour</th>
                      {creneauxHoraires.map(c => (
                        <th key={c} className="pb-3 text-center font-bold px-1">{c}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-800/60">
                    {joursSemaine.map(jour => {
                      const activeCreneaux = disponibilites[jour] || [];
                      return (
                        <tr key={jour} className="hover:bg-zinc-800/30 transition-colors">
                          <td className="py-2.5 font-bold text-zinc-200 pl-2">{jour}</td>
                          {creneauxHoraires.map(creneau => {
                            const isSelected = activeCreneaux.includes(creneau);
                            return (
                              <td key={creneau} className="py-2.5 text-center px-1">
                                <button
                                  type="button"
                                  onClick={() => handleToggleCreneau(jour, creneau)}
                                  className={`w-7 h-7 rounded-lg inline-flex items-center justify-center transition-all ${isSelected ? 'bg-emerald-500 text-zinc-950 font-bold shadow-sm shadow-emerald-500/30' : 'bg-zinc-800/80 hover:bg-zinc-700 text-transparent'}`}
                                >
                                  <Check className={`w-4 h-4 stroke-[3] ${isSelected ? 'opacity-100' : 'opacity-0'}`} />
                                </button>
                              </td>
                            );
                          })}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Étape 14 – Encouragement */}
          {step === 14 && (
            <div className="flex-1 flex flex-col justify-center space-y-6">
              <div className="text-center space-y-2">
                <h2 className="text-3xl font-black text-white tracking-tight">Votre entourage</h2>
                <p className="text-zinc-400 font-medium">Qui vous encourage dans cette démarche de faire du sport ?</p>
              </div>

              <div className="max-w-xl mx-auto w-full space-y-4">
                <textarea
                  rows={4}
                  value={encouragement}
                  onChange={e => setEncouragement(e.target.value)}
                  placeholder="Ex: Mon conjoint / ma conjointe, mes enfants, un ami, ou une démarche purement personnelle..."
                  className="w-full bg-zinc-900/60 border-2 border-zinc-800 rounded-2xl p-5 text-base font-medium text-white focus:outline-none focus:border-emerald-500 transition-all placeholder:text-zinc-600"
                />
              </div>
            </div>
          )}

          {/* Étape 15 – Démarrage */}
          {step === 15 && (
            <div className="flex-1 flex flex-col justify-center space-y-6">
              <div className="text-center space-y-2">
                <h2 className="text-3xl font-black text-white tracking-tight">Quand démarrer ?</h2>
                <p className="text-zinc-400 font-medium">Si les formules et le prix vous conviennent, quand souhaitez-vous commencer ?</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-xl mx-auto w-full">
                {[
                  { id: 'Aujourd’hui', label: 'Aujourd’hui', desc: 'Prêt à démarrer immédiatement' },
                  { id: 'La semaine prochaine', label: 'La semaine prochaine', desc: 'Débuter dès le début de semaine' }
                ].map(opt => (
                  <button
                    key={opt.id}
                    onClick={() => setDemarrage(opt.id as any)}
                    className={`p-6 rounded-2xl text-center border-2 transition-all flex flex-col items-center justify-center space-y-2 ${demarrage === opt.id ? 'border-emerald-500 bg-emerald-500/15 text-white shadow-lg shadow-emerald-500/15' : 'border-zinc-800 bg-zinc-900/50 text-zinc-300 hover:border-zinc-700'}`}
                  >
                    <span className="text-xl font-bold">{opt.label}</span>
                    <span className="text-xs text-zinc-400">{opt.desc}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Étape 16 – Coordonnées */}
          {step === 16 && (
            <div className="flex-1 flex flex-col justify-center space-y-5">
              <div className="text-center">
                <h2 className="text-3xl font-black text-white tracking-tight">Coordonnées & Profil</h2>
              </div>

              <div className="max-w-xl mx-auto w-full space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider block mb-1">Prénom *</label>
                    <input
                      type="text"
                      value={prenom}
                      onChange={e => setPrenom(e.target.value)}
                      placeholder="Thomas"
                      className="w-full bg-zinc-900/60 border border-zinc-800 rounded-xl px-4 py-3 text-sm font-medium text-white focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider block mb-1">Nom</label>
                    <input
                      type="text"
                      value={nom}
                      onChange={e => setNom(e.target.value)}
                      placeholder="Dupont"
                      className="w-full bg-zinc-900/60 border border-zinc-800 rounded-xl px-4 py-3 text-sm font-medium text-white focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider block mb-1">Sexe</label>
                    <div className="grid grid-cols-2 gap-2">
                      {(['Homme', 'Femme'] as const).map(opt => (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setSexe(opt)}
                          className={`py-2.5 rounded-xl text-sm font-bold border transition-all ${
                            sexe === opt
                              ? 'bg-emerald-500/15 border-emerald-500 text-emerald-400'
                              : 'bg-zinc-900/60 border-zinc-800 text-zinc-300 hover:border-zinc-700'
                          }`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider block mb-1">Date de naissance</label>
                    <input
                      type="date"
                      value={dateNaissance}
                      onChange={e => setDateNaissance(e.target.value)}
                      className="w-full bg-zinc-900/60 border border-zinc-800 rounded-xl px-4 py-2.5 text-sm font-medium text-white focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider block mb-1">Téléphone *</label>
                    <input
                      type="tel"
                      value={telephone}
                      onChange={e => setTelephone(e.target.value)}
                      placeholder="06 12 34 56 78"
                      className="w-full bg-zinc-900/60 border border-zinc-800 rounded-xl px-4 py-3 text-sm font-medium text-white focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider block mb-1">Adresse e-mail *</label>
                    <input
                      type="email"
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      placeholder="thomas@example.com"
                      className="w-full bg-zinc-900/60 border border-zinc-800 rounded-xl px-4 py-3 text-sm font-medium text-white focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider block mb-1">Choisis ton mot de passe * <span className="normal-case font-medium text-zinc-500">(6 caractères minimum, pour te connecter à ton espace)</span></label>
                  <input
                    type="password"
                    autoComplete="new-password"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="••••••"
                    className="w-full bg-zinc-900/60 border border-zinc-800 rounded-xl px-4 py-3 text-sm font-medium text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider block mb-1.5">Activité physique au quotidien</label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {[
                      { id: 'Sédentaire', label: 'Sédentaire' },
                      { id: 'Léger', label: 'Légèrement actif' },
                      { id: 'Modéré', label: 'Actif' },
                      { id: 'Intense', label: 'Très actif' }
                    ].map(act => (
                      <button
                        key={act.id}
                        type="button"
                        onClick={() => setActivitePhysiqueNiveau(act.id)}
                        className={`py-2 px-2 rounded-xl text-xs font-bold border transition-all ${
                          activitePhysiqueNiveau === act.id
                            ? 'bg-emerald-500/15 border-emerald-500 text-emerald-400'
                            : 'bg-zinc-900/60 border-zinc-800 text-zinc-300 hover:border-zinc-700'
                        }`}
                      >
                        {act.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider block mb-1">Profession</label>
                    <input
                      type="text"
                      value={profession}
                      onChange={e => setProfession(e.target.value)}
                      placeholder="Ex: Cadre, Enseignant..."
                      className="w-full bg-zinc-900/60 border border-zinc-800 rounded-xl px-4 py-3 text-sm font-medium text-white focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div className="relative" ref={addressContainerRef}>
                    <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider block mb-1">
                      Adresse postale
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        value={adressePostale}
                        onChange={e => {
                          setAdressePostale(e.target.value);
                          setShowAddressDropdown(true);
                        }}
                        onFocus={() => {
                          if (addressSuggestions.length > 0) {
                            setShowAddressDropdown(true);
                          }
                        }}
                        placeholder="Ex: 10 Rue de la Paix, Paris ou 69003 Lyon..."
                        className="w-full bg-zinc-900/60 border border-zinc-800 rounded-xl pl-4 pr-10 py-3 text-sm font-medium text-white focus:outline-none focus:border-emerald-500 placeholder:text-zinc-600"
                      />
                      <div className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none">
                        {isLoadingAddress ? (
                          <Loader2 className="w-4 h-4 animate-spin text-emerald-400" />
                        ) : (
                          <MapPin className="w-4 h-4" />
                        )}
                      </div>
                    </div>

                    {/* Suggestions d'adresses automatiques en direct */}
                    {showAddressDropdown && addressSuggestions.length > 0 && (
                      <div className="absolute left-0 right-0 top-full mt-1.5 bg-zinc-900 border border-zinc-700/80 rounded-xl shadow-2xl overflow-hidden z-30 divide-y divide-zinc-800/80 animate-in fade-in slide-in-from-top-2 duration-150">
                        {addressSuggestions.map((suggestion, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => {
                              setAdressePostale(suggestion);
                              setShowAddressDropdown(false);
                            }}
                            className="w-full px-3.5 py-2.5 text-left text-xs font-medium text-zinc-200 hover:bg-emerald-500/15 hover:text-emerald-300 transition-colors flex items-center gap-2"
                          >
                            <MapPin className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                            <span className="truncate">{suggestion}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Étape 17 – Récapitulatif */}
          {step === 17 && (
            <div className="flex-1 flex flex-col justify-center space-y-6">
              <div className="text-center space-y-2">
                <h2 className="text-3xl font-black text-white tracking-tight">Récapitulatif de votre bilan</h2>
                <p className="text-zinc-400 font-medium">Vérifiez vos réponses avant l'envoi à l'équipe Natif Body.</p>
              </div>

              <div className="max-w-2xl mx-auto w-full space-y-4 max-h-[380px] overflow-y-auto pr-1">
                {/* Carte Identité */}
                <div className="bg-zinc-900/70 border border-zinc-800 rounded-2xl p-4 flex justify-between items-start">
                  <div className="space-y-1">
                    <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider block">Coordonnées & Profil</span>
                    <h4 className="text-base font-bold text-white">
                      {[prenom, nom].filter(Boolean).join(' ')}
                      {sexe ? ` • ${sexe}` : ''}
                    </h4>
                    <p className="text-xs text-zinc-300">{telephone} • {email}</p>
                    {dateNaissance && <p className="text-xs text-zinc-400">Date de naissance : {new Date(dateNaissance).toLocaleDateString('fr-FR')}</p>}
                    {activitePhysiqueNiveau && <p className="text-xs text-zinc-400">Activité quotidienne : {activitePhysiqueNiveau}</p>}
                    {profession && <p className="text-xs text-zinc-400">Profession : {profession}</p>}
                    {adressePostale && <p className="text-xs text-zinc-400">Adresse : {adressePostale}</p>}
                  </div>
                  <button onClick={() => setStep(16)} className="text-zinc-400 hover:text-emerald-400 text-xs font-semibold flex items-center gap-1 p-1">
                    <Edit3 className="w-3.5 h-3.5" /> Modifier
                  </button>
                </div>

                {/* Carte Objectifs & Priorité */}
                <div className="bg-zinc-900/70 border border-zinc-800 rounded-2xl p-4 flex justify-between items-start">
                  <div className="space-y-1">
                    <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider block">Objectifs</span>
                    <p className="text-sm font-bold text-white">Priorité n°1 : <span className="text-emerald-400">{objectifPrioritaire}</span></p>
                    <p className="text-xs text-zinc-400">Délai souhaité : {premiersResultatsDelai}</p>
                    <p className="text-xs text-zinc-400">Fréquence : {frequenceHebdo} séances / semaine</p>
                  </div>
                  <button onClick={() => setStep(7)} className="text-zinc-400 hover:text-emerald-400 text-xs font-semibold flex items-center gap-1 p-1">
                    <Edit3 className="w-3.5 h-3.5" /> Modifier
                  </button>
                </div>

                {/* Carte Contraintes Physiques */}
                <div className="bg-zinc-900/70 border border-zinc-800 rounded-2xl p-4 flex justify-between items-start">
                  <div className="space-y-1">
                    <span className="text-xs font-bold text-amber-400 uppercase tracking-wider block">Contraintes physiques</span>
                    {aucuneContrainte ? (
                      <p className="text-xs text-zinc-300">Aucune contrainte physique signalée.</p>
                    ) : (
                      <p className="text-xs text-amber-200 font-medium">{contraintesPhysiquesDetails}</p>
                    )}
                  </div>
                  <button onClick={() => setStep(4)} className="text-zinc-400 hover:text-emerald-400 text-xs font-semibold flex items-center gap-1 p-1">
                    <Edit3 className="w-3.5 h-3.5" /> Modifier
                  </button>
                </div>

                {/* Carte Démarrage */}
                <div className="bg-zinc-900/70 border border-zinc-800 rounded-2xl p-4 flex justify-between items-start">
                  <div className="space-y-1">
                    <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider block">Souhait de démarrage</span>
                    <p className="text-sm font-semibold text-white">{demarrage}</p>
                  </div>
                  <button onClick={() => setStep(15)} className="text-zinc-400 hover:text-emerald-400 text-xs font-semibold flex items-center gap-1 p-1">
                    <Edit3 className="w-3.5 h-3.5" /> Modifier
                  </button>
                </div>
              </div>
            </div>
          )}

        </div>

        {/* BOTTOM NAVIGATION */}
        <div className="pt-4 shrink-0 mt-auto">
          {submitError && (
            <p className="w-full max-w-2xl mx-auto mb-3 text-sm text-red-400 bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-3">{submitError}</p>
          )}
          <button 
            onClick={handleNext} 
            disabled={!validateStep() || submitting}
            className="w-full max-w-2xl mx-auto flex items-center justify-center bg-emerald-600 hover:bg-emerald-500 text-white text-lg font-bold py-4 rounded-2xl transition-all shadow-[0_0_20px_rgba(16,185,129,0.3)] disabled:opacity-40 disabled:shadow-none disabled:cursor-not-allowed"
          >
            {step === totalSteps ? (
              <>
                <span>{submitting ? 'Envoi en cours…' : 'Envoyer mon bilan de forme'}</span>
                <Send className="w-5 h-5 ml-2" />
              </>
            ) : (
              <>
                <span>Étape suivante</span>
                <ArrowRight className="w-5 h-5 ml-2" />
              </>
            )}
          </button>
        </div>
      </div>

    </div>
  );
};
