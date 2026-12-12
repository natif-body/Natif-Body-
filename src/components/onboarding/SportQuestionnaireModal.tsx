import React, { useState } from 'react';
import {
  Dumbbell,
  CheckCircle2,
  Clock,
  Zap,
  AlertTriangle,
  Save,
  Send,
  X,
  ShieldAlert,
  Flame,
  Award,
  Info,
  Heart,
  Home,
  ChevronLeft,
  ArrowRight
} from 'lucide-react';
import { User, SportQuestionnaireData } from '../../types';
import { useAppContext } from '../../store/AppContext';

interface SportQuestionnaireModalProps {
  user: User;
  onClose: () => void;
  onSuccess?: () => void;
  unifiedMode?: boolean;
  onNextToNutrition?: () => void;
  onBackToWelcome?: () => void;
}

const DOMICILE_OPTIONS: {
  id: 'oui_domicile_exterieur' | 'oui_domicile' | 'oui_exterieur' | 'non';
  label: string;
  desc: string;
  lieuLabel: string;
}[] = [
  {
    id: 'oui_domicile_exterieur',
    label: 'Oui, à domicile et en extérieur',
    desc: 'Un plan complémentaire adapté à ton objectif sera ajouté automatiquement dans ton espace',
    lieuLabel: 'Au club + programme complémentaire domicile & extérieur'
  },
  {
    id: 'oui_domicile',
    label: 'Oui, uniquement à domicile',
    desc: 'Des séances sans matériel à faire chez toi en plus de tes séances au club',
    lieuLabel: 'Au club + programme complémentaire à domicile'
  },
  {
    id: 'oui_exterieur',
    label: 'Oui, uniquement en extérieur',
    desc: 'Des séances plein air (marche active, renfo parc) en complément du club',
    lieuLabel: 'Au club + programme complémentaire en extérieur'
  },
  {
    id: 'non',
    label: 'Non, uniquement au club Natif Body',
    desc: 'Je préfère concentrer mes entraînements exclusivement au club',
    lieuLabel: 'Uniquement au club Natif Body'
  }
];

const Q: React.FC<{ label: string; hint?: string }> = ({ label, hint }) => (
  <div className="mb-2">
    <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider block">
      {label} <span className="text-emerald-400">*</span>
    </label>
    {hint && <span className="text-[11px] text-zinc-500 block mt-0.5">{hint}</span>}
  </div>
);

const Pill: React.FC<{ active: boolean; onClick: () => void; full?: boolean; children: React.ReactNode }> = ({ active, onClick, full, children }) => (
  <button
    type="button"
    onClick={onClick}
    className={`${full ? 'w-full text-left' : 'text-center'} py-2.5 px-3 rounded-xl text-xs font-bold transition-all border ${
      active
        ? 'bg-emerald-500 text-zinc-950 border-emerald-400 shadow-md shadow-emerald-500/20'
        : 'bg-zinc-900 text-zinc-300 border-zinc-800 hover:border-zinc-700'
    }`}
  >
    {children}
  </button>
);

const inferInitialDomicileOption = (
  existing?: SportQuestionnaireData
): 'oui_domicile_exterieur' | 'oui_domicile' | 'oui_exterieur' | 'non' => {
  if (existing?.programmeDomicileExterieur) return existing.programmeDomicileExterieur;
  const lieu = (existing?.lieuEntrainement || '').toLowerCase();
  if (lieu.includes('domicile') && lieu.includes('extérieur')) return 'oui_domicile_exterieur';
  if (lieu.includes('domicile')) return 'oui_domicile';
  if (lieu.includes('extérieur') || lieu.includes('exterieur')) return 'oui_exterieur';
  return 'oui_domicile_exterieur';
};

export const SportQuestionnaireModal: React.FC<SportQuestionnaireModalProps> = ({
  user,
  onClose,
  onSuccess,
  unifiedMode = false,
  onNextToNutrition,
  onBackToWelcome
}) => {
  const { saveSportQuestionnaire } = useAppContext();
  const existing = user.sportQuestionnaire;
  const bilan = user.bilanDeForme;

  // ---- Profil issu du bilan de forme (pour adapter les questions) ----
  const objectifs: string[] = bilan?.resultatsRecherches || [];
  const ressentis: string[] = bilan?.ressentis || [];
  const hasObj = (...keys: string[]) => objectifs.some(o => keys.some(k => o.toLowerCase().includes(k)));
  const wantsSanteBienEtre = hasObj('sport, santé et bien-être');
  const wantsPrepa = hasObj('préparation physique');
  const wantsPosture = hasObj('posture', 'musculature profonde');
  const wantsForce = hasObj('muscler', 'plus fort', 'transformer physiquement');
  const hasContraintes = !!bilan && !bilan.aucuneContrainte && !!bilan.contraintesPhysiquesDetails;
  const fragileProfile =
    bilan?.conditionPhysique === 'Mauvaise' || ressentis.includes('Problèmes de santé') || wantsSanteBienEtre;
  const showMobilite = wantsPosture || wantsSanteBienEtre || hasContraintes || ressentis.includes('Stress');

  // ---- Programmes proposés selon le bilan de forme ----
  const wantsPerte = hasObj('perdre du poids', 'mincir', 'transformer', 'me dépenser');
  const wantsTonus = hasObj('tonifier', 'raffermir', 'sculpter');
  const wantsCardio = hasObj('souffle', 'endurance', 'énergie', 'vitalité', 'fatigue');
  const wantsBienEtre = wantsSanteBienEtre || hasObj('stress', 'confiance');
  const mobiliteTxt = showMobilite ? ' + un temps de mobilité à chaque séance' : '';

  type Proposal = { id: string; titre: string; desc: string; cardio: string; mobilite: string };
  const proposals: Proposal[] = [];
  const add = (p: Proposal) => { if (!proposals.some(x => x.id === p.id)) proposals.push(p); };

  if (wantsPrepa) add({
    id: 'prepa', titre: 'Préparation physique spécifique',
    desc: `Renforcement, explosivité et endurance orientés vers ton sport, avec prévention des blessures${mobiliteTxt}.`,
    cardio: 'Spécifique à ton sport', mobilite: 'Oui systématiquement'
  });
  if (fragileProfile) add({
    id: 'douceur', titre: 'Reprise progressive en douceur',
    desc: `Renforcement doux pour reconstruire les bases, cardio léger et progressif${showMobilite ? ', mobilité et relâchement' : ''}. L'intensité monte à ton rythme.`,
    cardio: 'Cardio doux et progressif', mobilite: showMobilite ? 'Oui systématiquement' : 'Selon besoin'
  });
  if (wantsPerte) {
    add({
      id: 'equilibre-fractionne', titre: 'Équilibré : renforcement + cardio fractionné',
      desc: `Une base de renforcement musculaire pour ton objectif, et du cardio en fractionné en fin de séance pour accélérer la perte de poids${mobiliteTxt}.`,
      cardio: 'Fractionné en fin de séance', mobilite: showMobilite ? 'Oui systématiquement' : 'Selon besoin'
    });
    add({
      id: 'dynamique-circuit', titre: 'Dynamique : circuits cardio sur une base de renforcement',
      desc: `Des séances rythmées sous forme de circuits qui enchaînent renfo et cardio, pour une grosse dépense énergétique${mobiliteTxt}.`,
      cardio: 'Intégré en circuits', mobilite: showMobilite ? 'Oui systématiquement' : 'Selon besoin'
    });
    add({
      id: 'renfo-cardio-leger', titre: 'Renforcement d’abord, peu de cardio',
      desc: `Pour ceux qui n'aiment pas le cardio : surtout du renforcement, avec un peu de cardio en fin de séance, sans circuits${mobiliteTxt}.`,
      cardio: '10 min en fin de séance', mobilite: showMobilite ? 'Oui systématiquement' : 'Selon besoin'
    });
  }
  if (wantsForce || wantsTonus) {
    add({
      id: 'renfo-progressif', titre: wantsForce ? 'Renforcement musculaire progressif' : 'Renforcement & tonification',
      desc: `Le renforcement au cœur du programme (machines et charges libres), avec une progression suivie séance après séance${mobiliteTxt}.`,
      cardio: 'Échauffement uniquement', mobilite: showMobilite ? 'Oui systématiquement' : 'Selon besoin'
    });
    add({
      id: 'renfo-cardio-leger', titre: 'Renforcement + un peu de cardio',
      desc: `Surtout du renforcement, avec un peu de cardio en fin de séance pour le souffle et la dépense${mobiliteTxt}.`,
      cardio: '10 min en fin de séance', mobilite: showMobilite ? 'Oui systématiquement' : 'Selon besoin'
    });
  }
  if (wantsCardio) add({
    id: 'cardio-renfo', titre: 'Cardio dominant avec une base de renforcement',
    desc: `Du cardio pour ton souffle et ton énergie, appuyé par du renforcement pour tenir dans la durée${mobiliteTxt}.`,
    cardio: 'Dominant', mobilite: showMobilite ? 'Oui systématiquement' : 'Selon besoin'
  });
  if (wantsPosture) add({
    id: 'posture', titre: 'Posture, gainage & mobilité',
    desc: 'Renforcement profond (dos, ceinture abdominale), travail postural et mobilité, avec un peu de cardio doux.',
    cardio: 'Cardio doux', mobilite: 'Oui systématiquement'
  });
  if (wantsBienEtre) add({
    id: 'bien-etre', titre: 'Bien-être : renforcement doux, mobilité & souffle',
    desc: 'Des séances qui font du bien : renforcement accessible, mobilité, respiration et cardio modéré pour évacuer le stress.',
    cardio: 'Cardio modéré', mobilite: 'Oui systématiquement'
  });
  if (proposals.length < 2) {
    add({
      id: 'equilibre', titre: 'Équilibré : renforcement + cardio',
      desc: `Une base de renforcement complétée par du cardio, adaptée à tes objectifs${mobiliteTxt}.`,
      cardio: 'En fin de séance', mobilite: showMobilite ? 'Oui systématiquement' : 'Selon besoin'
    });
    add({
      id: 'renfo-cardio-leger', titre: 'Renforcement d’abord, peu de cardio',
      desc: `Surtout du renforcement, avec un peu de cardio en fin de séance${mobiliteTxt}.`,
      cardio: '10 min en fin de séance', mobilite: showMobilite ? 'Oui systématiquement' : 'Selon besoin'
    });
  }
  const shownProposals = proposals.slice(0, 4);

  // ---- Cours collectifs conseillés selon l'objectif ----
  const COURS = ['Natif Training', 'Bootcamp', 'Boxe', 'CAF (cuisses-abdos-fessiers)', 'TRX Control', 'Pilates', 'Yoga'];
  const coursConseilles = new Set<string>();
  if (wantsPerte) ['Bootcamp', 'Boxe', 'Natif Training'].forEach(c => coursConseilles.add(c));
  if (wantsTonus) ['CAF (cuisses-abdos-fessiers)', 'TRX Control', 'Pilates'].forEach(c => coursConseilles.add(c));
  if (wantsForce) ['TRX Control', 'Natif Training'].forEach(c => coursConseilles.add(c));
  if (wantsCardio) ['Bootcamp', 'Boxe'].forEach(c => coursConseilles.add(c));
  if (wantsPosture || hasContraintes) ['Pilates', 'Yoga', 'TRX Control'].forEach(c => coursConseilles.add(c));
  if (wantsBienEtre || ressentis.includes('Stress')) ['Yoga', 'Pilates', 'Boxe'].forEach(c => coursConseilles.add(c));
  if (wantsPrepa) ['Natif Training', 'TRX Control', 'Bootcamp'].forEach(c => coursConseilles.add(c));

  // Form State (aucune réponse pré-remplie : la personne choisit tout)
  const [programmeDomicileExterieur, setProgrammeDomicileExterieur] = useState<
    'oui_domicile_exterieur' | 'oui_domicile' | 'oui_exterieur' | 'non' | ''
  >(existing?.programmeDomicileExterieur || '');
  const [joursPrivilegies, setJoursPrivilegies] = useState<string[]>(existing?.joursPrivilegies || []);

  // Expérience
  const [pratiqueRenforcement, setPratiqueRenforcement] = useState<string>(existing?.pratiqueMusculation || '');
  const [connaissanceAppareils, setConnaissanceAppareils] = useState<string>(existing?.connaissanceAppareils || '');
  const [suiviProgrammePrecedent, setSuiviProgrammePrecedent] = useState<string>(existing?.suiviProgrammePrecedent || '');
  const [activitesActuelles, setActivitesActuelles] = useState<string>(
    existing?.activitesActuelles || ''
  );
  const [aisanceSalle, setAisanceSalle] = useState<string>(existing?.aisanceSalle || '');
  const [niveauSuivi, setNiveauSuivi] = useState<string>(existing?.niveauSuivi || '');
  const [sportPrepa, setSportPrepa] = useState<string>(existing?.sportPrepa || '');

  // Préférences
  const [typesEntrainement, setTypesEntrainement] = useState<string[]>(existing?.typesEntrainement || []);
  const [prioritesSanteBienEtre, setPrioritesSanteBienEtre] = useState<string[]>(existing?.prioritesSanteBienEtre || []);
  const [formuleCours, setFormuleCours] = useState<string>(existing?.formuleCoursCollectifs || '');
  const [coursCollectifs, setCoursCollectifs] = useState<string[]>(existing?.coursCollectifs || []);
  const [exercicesRefuses, setExercicesRefuses] = useState<string>(existing?.exercicesRefuses || '');
  const [formErrors, setFormErrors] = useState<string[]>([]);

  const [programmeChoisi, setProgrammeChoisi] = useState<string>(
    existing?.typesEntrainement?.[0] && proposals.some(p => p.titre === existing.typesEntrainement[0]) ? existing.typesEntrainement[0] : ''
  );
  const chosenProposal = proposals.find(p => p.titre === programmeChoisi);

  // Niveau / Repères (facultatif)
  const [developpeCouche, setDeveloppeCouche] = useState<string>(
    existing?.chargesReference?.developpeCouche || ''
  );
  const [squat, setSquat] = useState<string>(existing?.chargesReference?.squat || '');
  const [souleveDeTerre, setSouleveDeTerre] = useState<string>(
    existing?.chargesReference?.souleveDeTerre || ''
  );
  const [tractions, setTractions] = useState<string>(existing?.chargesReference?.tractions || '');
  const [developpeMilitaire, setDeveloppeMilitaire] = useState<string>(
    existing?.chargesReference?.developpeMilitaire || ''
  );
  const [autresCharges, setAutresCharges] = useState<string>(
    existing?.chargesReference?.autres || ''
  );

  // Confirmation Sécurité
  const [contraintesExactes, setContraintesExactes] = useState<boolean>(
    existing?.contraintesExactes !== undefined ? existing.contraintesExactes : true
  );
  const [nouvellesContraintesDetails, setNouvellesContraintesDetails] = useState<string>(
    existing?.nouvellesContraintesDetails || ''
  );

  const [isSubmittedSuccess, setIsSubmittedSuccess] = useState<boolean>(false);
  const [isDraftSaved, setIsDraftSaved] = useState<boolean>(false);

  const selectedLieuOption = DOMICILE_OPTIONS.find(opt => opt.id === programmeDomicileExterieur);

  const buildData = (): SportQuestionnaireData => ({
    dureeSeance: 'Défini par le coach',
    lieuEntrainement: selectedLieuOption?.lieuLabel || '',
    programmeDomicileExterieur: programmeDomicileExterieur || undefined,
    joursPrivilegies,
    formatSeances: programmeChoisi,
    pratiqueMusculation: pratiqueRenforcement,
    connaissanceAppareils,
    suiviProgrammePrecedent,
    activitesActuelles,
    aisanceSalle,
    niveauSuivi,
    sportPrepa: wantsPrepa ? sportPrepa : undefined,
    typesEntrainement: programmeChoisi ? [programmeChoisi] : [],
    formuleCoursCollectifs: formuleCours,
    coursCollectifs: formuleCours === 'Oui' ? coursCollectifs : [],
    prioritesSanteBienEtre: wantsSanteBienEtre ? prioritesSanteBienEtre : [],
    appareilsPreferes: [],
    exercicesRefuses,
    inclureCardio: chosenProposal?.cardio || '',
    inclureMobilite: chosenProposal?.mobilite || '',
    chargesReference: {
      developpeCouche,
      squat,
      souleveDeTerre,
      tractions,
      developpeMilitaire,
      autres: autresCharges
    },
    contraintesExactes,
    nouvellesContraintesDetails: !contraintesExactes ? nouvellesContraintesDetails : undefined
  });

  const handleSaveDraft = () => {
    saveSportQuestionnaire(user.id, buildData(), true);
    setIsDraftSaved(true);
    setTimeout(() => {
      setIsDraftSaved(false);
      onClose();
    }, 1000);
  };

  const missingAnswers = (): string[] => {
    const m: string[] = [];
    if (!programmeDomicileExterieur) m.push('Programme complémentaire domicile / extérieur');
    if (joursPrivilegies.length === 0) m.push('Jours à privilégier');
    if (!programmeChoisi) m.push('Type de séance préféré');
    if (!formuleCours) m.push('Formule avec cours collectifs');
    if (formuleCours === 'Oui' && coursCollectifs.length === 0) m.push('Cours collectifs qui t’intéressent');
    if (!pratiqueRenforcement) m.push('Expérience en renforcement musculaire');
    if (!connaissanceAppareils) m.push('Connaissance des appareils et mouvements');
    if (!suiviProgrammePrecedent) m.push('Programme suivi auparavant');
    if (!aisanceSalle) m.push('Aisance en salle de sport');
    if (!niveauSuivi) m.push("Niveau d'accompagnement souhaité");
    if (wantsPrepa && !sportPrepa.trim()) m.push('Sport et échéance de ta préparation physique');
    if (wantsSanteBienEtre && prioritesSanteBienEtre.length === 0) m.push('Priorités sport-santé & bien-être');
    return m;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const missing = missingAnswers();
    setFormErrors(missing);
    if (missing.length > 0) return;
    saveSportQuestionnaire(user.id, buildData(), false);
    if (unifiedMode && onNextToNutrition) {
      onNextToNutrition();
      return;
    }
    setIsSubmittedSuccess(true);
  };

  const toggleDay = (day: string) => {
    setJoursPrivilegies(prev =>
      prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day]
    );
  };

  const toggleType = (t: string) => {
    setTypesEntrainement(prev =>
      prev.includes(t) ? prev.filter(item => item !== t) : [...prev, t]
    );
  };

  const toggleSante = (item: string) => {
    setPrioritesSanteBienEtre(prev =>
      prev.includes(item) ? prev.filter(x => x !== item) : [...prev, item]
    );
  };

  const toggleCours = (c: string) => {
    setCoursCollectifs(prev => (prev.includes(c) ? prev.filter(x => x !== c) : [...prev, c]));
  };

  const allDays = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];

  if (isSubmittedSuccess) {
    return (
      <div className="fixed inset-0 z-50 bg-zinc-950/85 backdrop-blur-md flex items-center justify-center p-4">
        <div className="bg-zinc-900 border border-emerald-500/40 rounded-3xl p-8 max-w-lg w-full text-center shadow-2xl relative animate-in fade-in zoom-in-95">
          <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 flex items-center justify-center mx-auto mb-5 shadow-lg shadow-emerald-500/10">
            <CheckCircle2 className="w-9 h-9" />
          </div>
          <span className="text-xs font-black uppercase tracking-widest text-emerald-400 block mb-2">
            Questionnaire Natif Training transmis
          </span>
          <h3 className="text-2xl font-black text-white mb-3">
            Merci {user.name.split(' ')[0]} !
          </h3>
          <p className="text-zinc-300 text-sm leading-relaxed mb-4 font-medium bg-zinc-950/60 p-4 rounded-2xl border border-zinc-800">
            Tes informations ont bien été transmises à ton coach. Il va maintenant choisir et valider ton programme sportif au club.
          </p>
          {programmeDomicileExterieur && programmeDomicileExterieur !== 'non' && (
            <div className="mb-6 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl p-3.5 text-xs text-emerald-300 font-semibold flex items-center justify-center gap-2">
              <Home className="w-4 h-4 shrink-0" />
              <span>Ton programme complémentaire Domicile & Extérieur est déjà ajouté à ton espace !</span>
            </div>
          )}
          <button
            onClick={() => {
              if (onSuccess) onSuccess();
              onClose();
            }}
            className="w-full py-3.5 px-6 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-black text-sm transition-all shadow-lg shadow-emerald-500/20"
          >
            Retourner à mon accompagnement
          </button>
        </div>
      </div>
    );
  }

  const formContent = (
    <form onSubmit={handleSubmit} className={unifiedMode ? 'space-y-8 pb-8' : 'p-6 space-y-8 overflow-y-auto flex-1'}>
      {/* BANDEAU INFORMATIONS DÉJÀ CONNUES */}
      <div className="bg-zinc-900/80 border border-emerald-500/25 rounded-2xl p-4">
        <div className="flex items-center gap-2 mb-2 text-emerald-400 text-xs font-bold uppercase tracking-wider">
          <Info className="w-4 h-4" />
          <span>Informations reprises de ton Bilan de Forme</span>
        </div>
        <p className="text-xs text-zinc-400 mb-3">
          Ces éléments sont déjà partagés avec ton coach et ne te sont pas redemandés :
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
          <div className="bg-zinc-950/80 p-2.5 rounded-xl border border-zinc-800">
            <span className="text-zinc-500 block text-[10px] uppercase font-bold">Objectif prioritaire</span>
            <span className="text-zinc-200 font-semibold">{bilan?.objectifPrioritaire || 'Sport-santé & forme'}</span>
          </div>
          <div className="bg-zinc-950/80 p-2.5 rounded-xl border border-zinc-800">
            <span className="text-zinc-500 block text-[10px] uppercase font-bold">Condition physique</span>
            <span className="text-zinc-200 font-semibold">{bilan?.conditionPhysique || 'Déclarée'}</span>
          </div>
          <div className="bg-zinc-950/80 p-2.5 rounded-xl border border-zinc-800">
            <span className="text-zinc-500 block text-[10px] uppercase font-bold">Fréquence au club</span>
            <span className="text-zinc-200 font-semibold">{bilan?.frequenceHebdo || 3} séances / semaine</span>
          </div>
          <div className="col-span-2 sm:col-span-3 bg-zinc-950/80 p-2.5 rounded-xl border border-zinc-800 flex items-center justify-between gap-3">
            <div>
              <span className="text-zinc-500 block text-[10px] uppercase font-bold">Contraintes physiques initiales</span>
              <span className="text-zinc-200 font-medium">
                {bilan?.aucuneContrainte
                  ? 'Aucune contrainte physique signalée'
                  : bilan?.contraintesPhysiquesDetails || 'Signalées'}
              </span>
            </div>
            <span className="text-[10px] text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-md font-bold shrink-0">
              Vérifié
            </span>
          </div>
        </div>
      </div>

      {/* 1. ORGANISATION DES SÉANCES */}
      <div className="space-y-5">
        <div className="flex items-center space-x-2 text-white font-bold text-base pb-2 border-b border-zinc-800">
          <Clock className="w-5 h-5 text-emerald-400" />
          <span>1. Organisation de tes séances</span>
        </div>

        <div>
          <Q label="Quels jours veux-tu privilégier dans la semaine ?" hint="Plusieurs choix possibles" />
          <div className="flex flex-wrap gap-2">
            {allDays.map(day => (
              <Pill key={day} active={joursPrivilegies.includes(day)} onClick={() => toggleDay(day)}>{day}</Pill>
            ))}
          </div>
        </div>

        <div>
          <Q label="Quel type de séance préfères-tu ?" hint="Ton coach construit ton programme : choisis simplement l'approche qui te correspond le mieux, d'après ton bilan de forme." />
          <div className="grid grid-cols-1 gap-2">
            {shownProposals.map(p => {
              const sel = programmeChoisi === p.titre;
              return (
                <button
                  type="button"
                  key={p.id}
                  onClick={() => setProgrammeChoisi(p.titre)}
                  className={`p-3.5 rounded-xl text-left transition-all border-2 flex items-start justify-between gap-2 ${
                    sel ? 'bg-emerald-500/15 border-emerald-500' : 'bg-zinc-900/90 border-zinc-800 hover:border-zinc-700'
                  }`}
                >
                  <div>
                    <span className="text-sm font-black block text-white">{p.titre}</span>
                    <span className="text-xs text-zinc-400 mt-0.5 block leading-snug">{p.desc}</span>
                  </div>
                  {sel && <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <Q label="As-tu souscrit une formule qui comprend les cours collectifs du club ?" />
          <div className="grid grid-cols-2 gap-2 max-w-xs">
            {['Oui', 'Non'].map(v => (
              <Pill key={v} active={formuleCours === v} onClick={() => setFormuleCours(v)}>{v}</Pill>
            ))}
          </div>
          {formuleCours === 'Oui' && (
            <div className="mt-3 bg-zinc-900/60 border border-zinc-800 rounded-2xl p-4">
              <Q label="Lesquels souhaites-tu suivre ?" hint="Nos conseils pour ton objectif sont signalés « Conseillé »" />
              <div className="flex flex-wrap gap-2">
                {[...COURS].sort((x, y) => Number(coursConseilles.has(y)) - Number(coursConseilles.has(x))).map(c => (
                  <button
                    type="button"
                    key={c}
                    onClick={() => toggleCours(c)}
                    className={`py-2 px-3 rounded-xl text-xs font-bold transition-all border flex items-center gap-1.5 ${
                      coursCollectifs.includes(c)
                        ? 'bg-emerald-500 text-zinc-950 border-emerald-400'
                        : 'bg-zinc-900 text-zinc-300 border-zinc-800 hover:border-zinc-700'
                    }`}
                  >
                    {c}
                    {coursConseilles.has(c) && (
                      <span className={`text-[9px] uppercase tracking-wider px-1.5 py-0.5 rounded ${coursCollectifs.includes(c) ? 'bg-zinc-950/20' : 'bg-emerald-500/15 text-emerald-400'}`}>
                        Conseillé
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="bg-emerald-500/5 border border-emerald-500/25 rounded-2xl p-4 space-y-3">
          <div className="flex items-start gap-2.5">
            <Home className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <Q label="Souhaites-tu aussi un programme complémentaire à faire chez toi et/ou en extérieur ?" />
              <p className="text-[11px] text-zinc-400 -mt-1">
                Si oui, un programme adapté à ton objectif sera ajouté dans ton espace, en plus de ton suivi au club.
              </p>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {DOMICILE_OPTIONS.map(opt => {
              const isSelected = programmeDomicileExterieur === opt.id;
              return (
                <button
                  type="button"
                  key={opt.id}
                  onClick={() => setProgrammeDomicileExterieur(opt.id)}
                  className={`p-3.5 rounded-xl text-left transition-all border-2 flex items-start justify-between gap-2 ${
                    isSelected
                      ? 'bg-emerald-500/15 text-emerald-200 border-emerald-500 shadow-md shadow-emerald-500/10'
                      : 'bg-zinc-900/90 text-zinc-300 border-zinc-800 hover:border-zinc-700'
                  }`}
                >
                  <div>
                    <span className="text-xs font-black block text-white">{opt.label}</span>
                    <span className="text-[11px] text-zinc-400 mt-0.5 block leading-snug">{opt.desc}</span>
                  </div>
                  {isSelected && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 2. EXPÉRIENCE & ACCOMPAGNEMENT */}
      <div className="space-y-5">
        <div className="flex items-center space-x-2 text-white font-bold text-base pb-2 border-b border-zinc-800">
          <Award className="w-5 h-5 text-emerald-400" />
          <span>2. Ton expérience & ton accompagnement</span>
        </div>

        <div>
          <Q label="As-tu déjà pratiqué le renforcement musculaire ?" />
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {['Jamais', 'Moins de 6 mois', '6 mois à 2 ans', '2 à 5 ans', 'Plus de 5 ans'].map(exp => (
              <Pill key={exp} active={pratiqueRenforcement === exp} onClick={() => setPratiqueRenforcement(exp)}>{exp}</Pill>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <Q label="Connais-tu les principaux appareils et mouvements ?" />
            <div className="grid grid-cols-3 gap-2">
              {['Oui, très bien', 'Un peu', 'Pas du tout'].map(c => (
                <Pill key={c} active={connaissanceAppareils === c} onClick={() => setConnaissanceAppareils(c)}>{c}</Pill>
              ))}
            </div>
          </div>
          <div>
            <Q label="Suivais-tu auparavant un programme précis ?" />
            <div className="grid grid-cols-2 gap-2">
              {['Oui', 'Non'].map(v => (
                <Pill key={v} active={suiviProgrammePrecedent === v} onClick={() => setSuiviProgrammePrecedent(v)}>{v}</Pill>
              ))}
            </div>
          </div>
        </div>

        <div>
          <Q label="Comment te sens-tu dans une salle de sport ?" />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {[
              'À l’aise, j’ai mes habitudes',
              'Un peu perdu(e), j’ai besoin d’être guidé(e)',
              'Pas à l’aise, la salle m’intimide'
            ].map(v => (
              <Pill key={v} active={aisanceSalle === v} onClick={() => setAisanceSalle(v)}>{v}</Pill>
            ))}
          </div>
        </div>

        <div>
          <Q label="Quel niveau d’accompagnement attends-tu de ton coach ?" />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {[
              'Un programme clair, et je suis autonome',
              'Être guidé(e) avec des points réguliers',
              'Un suivi très précis : charges, mesures, ajustements chaque semaine'
            ].map(v => (
              <Pill key={v} active={niveauSuivi === v} onClick={() => setNiveauSuivi(v)}>{v}</Pill>
            ))}
          </div>
        </div>

        {wantsPrepa && (
          <div>
            <Q label="Pour quel sport te prépares-tu, et as-tu une échéance ?" hint="Tu as choisi la préparation physique dans ton bilan" />
            <input
              type="text"
              value={sportPrepa}
              onChange={e => setSportPrepa(e.target.value)}
              placeholder="Ex : trail de 30 km en juin, saison de foot en septembre…"
              className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500"
            />
          </div>
        )}

        <div>
          <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider block mb-1">
            Quelles autres activités pratiques-tu actuellement ? <span className="normal-case text-zinc-500 font-medium">(facultatif)</span>
          </label>
          <input
            type="text"
            value={activitesActuelles}
            onChange={e => setActivitesActuelles(e.target.value)}
            placeholder="Ex : natation, padel, course à pied, vélo, yoga…"
            className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500"
          />
        </div>
      </div>

      {/* 3. PRÉFÉRENCES D'ENTRAÎNEMENT */}
      <div className="space-y-5">
        <div className="flex items-center space-x-2 text-white font-bold text-base pb-2 border-b border-zinc-800">
          <Heart className="w-5 h-5 text-emerald-400" />
          <span>3. Tes préférences d’entraînement</span>
        </div>

        {wantsSanteBienEtre && (
          <div className="bg-zinc-900/60 border border-zinc-800 rounded-2xl p-4">
            <Q label="Dans ta démarche sport-santé, qu’est-ce qui compte le plus pour toi ?" hint="Plusieurs choix possibles" />
            <div className="flex flex-wrap gap-2">
              {[
                'Retrouver de l’énergie et un meilleur sommeil',
                'Protéger mon dos et mes articulations',
                'Réduire le stress et les tensions du quotidien',
                'Améliorer ma posture et mon équilibre',
                'Gagner en souffle et en vitalité',
                'Prendre un vrai moment de bien-être pour moi'
              ].map(item => (
                <Pill key={item} active={prioritesSanteBienEtre.includes(item)} onClick={() => toggleSante(item)}>{item}</Pill>
              ))}
            </div>
          </div>
        )}

        <div>
          <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider block mb-1">
            Y a-t-il des exercices que tu ne veux pas faire ? <span className="normal-case text-zinc-500 font-medium">(facultatif)</span>
          </label>
          <input
            type="text"
            value={exercicesRefuses}
            onChange={e => setExercicesRefuses(e.target.value)}
            placeholder="Ex : pas de sauts, rien au-dessus de la tête…"
            className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500"
          />
        </div>
      </div>

      {/* 4. REPÈRES ACTUELS (FACULTATIF) */}
      <div className="space-y-3">
        <div className="flex items-center space-x-2 text-white font-bold text-base pb-2 border-b border-zinc-800">
          <Flame className="w-5 h-5 text-emerald-400" />
          <span>4. Tes repères actuels (facultatif)</span>
        </div>
        <p className="text-xs text-zinc-400">
          Si tu connais déjà certains repères d’exercices, indique-les ici — sinon laisse simplement vide, ton coach calibrera tout avec toi :
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          <div>
            <label className="text-[11px] text-zinc-400 font-semibold block mb-1">Développé couché (kg)</label>
            <input
              type="text"
              value={developpeCouche}
              onChange={e => setDeveloppeCouche(e.target.value)}
              placeholder="Ex : 40 kg"
              className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white"
            />
          </div>
          <div>
            <label className="text-[11px] text-zinc-400 font-semibold block mb-1">Squat / Presse (kg)</label>
            <input
              type="text"
              value={squat}
              onChange={e => setSquat(e.target.value)}
              placeholder="Ex : 60 kg"
              className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white"
            />
          </div>
          <div>
            <label className="text-[11px] text-zinc-400 font-semibold block mb-1">Tirage dos (kg)</label>
            <input
              type="text"
              value={souleveDeTerre}
              onChange={e => setSouleveDeTerre(e.target.value)}
              placeholder="Ex : 45 kg"
              className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white"
            />
          </div>
          <div>
            <label className="text-[11px] text-zinc-400 font-semibold block mb-1">Tractions / Gainage</label>
            <input
              type="text"
              value={tractions}
              onChange={e => setTractions(e.target.value)}
              placeholder="Ex : 45 sec planche"
              className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white"
            />
          </div>
          <div>
            <label className="text-[11px] text-zinc-400 font-semibold block mb-1">Épaules (kg)</label>
            <input
              type="text"
              value={developpeMilitaire}
              onChange={e => setDeveloppeMilitaire(e.target.value)}
              placeholder="Ex : 20 kg"
              className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white"
            />
          </div>
          <div>
            <label className="text-[11px] text-zinc-400 font-semibold block mb-1">Autres repères</label>
            <input
              type="text"
              value={autresCharges}
              onChange={e => setAutresCharges(e.target.value)}
              placeholder="Ex : 5 km en 30 min"
              className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white"
            />
          </div>
        </div>
      </div>

      {/* 5. CONFIRMATION DE SÉCURITÉ */}
      <div className="space-y-3 bg-zinc-900/70 border border-zinc-800 rounded-2xl p-4">
        <div className="flex items-center space-x-2 text-white font-bold text-sm">
          <ShieldAlert className="w-4 h-4 text-amber-400" />
          <span>5. Confirmation sécurité & santé</span>
        </div>

        <p className="text-xs text-zinc-300">
          Lors de ton bilan, tu as indiqué :{' '}
          <strong className="text-white">
            {bilan?.aucuneContrainte
              ? 'Aucune contrainte physique'
              : bilan?.contraintesPhysiquesDetails || 'Aucune'}
          </strong>
          .
        </p>
        <p className="text-xs text-zinc-400">Ces informations sont-elles toujours exactes ?</p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
          <button
            type="button"
            onClick={() => setContraintesExactes(true)}
            className={`py-2.5 px-3 rounded-xl text-xs font-bold transition-all border text-left flex items-center justify-between ${
              contraintesExactes
                ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500'
                : 'bg-zinc-950/70 text-zinc-400 border-zinc-800'
            }`}
          >
            <span>Oui, tout est exact</span>
            {contraintesExactes && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
          </button>

          <button
            type="button"
            onClick={() => setContraintesExactes(false)}
            className={`py-2.5 px-3 rounded-xl text-xs font-bold transition-all border text-left flex items-center justify-between ${
              !contraintesExactes
                ? 'bg-amber-500/15 text-amber-300 border-amber-500'
                : 'bg-zinc-950/70 text-zinc-400 border-zinc-800'
            }`}
          >
            <span>Non, je souhaite signaler une douleur</span>
            {!contraintesExactes && <AlertTriangle className="w-4 h-4 text-amber-400" />}
          </button>
        </div>

        {!contraintesExactes && (
          <div className="mt-3 p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 space-y-2">
            <span className="text-xs font-bold text-amber-300 block">
              Précise tes contraintes ou douleurs actuelles (alerte prioritaire envoyée à ton coach) :
            </span>
            <textarea
              required={!contraintesExactes}
              value={nouvellesContraintesDetails}
              onChange={e => setNouvellesContraintesDetails(e.target.value)}
              rows={3}
              placeholder="Ex : Douleur récente au bas du dos ou à l'épaule gauche..."
              className="w-full bg-zinc-950 border border-amber-500/40 rounded-xl p-3 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-amber-400"
            />
          </div>
        )}
      </div>

      {formErrors.length > 0 && (
        <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/30 text-xs text-red-300 space-y-1">
          <p className="font-bold text-red-200">Il reste {formErrors.length} réponse{formErrors.length > 1 ? 's' : ''} à donner :</p>
          <ul className="list-disc pl-5">{formErrors.map(f => <li key={f}>{f}</li>)}</ul>
        </div>
      )}

      {/* FOOTER ACTIONS */}
      {unifiedMode ? (
        <div className="pt-4 border-t border-zinc-800 flex flex-col sm:flex-row items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleSaveDraft}
            className="w-full sm:w-auto py-3.5 px-5 rounded-2xl bg-zinc-900 hover:bg-zinc-800 text-zinc-300 font-bold text-xs border border-zinc-800 transition-colors flex items-center justify-center gap-2"
          >
            <Save className="w-4 h-4 text-zinc-400" />
            <span>{isDraftSaved ? 'Sauvegardé ✓' : 'Reprendre plus tard'}</span>
          </button>

          <button
            type="submit"
            className="w-full sm:flex-1 py-4 px-6 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-base transition-all flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(16,185,129,0.3)]"
          >
            <span>Suivant : Passer à Natif Food</span>
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      ) : (
        <div className="pt-4 border-t border-zinc-800 flex flex-col sm:flex-row items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleSaveDraft}
            className="w-full sm:w-auto py-3 px-5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-bold text-xs transition-colors flex items-center justify-center gap-2"
          >
            <Save className="w-4 h-4 text-zinc-400" />
            <span>{isDraftSaved ? 'Brouillon sauvegardé ✓' : 'Sauvegarder et reprendre plus tard'}</span>
          </button>

          <button
            type="submit"
            className="w-full sm:w-auto py-3.5 px-6 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-black text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/25"
          >
            <span>Envoyer mes réponses à mon coach</span>
            <Send className="w-4 h-4" />
          </button>
        </div>
      )}
    </form>
  );

  // Unified full-screen onboarding look matching SignupWizard
  if (unifiedMode) {
    return (
      <div className="fixed inset-0 bg-zinc-950 z-50 flex flex-col items-center overflow-y-auto font-sans">
        {/* STICKY TOP PROGRESS BAR */}
        <div className="w-full max-w-3xl mx-auto pt-8 px-6 pb-4 sticky top-0 bg-zinc-950/95 backdrop-blur-xl z-20">
          <div className="flex justify-between items-center mb-4">
            <button
              type="button"
              onClick={onBackToWelcome || onClose}
              className="p-2 -ml-2 text-zinc-400 hover:text-white transition-colors rounded-full hover:bg-zinc-900"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
            <div className="text-center">
              <span className="text-emerald-400 font-black text-xs tracking-widest uppercase block">
                Partie 1 / 2 • Natif Training
              </span>
              <span className="text-zinc-500 text-[11px] font-medium">
                Préparation de ton programme sportif & bien-être
              </span>
            </div>
            <button
              type="button"
              onClick={onClose}
              title="Fermer"
              className="p-2 text-zinc-500 hover:text-white transition-colors rounded-full hover:bg-zinc-900"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="h-1.5 bg-zinc-900 rounded-full overflow-hidden w-full">
            <div className="h-full bg-emerald-500 transition-all duration-500 ease-out" style={{ width: '35%' }} />
          </div>
        </div>

        {/* MAIN BODY */}
        <div className="flex-1 w-full max-w-3xl mx-auto px-6 py-4">
          <div className="text-center space-y-2 mb-6">
            <div className="w-14 h-14 bg-emerald-500/10 border border-emerald-500/25 rounded-2xl mx-auto flex items-center justify-center text-emerald-400">
              <Dumbbell className="w-7 h-7" />
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Préparons ton programme Natif Training
            </h2>
            <p className="text-zinc-400 text-sm max-w-xl mx-auto">
              Natif Body est un club sport-santé : dis-nous ce qui te fait du bien et comment tu aimes t’entraîner.
            </p>
          </div>

          {formContent}
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 bg-zinc-950/85 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
      <div className="bg-zinc-900 border border-zinc-800 rounded-3xl max-w-3xl w-full my-auto shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* HEADER */}
        <div className="px-6 py-5 border-b border-zinc-800 bg-zinc-950/60 flex items-center justify-between sticky top-0 z-20 backdrop-blur-md">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 flex items-center justify-center">
              <Dumbbell className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-black text-white leading-tight">
                Préparer mon programme Natif Training
              </h2>
              <p className="text-xs text-zinc-400">
                Questionnaire sport-santé personnalisé pour ton coach
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-zinc-800 text-zinc-400 hover:text-white flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {formContent}
      </div>
    </div>
  );
};
