import { ExerciseItem, WorkoutProgram, WorkoutSession, PlannedSet, ExecutedWorkoutLog, PersonalRecord, SportsCoachMessage, BilanDeFormeRequest } from '../types';

export const defaultExercises: ExerciseItem[] = [
  // Pectoraux
  {
    id: 'ex_bench_press',
    name: 'Développé couché à la barre',
    category: 'musculation',
    primaryMuscle: 'Pectoraux',
    secondaryMuscles: ['Triceps', 'Deltoïdes antérieurs'],
    equipment: 'Barre olympique & banc',
    level: 'intermediaire',
    instructions: 'Allongez-vous sur le banc, yeux sous la barre. Pieds ancrés au sol, omoplates serrées. Descendez la barre de façon contrôlée jusqu’au bas des pectoraux, puis poussez en trajectoire légèrement arquée.',
    technicalTips: ['Garder les poignets droits alignés avec les avant-bras', 'Maintenir une cambrure lombaire naturelle sans décoller les fessiers', 'Pieds à plat fermement ancrés'],
    commonErrors: ['Coudes trop écartés à 90° (risque épaules)', 'Rebondir sur la cage thoracique', 'Décoller la tête ou les fesses du banc'],
    breathing: 'Inspirer à la descente, bloquer brièvement en bas, expirer pendant la poussée.',
    variants: ['Développé haltères', 'Développé incliné', 'Développé couché prise serrée'],
    replacementExerciseIds: ['ex_db_press', 'ex_dips'],
    precautions: 'Toujours utiliser les barres de sécurité ou un pareur sur les séries lourdes.'
  },
  {
    id: 'ex_db_press',
    name: 'Développé avec haltères',
    category: 'musculation',
    primaryMuscle: 'Pectoraux',
    secondaryMuscles: ['Triceps', 'Épaules'],
    equipment: 'Haltères & banc',
    level: 'debutant',
    instructions: 'Asseyez-vous avec les haltères sur les genoux, basculez en arrière sur le banc. Pressez les haltères au-dessus de la poitrine avec une légère rotation naturelle des poignets.',
    technicalTips: ['Amplitude complète jusqu’au niveau des épaules', 'Contrôler la descente sur 2 à 3 secondes'],
    commonErrors: ['Faire claquer les haltères en haut', 'Descendre trop bas si inconfort articulaire'],
    breathing: 'Inspirer à la descente, expirer à la montée.',
    variants: ['Développé incliné haltères', 'Floor press haltères'],
    replacementExerciseIds: ['ex_bench_press'],
    precautions: 'Attention aux épaules lors de la prise en main des haltères lourds.'
  },
  {
    id: 'ex_dips',
    name: 'Dips aux barres parallèles',
    category: 'musculation',
    primaryMuscle: 'Pectoraux',
    secondaryMuscles: ['Triceps', 'Épaules'],
    equipment: 'Barres parallèles ou station dips',
    level: 'intermediaire',
    instructions: 'Prenez appui sur les barres, penchez le buste légèrement vers l’avant pour cibler les pectoraux. Fléchissez les coudes jusqu’à 90 degrés puis repoussez fermement.',
    technicalTips: ['Buste penché vers l’avant pour les pecs, buste droit pour les triceps', 'Regard vers le sol à 2 mètres devant'],
    commonErrors: ['Descendre excessivement bas et tirer sur la coiffe des rotateurs', 'Se balancer'],
    breathing: 'Inspirer à la descente, expirer en remontant.',
    variants: ['Dips lestés', 'Dips assistés élastique / machine'],
    replacementExerciseIds: ['ex_bench_press', 'ex_pushups'],
  },
  {
    id: 'ex_pushups',
    name: 'Pompes classiques',
    category: 'renforcement',
    primaryMuscle: 'Pectoraux',
    secondaryMuscles: ['Triceps', 'Gainage / Abdos'],
    equipment: 'Poids du corps',
    level: 'debutant',
    instructions: 'Mains écartées un peu plus que les épaules, corps gainé en ligne droite de la tête aux talons. Descendez la poitrine à 2 cm du sol puis repoussez.',
    technicalTips: ['Serrer les abdos et les fessiers', 'Coudes à 45° du buste'],
    commonErrors: ['Bassin qui s’affaisse', 'Cou cassé vers l’arrière'],
    breathing: 'Inspirer en descendant, expirer en poussant.',
    variants: ['Pompes surélevées', 'Pompes diamant', 'Pompes claquées'],
  },

  // Dos
  {
    id: 'ex_deadlift',
    name: 'Soulevé de terre traditionnel',
    category: 'musculation',
    primaryMuscle: 'Dos & Ischios',
    secondaryMuscles: ['Fessiers', 'Trapèzes', 'Avant-bras / Poigne', 'Lombaires'],
    equipment: 'Barre olympique & disques',
    level: 'avance',
    instructions: 'Pieds écartés à la largeur des hanches, barre collée aux tibias. Saisissez la barre, poitrine bombée, dos droit et neutre. Poussez le sol avec les jambes puis verrouillez le bassin.',
    technicalTips: ['La barre doit frôler les tibias puis les cuisses', 'Engager les dorsaux comme pour plier la barre autour des jambes', 'Pousser le sol plutôt que de tirer'],
    commonErrors: ['Arrondir le bas du dos', 'Partir les hanches trop hautes ou trop basses comme un squat', 'Hyperextension lombaire en haut'],
    breathing: 'Inspiration profonde et blocage intra-abdominal (Valsalva), expirer en fin d’extension.',
    variants: ['Soulevé de terre jambes tendues', 'Soulevé de terre sumo', 'Trap bar deadlift'],
    replacementExerciseIds: ['ex_trap_bar', 'ex_rdl'],
    precautions: 'Exige une technique irréprochable avant d’augmenter la charge.'
  },
  {
    id: 'ex_pullups',
    name: 'Tractions pronation (Pull-ups)',
    category: 'musculation',
    primaryMuscle: 'Grand dorsal',
    secondaryMuscles: ['Biceps', 'Trapèzes moyens', 'Arrière d’épaules'],
    equipment: 'Barre de traction',
    level: 'intermediaire',
    instructions: 'Prise pronation supérieure à la largeur des épaules. Suspendez-vous bras tendus, initiez le mouvement par l’abaissement des omoplates et hissez le menton au-dessus de la barre.',
    technicalTips: ['Penser à tirer avec les coudes vers le bas et l’arrière', 'Éviter le balancement (kipping) pour un travail strict'],
    commonErrors: ['Tirer uniquement avec les bras sans engager le dos', 'Ne pas aller jusqu’en bas'],
    breathing: 'Expirer en montant, inspirer en contrôlant la descente.',
    variants: ['Tractions supination (Chin-ups)', 'Tractions prise neutre', 'Tractions assistées élastique'],
    replacementExerciseIds: ['ex_lat_pulldown'],
  },
  {
    id: 'ex_lat_pulldown',
    name: 'Tirage vertical à la poulie haute',
    category: 'musculation',
    primaryMuscle: 'Grand dorsal',
    secondaryMuscles: ['Biceps', 'Rhomboïdes'],
    equipment: 'Poulie haute & barre large',
    level: 'debutant',
    instructions: 'Assis cuisses calées sous les boudins, buste légèrement incliné en arrière. Tirez la barre vers le haut des pectoraux en resserrant les omoplates.',
    technicalTips: ['Amener la barre à la clavicule', 'Garder les épaules basses et dégagées des oreilles'],
    commonErrors: ['Tirer derrière la nuque', 'Se balancer en arrière avec l’élan'],
    breathing: 'Expirer au tirage, inspirer au retour.',
    variants: ['Tirage prise neutre serrée', 'Tirage unilatéral poulie'],
    replacementExerciseIds: ['ex_pullups', 'ex_rowing_barre'],
  },
  {
    id: 'ex_rowing_barre',
    name: 'Rowing barre buste penché (Barbell Row)',
    category: 'musculation',
    primaryMuscle: 'Épaisseur du dos (Rhomboïdes, Trapèzes)',
    secondaryMuscles: ['Grand dorsal', 'Biceps', 'Lombaires'],
    equipment: 'Barre olympique',
    level: 'intermediaire',
    instructions: 'Buste penché à 45° ou parallèle au sol, genoux déverrouillés, dos plat. Tirez la barre vers le nombril en tirant les coudes vers le plafond.',
    technicalTips: ['Fixer le regard au sol à 1m devant pour garder le rachis cervical neutre', 'Contracter fermement les omoplates en fin de course'],
    commonErrors: ['Redresser le buste avec l’élan', 'Arrondir les lombaires'],
    breathing: 'Expirer en tirant, inspirer en relâchant.',
    variants: ['Rowing haltère unilatéral', 'Rowing T-bar', 'Rowing poulie basse'],
    replacementExerciseIds: ['ex_rowing_db'],
  },

  // Jambes
  {
    id: 'ex_squat',
    name: 'Squat à la barre (Back Squat)',
    category: 'musculation',
    primaryMuscle: 'Quadriceps',
    secondaryMuscles: ['Fessiers', 'Adducteurs', 'Gainage spinal'],
    equipment: 'Cage à squat & barre',
    level: 'intermediaire',
    instructions: 'Barre calée sur les trapèzes, pieds écartés largeur d’épaules, pointes ouvertes à 15-30°. Fléchissez hanches et genoux jusqu’à ce que les cuisses soient au moins parallèles au sol.',
    technicalTips: ['Pousser les genoux dans l’axe des orteils', 'Garder le buste fier et le dos gainé'],
    commonErrors: ['Genoux qui rentrent vers l’intérieur (valgus)', 'Talons qui décollent du sol', 'Arrondir le bas du dos en bas (butt wink)'],
    breathing: 'Inspirer en haut, bloquer à la descente, pousser puis expirer aux 2/3 de la remontée.',
    variants: ['Front squat', 'Goblet squat', 'Box squat'],
    replacementExerciseIds: ['ex_leg_press', 'ex_goblet_squat'],
    precautions: 'Régler impérativement les barres de sécurité à hauteur adéquate.'
  },
  {
    id: 'ex_leg_press',
    name: 'Presse à cuisses inclinée (45°)',
    category: 'musculation',
    primaryMuscle: 'Quadriceps',
    secondaryMuscles: ['Fessiers', 'Ischios'],
    equipment: 'Presse à cuisses 45°',
    level: 'debutant',
    instructions: 'Dos et fessiers parfaitement plaqués contre le dossier. Pieds écartés largeur d’épaules sur le plateau. Déverrouillez et descendez avec contrôle jusqu’à 90° de flexion de genoux.',
    technicalTips: ['Ne jamais verrouiller complètement les genoux en haut (garder une micro-flexion)', 'Garder le bas du dos collé au siège'],
    commonErrors: ['Décoller les fesses du dossier en bas (danger lombaire)', 'Claquer les articulations en extension'],
    breathing: 'Inspirer à la descente, expirer à la poussée.',
    variants: ['Presse horizontale', 'Presse unilatérale'],
    replacementExerciseIds: ['ex_squat'],
  },
  {
    id: 'ex_bulgarian_split_squat',
    name: 'Fentes bulgares aux haltères',
    category: 'musculation',
    primaryMuscle: 'Quadriceps & Fessiers',
    secondaryMuscles: ['Ischios', 'Stabilisateurs hanche'],
    equipment: 'Haltères & banc',
    level: 'intermediaire',
    instructions: 'Un pied posé sur un banc derrière vous, avancez l’autre pied. Descendez le genou arrière vers le sol jusqu’à ce que la cuisse avant soit parallèle.',
    technicalTips: ['Buste légèrement penché vers l’avant pour accentuer le recrutement fessier', '90% du poids sur le pied avant'],
    commonErrors: ['Pied avant trop proche du banc', 'Genou avant qui part trop vers l’intérieur'],
    breathing: 'Inspirer à la descente, expirer en remontant.',
    variants: ['Fentes avant marchées', 'Fentes statiques au sol'],
    replacementExerciseIds: ['ex_lunges'],
  },
  {
    id: 'ex_rdl',
    name: 'Soulevé de terre roumain (RDL)',
    category: 'musculation',
    primaryMuscle: 'Ischio-jambiers & Fessiers',
    secondaryMuscles: ['Lombaires', 'Avant-bras'],
    equipment: 'Barre ou haltères',
    level: 'intermediaire',
    instructions: 'Genoux légèrement déverrouillés et fixes. Envoyez les fesses en arrière en inclinant le buste, barre au contact des cuisses, jusqu’à ressentir un étirement net des ischios.',
    technicalTips: ['Ce n’est pas une flexion de genoux, c’est une charnière de hanche (hip hinge)', 'Garder la barre contre le corps'],
    commonErrors: ['Plier les genoux comme un squat', 'Arrondir le haut ou le bas du dos'],
    breathing: 'Inspirer à la descente, expirer en ramenant les hanches.',
    variants: ['RDL unilatéral aux haltères', 'Leg curl allongé machine'],
    replacementExerciseIds: ['ex_leg_curl'],
  },

  // Épaules & Bras
  {
    id: 'ex_overhead_press',
    name: 'Développé militaire à la barre (OHP)',
    category: 'musculation',
    primaryMuscle: 'Deltoïdes (Faisceau antérieur & latéral)',
    secondaryMuscles: ['Triceps', 'Haut des pectoraux', 'Gainage abdos'],
    equipment: 'Barre olympique',
    level: 'intermediaire',
    instructions: 'Debout, pieds largeur d’épaules, barre posée sur le haut de la poitrine. Développez la barre au-dessus de la tête en passant la tête sous la barre une fois dégagée.',
    technicalTips: ['Serrer fessiers et abdos pour ne pas cambrer', 'Trajectoire la plus verticale possible'],
    commonErrors: ['Cambrer excessivement les lombaires en arrière', 'Pousser vers l’avant plutôt que vers le haut'],
    breathing: 'Inspirer en bas, expirer en fin d’extension au-dessus de la tête.',
    variants: ['Développé assis avec haltères', 'Développé Arnold'],
    replacementExerciseIds: ['ex_db_shoulder_press'],
  },
  {
    id: 'ex_lateral_raise',
    name: 'Élévations latérales aux haltères',
    category: 'musculation',
    primaryMuscle: 'Deltoïde latéral (Largeur d’épaules)',
    secondaryMuscles: ['Trapèzes'],
    equipment: 'Paire d’haltères',
    level: 'debutant',
    instructions: 'Debout buste légèrement penché, coudes micro-fléchis. Élevez les bras sur le côté jusqu’à l’horizontale en guidant le mouvement par les coudes.',
    technicalTips: ['Penser à verser de l’eau d’une carafe en haut du mouvement', 'Épaules basses, ne pas hausser les trapèzes'],
    commonErrors: ['Prendre trop lourd et tricher avec le bassin', 'Monter au-dessus des épaules'],
    breathing: 'Expirer en montant, inspirer en freinant la descente.',
    variants: ['Élévations latérales à la poulie', 'Élévations latérales assis'],
  },
  {
    id: 'ex_biceps_curl',
    name: 'Curl biceps avec haltères supination',
    category: 'musculation',
    primaryMuscle: 'Biceps brachial',
    secondaryMuscles: ['Brachial antérieur', 'Avant-bras'],
    equipment: 'Paire d’haltères',
    level: 'debutant',
    instructions: 'Debout ou assis, bras le long du corps prise neutre. Fléchissez les coudes en effectuant une rotation de la paume vers le haut (supination) jusqu’à contraction maximale.',
    technicalTips: ['Coudes collés aux côtes fixes', 'Contrôler la descente sans balancer'],
    commonErrors: ['Avancer les coudes pour tricher avec les épaules', 'Balancement d’avant en arrière'],
    breathing: 'Expirer en montant, inspirer en descendant.',
    variants: ['Curl marteau', 'Curl barre EZ', 'Curl incliné sur banc'],
  },
  {
    id: 'ex_triceps_pushdown',
    name: 'Extensions triceps à la poulie haute (Corde)',
    category: 'musculation',
    primaryMuscle: 'Triceps brachial',
    secondaryMuscles: ['Anconé'],
    equipment: 'Poulie haute & corde',
    level: 'debutant',
    instructions: 'Debout coudes verrouillés le long du buste. Tendez les bras vers le bas en écartant les extrémités de la corde en fin de mouvement pour une contraction maximale.',
    technicalTips: ['Seuls les avant-bras bougent', 'Tenir 1 seconde en contraction en bas'],
    commonErrors: ['Bouger les coudes vers l’avant et l’arrière', 'Se pencher excessivement sur la charge'],
    breathing: 'Expirer en tendant les bras, inspirer au retour.',
    variants: ['Barre droite poulie', 'Skull crushers / Barre au front'],
  },

  // Abdos & Gainage
  {
    id: 'ex_plank',
    name: 'Planche de gainage ventral',
    category: 'renforcement',
    primaryMuscle: 'Transverse & Grand droit',
    secondaryMuscles: ['Obliques', 'Fessiers', 'Épaules'],
    equipment: 'Tapis de sol',
    level: 'debutant',
    instructions: 'En appui sur les avant-bras et la pointe des pieds, alignez chevilles, genoux, bassin et épaules. Rétroversion légère du bassin et rentrez le nombril.',
    technicalTips: ['Repousser le sol avec les coudes pour bomber le haut du dos', 'Serrer fort les fessiers'],
    commonErrors: ['Bassin qui creuse vers le bas (douleur lombaire)', 'Fesses pointées trop haut'],
    breathing: 'Respiration lente, continue et diaphragmatique.',
    variants: ['Planche dynamique', 'Planche latérale', 'Hollow body'],
  },

  // Cardio & Fonctionnel
  {
    id: 'ex_rower',
    name: 'Rameur Concept2 (Intervalle ou Continu)',
    category: 'cardio',
    primaryMuscle: 'Cardio-vasculaire & Système global',
    secondaryMuscles: ['Jambes', 'Dos', 'Bras'],
    equipment: 'Rameur ergomètre',
    level: 'debutant',
    instructions: 'Séquence ordonnée : Poussée avec les jambes (60%), bascule du buste (20%), tirage des bras aux côtes (20%). Au retour : bras, buste, puis jambes.',
    technicalTips: ['Garder le dos droit tout le long', 'Attaque dynamique des jambes, retour contrôlé'],
    commonErrors: ['Plier les genoux avant d’avoir passé les mains au-dessus', 'Arrondir le dos'],
    breathing: 'Expirer sur l’effort de poussée, inspirer sur le glissement retour.',
    variants: ['Sprint 500m', 'Intervalles 30s effort / 30s repos', 'Endurance fondamentale 20 min'],
  },
  {
    id: 'ex_kettlebell_swing',
    name: 'Kettlebell Swing Russe',
    category: 'fonctionnel',
    primaryMuscle: 'Chaîne postérieure (Fessiers, Ischios)',
    secondaryMuscles: ['Gainage', 'Cardio', 'Épaules'],
    equipment: 'Kettlebell',
    level: 'intermediaire',
    instructions: 'Pieds écartés, envoyez les hanches en arrière pour amorcer le balancier de la kettlebell entre les jambes, puis propulsez violemment le bassin vers l’avant pour faire monter la charge à hauteur d’épaules.',
    technicalTips: ['Ce n’est pas un squat, c’est une extension explosive des hanches', 'Les bras ne sont que des câbles, la force vient des hanches'],
    commonErrors: ['Lever la charge avec les bras et les épaules', 'Squatter trop bas'],
    breathing: 'Inspirer à la descente, expiration explosive et brève en haut.',
    variants: ['Swing américain (au-dessus de la tête)', 'Swing à un bras'],
  },

  // Mobilité
  {
    id: 'ex_hip_90_90',
    name: 'Mobilité de hanche 90/90',
    category: 'mobilite',
    primaryMuscle: 'Rotateurs de hanche',
    secondaryMuscles: ['Psoas', 'Fessiers'],
    equipment: 'Tapis de sol',
    level: 'debutant',
    instructions: 'Assis au sol, jambe avant pliée à 90° au genou et à la hanche, jambe arrière pliée également à 90°. Travaillez la rotation interne et externe en alternance fluide.',
    technicalTips: ['Garder le buste le plus vertical possible sans compensation excessive', 'Bouger avec lenteur et contrôle'],
    commonErrors: ['Forcer sur les genoux au lieu des hanches'],
    breathing: 'Respirations calmes et profondes.',
    variants: ['90/90 avec inclinaison du buste vers l’avant', 'Transitions sans les mains'],
  },
  // Exercices Santé, Domicile & Extérieur (sans matériel)
  {
    id: 'ex_air_squat',
    name: 'Squat au poids du corps',
    category: 'renforcement',
    primaryMuscle: 'Quadriceps & Fessiers',
    secondaryMuscles: ['Gainage', 'Mobilité hanches'],
    equipment: 'Poids du corps',
    level: 'debutant',
    instructions: 'Pieds largeur d’épaules, descendez les hanches vers l’arrière comme pour vous asseoir sur une chaise tout en gardant le buste droit, puis remontez en poussant sur les talons.',
    technicalTips: ['Genoux dans l’axe des pieds', 'Mouvement fluide et sans douleur'],
    breathing: 'Inspirer à la descente, expirer à la montée.'
  },
  {
    id: 'ex_glute_bridge',
    name: 'Pont fessier au sol (Glute Bridge)',
    category: 'renforcement',
    primaryMuscle: 'Fessiers & Chaîne postérieure',
    secondaryMuscles: ['Ischios', 'Lombaires'],
    equipment: 'Tapis de sol',
    level: 'debutant',
    instructions: 'Allongé sur le dos, genoux fléchis et pieds à plat près des fessiers. Poussez sur les talons pour soulever le bassin jusqu’à aligner genoux, hanches et épaules.',
    technicalTips: ['Contracter les fessiers 1 à 2 secondes en haut', 'Ne pas cambrer excessivement le bas du dos'],
    breathing: 'Expirer en montant le bassin, inspirer en redescendant.'
  },
  {
    id: 'ex_bird_dog',
    name: 'Bird-Dog (Stabilité dos & posture)',
    category: 'mobilite',
    primaryMuscle: 'Muscles profonds du dos & Gainage',
    secondaryMuscles: ['Fessiers', 'Épaules'],
    equipment: 'Tapis de sol',
    level: 'debutant',
    instructions: 'À quatre pattes, tendez simultanément le bras droit devant vous et la jambe gauche derrière vous en gardant le dos parfaitement stable. Maintenez 2 secondes puis alternez.',
    technicalTips: ['Allonger plutôt que monter haut', 'Garder le bassin parallèle au sol'],
    breathing: 'Expirer lors de l’extension, inspirer au retour.'
  },
  {
    id: 'ex_cat_cow',
    name: 'Mobilité colonne (Dos rond / Dos creux)',
    category: 'mobilite',
    primaryMuscle: 'Colonne vertébrale & Lombaires',
    secondaryMuscles: ['Épaules', 'Nuque'],
    equipment: 'Tapis de sol',
    level: 'debutant',
    instructions: 'À quatre pattes, enroulez lentement le dos vers le plafond en expirant, puis creusez doucement en ouvrant la poitrine à l’inspiration.',
    technicalTips: ['Rythmer le mouvement sur la respiration', 'Aucune tension cervicale'],
    breathing: 'Respiration lente, ample et apaisante.'
  },
  {
    id: 'ex_bodyweight_lunges',
    name: 'Fentes alternées au poids du corps',
    category: 'renforcement',
    primaryMuscle: 'Quadriceps & Fessiers',
    secondaryMuscles: ['Équilibre', 'Mollets'],
    equipment: 'Poids du corps',
    level: 'debutant',
    instructions: 'Faites un grand pas en avant ou en arrière, fléchissez les deux genoux à 90° avec le buste bien droit, puis revenez à la position de départ.',
    technicalTips: ['Fentes arrière plus douces pour les genoux', 'Regard droit devant'],
    breathing: 'Inspirer à la descente, expirer en poussant.'
  },
  {
    id: 'ex_brisk_walk_intervals',
    name: 'Marche active ou footing doux (Extérieur)',
    category: 'cardio',
    primaryMuscle: 'Système cardio-vasculaire & Souffle',
    secondaryMuscles: ['Jambes', 'Bien-être mental'],
    equipment: 'Extérieur (baskets)',
    level: 'debutant',
    instructions: 'Alternez 3 minutes d’allure rapide dynamique et 2 minutes d’allure souple de récupération pendant 25 à 35 minutes en extérieur.',
    technicalTips: ['Rester capable de parler par phrases courtes', 'Épaules relâchées et déroulé du pied souple'],
    breathing: 'Respiration régulière et profonde.'
  }
];

// Helper pour normaliser et extraire les séances de n'importe quel programme
export function normalizeSession(sess: WorkoutSession): WorkoutSession {
  const rawExercises = Array.isArray(sess.exercises) ? sess.exercises : [];
  const normalizedExercises = rawExercises.map(ex => {
    const exDef = defaultExercises.find(e => e.id === ex.exerciseId);
    
    // Determine sets count and preserve plannedSets
    const plannedSets: PlannedSet[] | undefined = Array.isArray(ex.sets) 
      ? ex.sets 
      : (Array.isArray(ex.plannedSets) ? ex.plannedSets : undefined);

    const numSets = typeof ex.sets === 'number' 
      ? ex.sets 
      : (Array.isArray(ex.sets) ? ex.sets.length : (plannedSets?.length || 3));
      
    // Determine reps display
    let repsDisplay = ex.reps;
    if (!repsDisplay && plannedSets && plannedSets.length > 0) {
      const distinctReps = Array.from(new Set(plannedSets.map(s => s.targetReps).filter(Boolean)));
      if (distinctReps.length === 1) {
        repsDisplay = String(distinctReps[0]);
      } else if (distinctReps.length > 1) {
        repsDisplay = `${distinctReps[0]}-${distinctReps[distinctReps.length - 1]}`;
      }
    }
    if (!repsDisplay) {
      repsDisplay = '10';
    }

    // Weight
    let weightKg = ex.targetWeightKg;
    if (!weightKg && plannedSets && plannedSets.length > 0) {
      weightKg = plannedSets.find(s => s.targetWeightKg)?.targetWeightKg || 0;
    }

    const restSec = ex.restSeconds || ex.targetRestSeconds || 90;

    return {
      ...ex,
      exerciseName: ex.exerciseName || exDef?.name || 'Exercice',
      sets: numSets,
      plannedSets,
      reps: String(repsDisplay),
      restSeconds: restSec,
      targetRestSeconds: restSec,
      targetWeightKg: weightKg || 0
    };
  });

  return {
    ...sess,
    name: sess.name || sess.title || 'Séance d’entraînement',
    title: sess.title || sess.name || 'Séance d’entraînement',
    focus: sess.focus || sess.description || 'Renforcement & Vitalité',
    estimatedDurationMinutes: sess.estimatedDurationMinutes || sess.estimatedDurationMin || 45,
    estimatedDurationMin: sess.estimatedDurationMin || sess.estimatedDurationMinutes || 45,
    exercises: normalizedExercises
  };
}

export function getProgramSessions(program?: WorkoutProgram | null): WorkoutSession[] {
  if (!program) return [];
  if (Array.isArray(program.sessions) && program.sessions.length > 0) {
    return program.sessions.map(normalizeSession);
  }
  if (Array.isArray(program.weeks) && program.weeks.length > 0) {
    for (const week of program.weeks) {
      if (Array.isArray(week.sessions) && week.sessions.length > 0) {
        return week.sessions.map(normalizeSession);
      }
    }
  }
  return [];
}

// Programmes d'entraînement prédéfinis
export const defaultWorkoutPrograms: WorkoutProgram[] = [
  {
    id: 'prog_fullbody_sante',
    title: 'Natif Body - Full Body Énergie & Force',
    description: 'Programme complet axé sur le renforcement global, la posture et le développement harmonieux. Idéal pour 3 séances par semaine.',
    objective: 'Tonification, renforcement musculaire et vitalité',
    level: 'Intermédiaire',
    durationWeeks: 8,
    weeklyFrequency: 3,
    frequencyHebdo: 3,
    generalInstructions: 'Effectuer 5 à 10 minutes d’échauffement articulaire et cardio avant chaque séance. Respecter scrupuleusement les temps de repos indiqués.',
    memberVisibleNotes: 'Hydrate-toi régulièrement pendant l’entraînement et concentre-toi sur la qualité du mouvement plutôt que la charge brute.',
    privateCoachNotes: 'Progression linéaire simple (+1kg à 2.5kg par semaine sur les exercices polyarticulaires si toutes les séries sont validées).',
    isTemplate: true,
    programLocation: 'club',
    assignedUserIds: ['u_client_1', 'u_client_2'],
    weeks: [
      {
        weekNumber: 1,
        title: 'Semaine 1 - Prise de repères & charges cibles',
        sessions: [
          {
            id: 'sess_fb_1',
            title: 'Séance A - Force & Chaîne postérieure',
            dayOfWeek: 'Lundi',
            estimatedDurationMin: 55,
            exercises: [
              {
                id: 'se_1',
                exerciseId: 'ex_squat',
                order: 1,
                setScheme: 'classique',
                targetRestSeconds: 90,
                coachNotes: 'Travaillez l’amplitude complète, hanches sous les genoux.',
                targetProgression: 'Chercher 8 à 10 répétitions propres avec 2 RIR.',
                sets: [
                  { setNumber: 1, isWarmup: true, targetReps: 12, targetWeightKg: 40 },
                  { setNumber: 2, targetReps: 10, targetWeightKg: 60, targetRpe: 7 },
                  { setNumber: 3, targetReps: 10, targetWeightKg: 62.5, targetRpe: 7.5 },
                  { setNumber: 4, targetReps: 8, targetWeightKg: 65, targetRpe: 8 }
                ]
              },
              {
                id: 'se_2',
                exerciseId: 'ex_bench_press',
                order: 2,
                setScheme: 'classique',
                targetRestSeconds: 90,
                coachNotes: 'Poitrine sortie, omoplates serrées sur le banc.',
                sets: [
                  { setNumber: 1, isWarmup: true, targetReps: 12, targetWeightKg: 30 },
                  { setNumber: 2, targetReps: 10, targetWeightKg: 50, targetRpe: 7 },
                  { setNumber: 3, targetReps: 10, targetWeightKg: 52.5, targetRpe: 8 },
                  { setNumber: 4, targetReps: 8, targetWeightKg: 55, targetRpe: 8.5 }
                ]
              },
              {
                id: 'se_3',
                exerciseId: 'ex_rowing_barre',
                order: 3,
                setScheme: 'classique',
                targetRestSeconds: 75,
                coachNotes: 'Tirer les coudes vers l’arrière sans relever le buste.',
                sets: [
                  { setNumber: 1, targetReps: 10, targetWeightKg: 45, targetRpe: 7 },
                  { setNumber: 2, targetReps: 10, targetWeightKg: 47.5, targetRpe: 7.5 },
                  { setNumber: 3, targetReps: 10, targetWeightKg: 50, targetRpe: 8 }
                ]
              },
              // Superset Bras
              {
                id: 'se_4',
                exerciseId: 'ex_biceps_curl',
                order: 4,
                groupType: 'superset',
                groupId: 'grp_bras_1',
                setScheme: 'classique',
                targetRestSeconds: 15,
                coachNotes: 'Enchaîner directement avec les triceps à la poulie.',
                sets: [
                  { setNumber: 1, targetReps: 12, targetWeightKg: 12 },
                  { setNumber: 2, targetReps: 12, targetWeightKg: 12 },
                  { setNumber: 3, targetReps: 10, targetWeightKg: 14 }
                ]
              },
              {
                id: 'se_5',
                exerciseId: 'ex_triceps_pushdown',
                order: 5,
                groupType: 'superset',
                groupId: 'grp_bras_1',
                setScheme: 'classique',
                targetRestSeconds: 75,
                coachNotes: 'Écarter la corde en bas pour bien verrouiller les triceps.',
                sets: [
                  { setNumber: 1, targetReps: 15, targetWeightKg: 20 },
                  { setNumber: 2, targetReps: 15, targetWeightKg: 20 },
                  { setNumber: 3, targetReps: 12, targetWeightKg: 22.5 }
                ]
              },
              {
                id: 'se_6',
                exerciseId: 'ex_plank',
                order: 6,
                setScheme: 'temps',
                targetRestSeconds: 60,
                coachNotes: '3 séries de 45 secondes bien tenues.',
                sets: [
                  { setNumber: 1, targetDurationSec: 45 },
                  { setNumber: 2, targetDurationSec: 45 },
                  { setNumber: 3, targetDurationSec: 45 }
                ]
              }
            ]
          },
          {
            id: 'sess_fb_2',
            title: 'Séance B - Athlétisme & Densité',
            dayOfWeek: 'Mercredi',
            estimatedDurationMin: 50,
            exercises: [
              {
                id: 'se_7',
                exerciseId: 'ex_deadlift',
                order: 1,
                setScheme: 'classique',
                targetRestSeconds: 120,
                coachNotes: 'Barre collée aux tibias, engagement maximal des dorsaux.',
                sets: [
                  { setNumber: 1, isWarmup: true, targetReps: 8, targetWeightKg: 60 },
                  { setNumber: 2, targetReps: 6, targetWeightKg: 80, targetRpe: 7 },
                  { setNumber: 3, targetReps: 6, targetWeightKg: 85, targetRpe: 8 },
                  { setNumber: 4, targetReps: 6, targetWeightKg: 90, targetRpe: 8.5 }
                ]
              },
              {
                id: 'se_8',
                exerciseId: 'ex_overhead_press',
                order: 2,
                setScheme: 'classique',
                targetRestSeconds: 90,
                coachNotes: 'Gainage abdos/fessiers en béton.',
                sets: [
                  { setNumber: 1, targetReps: 8, targetWeightKg: 35 },
                  { setNumber: 2, targetReps: 8, targetWeightKg: 37.5 },
                  { setNumber: 3, targetReps: 8, targetWeightKg: 40 }
                ]
              },
              {
                id: 'se_9',
                exerciseId: 'ex_pullups',
                order: 3,
                setScheme: 'classique',
                targetRestSeconds: 90,
                coachNotes: 'Menton au-dessus de la barre, contrôle de la descente.',
                sets: [
                  { setNumber: 1, targetReps: 8, targetWeightKg: 0 },
                  { setNumber: 2, targetReps: 8, targetWeightKg: 0 },
                  { setNumber: 3, targetReps: 7, targetWeightKg: 0 }
                ]
              },
              {
                id: 'se_10',
                exerciseId: 'ex_bulgarian_split_squat',
                order: 4,
                setScheme: 'classique',
                targetRestSeconds: 75,
                coachNotes: '8 à 10 répétitions par jambe avec haltères de 14kg.',
                sets: [
                  { setNumber: 1, targetReps: 10, targetWeightKg: 14 },
                  { setNumber: 2, targetReps: 10, targetWeightKg: 14 },
                  { setNumber: 3, targetReps: 10, targetWeightKg: 14 }
                ]
              },
              {
                id: 'se_11',
                exerciseId: 'ex_lateral_raise',
                order: 5,
                setScheme: 'drop_set',
                targetRestSeconds: 60,
                coachNotes: 'Dernière série en drop set (dégressive rapide).',
                sets: [
                  { setNumber: 1, targetReps: 15, targetWeightKg: 8 },
                  { setNumber: 2, targetReps: 15, targetWeightKg: 8 },
                  { setNumber: 3, targetReps: 15, targetWeightKg: 8 }
                ]
              }
            ]
          },
          {
            id: 'sess_fb_3',
            title: 'Séance C - Volume & Conditionnement',
            dayOfWeek: 'Vendredi',
            estimatedDurationMin: 50,
            exercises: [
              {
                id: 'se_12',
                exerciseId: 'ex_leg_press',
                order: 1,
                setScheme: 'pyramidale',
                targetRestSeconds: 90,
                coachNotes: 'Montée progressive en charge sur la presse.',
                sets: [
                  { setNumber: 1, targetReps: 15, targetWeightKg: 120 },
                  { setNumber: 2, targetReps: 12, targetWeightKg: 140 },
                  { setNumber: 3, targetReps: 10, targetWeightKg: 160 },
                  { setNumber: 4, targetReps: 8, targetWeightKg: 180 }
                ]
              },
              {
                id: 'se_13',
                exerciseId: 'ex_db_press',
                order: 2,
                setScheme: 'classique',
                targetRestSeconds: 75,
                coachNotes: 'Amplitude complète et tempo 3-0-1-0.',
                sets: [
                  { setNumber: 1, targetReps: 12, targetWeightKg: 22 },
                  { setNumber: 2, targetReps: 10, targetWeightKg: 24 },
                  { setNumber: 3, targetReps: 10, targetWeightKg: 24 }
                ]
              },
              {
                id: 'se_14',
                exerciseId: 'ex_lat_pulldown',
                order: 3,
                setScheme: 'rest_pause',
                targetRestSeconds: 75,
                coachNotes: 'Prise large, tirage strict.',
                sets: [
                  { setNumber: 1, targetReps: 12, targetWeightKg: 50 },
                  { setNumber: 2, targetReps: 12, targetWeightKg: 50 },
                  { setNumber: 3, targetReps: 12, targetWeightKg: 55 }
                ]
              },
              {
                id: 'se_15',
                exerciseId: 'ex_kettlebell_swing',
                order: 4,
                setScheme: 'emom',
                targetRestSeconds: 60,
                coachNotes: '5 tours de 15 swings explosifs avec kettlebell 20kg.',
                sets: [
                  { setNumber: 1, targetReps: 15, targetWeightKg: 20 },
                  { setNumber: 2, targetReps: 15, targetWeightKg: 20 },
                  { setNumber: 3, targetReps: 15, targetWeightKg: 20 }
                ]
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: 'prog_ppl_transformation',
    title: 'Natif Body - Push Pull Legs Hypertrophie (4-5 jours)',
    description: 'Programme d’hypertrophie musculaire ciblée avec découpage fonctionnel Push / Pull / Legs.',
    objective: 'Sculpter et dessiner la silhouette, gain de masse musculaire',
    level: 'Avancé',
    durationWeeks: 10,
    weeklyFrequency: 4,
    frequencyHebdo: 4,
    generalInstructions: 'Respecter le tempo d’exécution sur la phase excentrique (2 à 3 secondes de descente contrôlée).',
    isTemplate: true,
    programLocation: 'club',
    assignedUserIds: ['u_client_3'],
    sessions: [
      {
        id: 'sess_ppl_push',
        name: 'Séance Push - Pectoraux & Épaules',
        title: 'Séance Push - Pectoraux & Épaules',
        focus: 'Pectoraux, Deltoïdes antérieurs & Triceps',
        dayOfWeek: 'Lundi',
        estimatedDurationMinutes: 55,
        estimatedDurationMin: 55,
        exercises: [
          {
            id: 'se_ppl_1',
            exerciseId: 'ex_bench_press',
            order: 1,
            setScheme: 'classique',
            targetRestSeconds: 90,
            coachNotes: 'Travail lourd et contrôlé sur le banc.',
            sets: [
              { setNumber: 1, isWarmup: true, targetReps: 12, targetWeightKg: 40 },
              { setNumber: 2, targetReps: 8, targetWeightKg: 65 },
              { setNumber: 3, targetReps: 8, targetWeightKg: 70 },
              { setNumber: 4, targetReps: 6, targetWeightKg: 75 }
            ]
          },
          {
            id: 'se_ppl_2',
            exerciseId: 'ex_db_press',
            order: 2,
            setScheme: 'classique',
            targetRestSeconds: 75,
            coachNotes: 'Banc incliné à 30 degrés.',
            sets: [
              { setNumber: 1, targetReps: 10, targetWeightKg: 24 },
              { setNumber: 2, targetReps: 10, targetWeightKg: 24 },
              { setNumber: 3, targetReps: 8, targetWeightKg: 26 }
            ]
          },
          {
            id: 'se_ppl_3',
            exerciseId: 'ex_overhead_press',
            order: 3,
            setScheme: 'classique',
            targetRestSeconds: 90,
            coachNotes: 'Développé militaire strict debout.',
            sets: [
              { setNumber: 1, targetReps: 8, targetWeightKg: 40 },
              { setNumber: 2, targetReps: 8, targetWeightKg: 40 },
              { setNumber: 3, targetReps: 8, targetWeightKg: 42.5 }
            ]
          },
          {
            id: 'se_ppl_4',
            exerciseId: 'ex_triceps_pushdown',
            order: 4,
            setScheme: 'classique',
            targetRestSeconds: 60,
            coachNotes: 'Finition des triceps à la poulie.',
            sets: [
              { setNumber: 1, targetReps: 12, targetWeightKg: 25 },
              { setNumber: 2, targetReps: 12, targetWeightKg: 25 },
              { setNumber: 3, targetReps: 10, targetWeightKg: 27.5 }
            ]
          }
        ]
      },
      {
        id: 'sess_ppl_pull',
        name: 'Séance Pull - Dos & Biceps',
        title: 'Séance Pull - Dos & Biceps',
        focus: 'Grands dorsaux, Trapèzes & Biceps',
        dayOfWeek: 'Mercredi',
        estimatedDurationMinutes: 50,
        estimatedDurationMin: 50,
        exercises: [
          {
            id: 'se_ppl_5',
            exerciseId: 'ex_pullups',
            order: 1,
            setScheme: 'classique',
            targetRestSeconds: 90,
            coachNotes: 'Tractions complètes au poids du corps ou lestées.',
            sets: [
              { setNumber: 1, targetReps: 8, targetWeightKg: 0 },
              { setNumber: 2, targetReps: 8, targetWeightKg: 0 },
              { setNumber: 3, targetReps: 6, targetWeightKg: 0 }
            ]
          },
          {
            id: 'se_ppl_6',
            exerciseId: 'ex_rowing_barre',
            order: 2,
            setScheme: 'classique',
            targetRestSeconds: 90,
            coachNotes: 'Buste penché à 45 degrés.',
            sets: [
              { setNumber: 1, targetReps: 10, targetWeightKg: 50 },
              { setNumber: 2, targetReps: 10, targetWeightKg: 55 },
              { setNumber: 3, targetReps: 8, targetWeightKg: 60 }
            ]
          },
          {
            id: 'se_ppl_7',
            exerciseId: 'ex_biceps_curl',
            order: 3,
            setScheme: 'classique',
            targetRestSeconds: 60,
            coachNotes: 'Flexion stricte sans élan.',
            sets: [
              { setNumber: 1, targetReps: 12, targetWeightKg: 14 },
              { setNumber: 2, targetReps: 10, targetWeightKg: 14 },
              { setNumber: 3, targetReps: 10, targetWeightKg: 14 }
            ]
          }
        ]
      },
      {
        id: 'sess_ppl_legs',
        name: 'Séance Legs - Cuisses & Mollets',
        title: 'Séance Legs - Cuisses & Mollets',
        focus: 'Quadriceps, Fessiers, Ischios & Gainage',
        dayOfWeek: 'Vendredi',
        estimatedDurationMinutes: 55,
        estimatedDurationMin: 55,
        exercises: [
          {
            id: 'se_ppl_8',
            exerciseId: 'ex_squat',
            order: 1,
            setScheme: 'classique',
            targetRestSeconds: 120,
            coachNotes: 'Squat profond avec fixation du dos.',
            sets: [
              { setNumber: 1, isWarmup: true, targetReps: 10, targetWeightKg: 50 },
              { setNumber: 2, targetReps: 8, targetWeightKg: 70 },
              { setNumber: 3, targetReps: 8, targetWeightKg: 75 },
              { setNumber: 4, targetReps: 6, targetWeightKg: 80 }
            ]
          },
          {
            id: 'se_ppl_9',
            exerciseId: 'ex_leg_press',
            order: 2,
            setScheme: 'classique',
            targetRestSeconds: 90,
            coachNotes: 'Pieds écartement moyen au centre du plateau.',
            sets: [
              { setNumber: 1, targetReps: 12, targetWeightKg: 140 },
              { setNumber: 2, targetReps: 12, targetWeightKg: 160 },
              { setNumber: 3, targetReps: 10, targetWeightKg: 180 }
            ]
          },
          {
            id: 'se_ppl_10',
            exerciseId: 'ex_bulgarian_split_squat',
            order: 3,
            setScheme: 'classique',
            targetRestSeconds: 75,
            coachNotes: 'Isolation fessiers et quadriceps.',
            sets: [
              { setNumber: 1, targetReps: 10, targetWeightKg: 14 },
              { setNumber: 2, targetReps: 10, targetWeightKg: 14 },
              { setNumber: 3, targetReps: 10, targetWeightKg: 14 }
            ]
          }
        ]
      }
    ]
  },
  {
    id: 'prog_club_sante_bien_etre',
    title: 'Natif Body - Santé, Posture & Renforcement Doux (2-3 jours)',
    description: 'Programme club dédié au sport-santé : renforcement progressif, posture, mobilité articulaire et reprise d’énergie en toute sécurité.',
    objective: 'Santé, bien-être, posture et vitalité durable',
    level: 'Débutant',
    durationWeeks: 8,
    weeklyFrequency: 2,
    frequencyHebdo: 2,
    generalInstructions: 'Privilégier la qualité du mouvement, la respiration et l’écoute articulaire. Aucune charge brutale.',
    memberVisibleNotes: 'Chaque séance commence par 5 minutes de mobilité douce et se termine par un retour au calme.',
    isTemplate: true,
    programLocation: 'club',
    assignedUserIds: [],
    sessions: [
      {
        id: 'sess_club_sante_1',
        name: 'Séance 1 - Renforcement Doux & Dos',
        title: 'Séance 1 - Renforcement Doux & Dos',
        focus: 'Posture, Dos, Jambes & Mobilité',
        dayOfWeek: 'Mardi',
        estimatedDurationMinutes: 45,
        estimatedDurationMin: 45,
        exercises: [
          { id: 'se_cs_1', exerciseId: 'ex_hip_90_90', order: 1, sets: 2, reps: '8/côté', restSeconds: 45, coachNotes: 'Échauffement articulaire doux des hanches.' },
          { id: 'se_cs_2', exerciseId: 'ex_leg_press', order: 2, sets: 3, reps: '12-15', restSeconds: 75, coachNotes: 'Charge modérée et contrôlée, dos bien plaqué.' },
          { id: 'se_cs_3', exerciseId: 'ex_lat_pulldown', order: 3, sets: 3, reps: '12', restSeconds: 75, coachNotes: 'Ouverture thoracique et posture des omoplates.' },
          { id: 'se_cs_4', exerciseId: 'ex_db_press', order: 4, sets: 3, reps: '12', restSeconds: 60, coachNotes: 'Amplitude confortable avec haltères légers.' },
          { id: 'se_cs_5', exerciseId: 'ex_plank', order: 5, sets: 3, reps: '30-45s', restSeconds: 45, coachNotes: 'Gainage sur les genoux ou les pieds selon votre aisance.' }
        ]
      },
      {
        id: 'sess_club_sante_2',
        name: 'Séance 2 - Vitalité, Souffle & Renfo Global',
        title: 'Séance 2 - Vitalité, Souffle & Renfo Global',
        focus: 'Cardio doux, Équilibre & Tonus global',
        dayOfWeek: 'Jeudi',
        estimatedDurationMinutes: 45,
        estimatedDurationMin: 45,
        exercises: [
          { id: 'se_cs_6', exerciseId: 'ex_rower', order: 1, sets: 1, reps: '10 min', restSeconds: 60, coachNotes: 'Allure modérée, souffle maîtrisé.' },
          { id: 'se_cs_7', exerciseId: 'ex_glute_bridge', order: 2, sets: 3, reps: '15', restSeconds: 60, coachNotes: 'Activation fessiers & soutien lombaire.' },
          { id: 'se_cs_8', exerciseId: 'ex_bodyweight_lunges', order: 3, sets: 3, reps: '10/jambe', restSeconds: 60, coachNotes: 'Fentes arrière contrôlées pour protéger les genoux.' },
          { id: 'se_cs_9', exerciseId: 'ex_bird_dog', order: 4, sets: 3, reps: '10/côté', restSeconds: 45, coachNotes: 'Stabilité du tronc et coordination.' },
          { id: 'se_cs_10', exerciseId: 'ex_cat_cow', order: 5, sets: 2, reps: '10 cycles', restSeconds: 30, coachNotes: 'Retour au calme et relâchement dorsal.' }
        ]
      }
    ]
  },
  // ================= PROGRAMMES COMPLÉMENTAIRES DOMICILE & EXTÉRIEUR =================
  {
    id: 'prog_home_sante_bien_etre',
    title: 'Domicile & Extérieur — Santé, Mobilité & Bien-être',
    description: 'Séances complémentaires douces à réaliser à la maison ou au grand air pour entretenir votre mobilité, soulager le stress et renforcer votre posture.',
    objective: 'Santé, bien-être, souplesse & vitalité',
    level: 'Tous niveaux',
    durationWeeks: 8,
    weeklyFrequency: 2,
    frequencyHebdo: 2,
    generalInstructions: 'Sans matériel (un simple tapis suffit). Idéal en complément de vos séances au club Natif Body.',
    isTemplate: true,
    programLocation: 'domicile_exterieur',
    assignedUserIds: [],
    sessions: [
      {
        id: 'sess_home_sante_1',
        name: 'Domicile — Routine Dos, Mobilité & Posture (25 min)',
        title: 'Domicile — Routine Dos, Mobilité & Posture (25 min)',
        focus: 'Mobilité, Gainage profond & Détente',
        dayOfWeek: 'Libre (Domicile)',
        estimatedDurationMinutes: 25,
        estimatedDurationMin: 25,
        exercises: [
          { id: 'se_hs_1', exerciseId: 'ex_cat_cow', order: 1, sets: 3, reps: '10 cycles', restSeconds: 30, coachNotes: 'Déverrouillage complet de la colonne.' },
          { id: 'se_hs_2', exerciseId: 'ex_hip_90_90', order: 2, sets: 3, reps: '8/côté', restSeconds: 30, coachNotes: 'Souplesse des hanches en douceur.' },
          { id: 'se_hs_3', exerciseId: 'ex_bird_dog', order: 3, sets: 3, reps: '10/côté', restSeconds: 45, coachNotes: 'Renforcement postural sans impact.' },
          { id: 'se_hs_4', exerciseId: 'ex_glute_bridge', order: 4, sets: 3, reps: '15', restSeconds: 45, coachNotes: 'Soutien du bassin et des lombaires.' },
          { id: 'se_hs_5', exerciseId: 'ex_plank', order: 5, sets: 3, reps: '30-45s', restSeconds: 45, coachNotes: 'Respiration calme et profonde.' }
        ]
      },
      {
        id: 'sess_home_sante_2',
        name: 'Extérieur — Marche Active & Oxygénation (30 min)',
        title: 'Extérieur — Marche Active & Oxygénation (30 min)',
        focus: 'Cardio doux, Souffle & Bien-être mental',
        dayOfWeek: 'Libre (Extérieur)',
        estimatedDurationMinutes: 30,
        estimatedDurationMin: 30,
        exercises: [
          { id: 'se_hs_6', exerciseId: 'ex_brisk_walk_intervals', order: 1, sets: 1, reps: '30 min', restSeconds: 60, coachNotes: 'Alternez 3 min rapide / 2 min souple en plein air.' },
          { id: 'se_hs_7', exerciseId: 'ex_air_squat', order: 2, sets: 3, reps: '12', restSeconds: 45, coachNotes: 'En fin de sortie sur un banc ou dans un parc.' },
          { id: 'se_hs_8', exerciseId: 'ex_pushups', order: 3, sets: 3, reps: '10', restSeconds: 45, coachNotes: 'Possibilité de les faire mains sur un banc.' }
        ]
      }
    ]
  },
  {
    id: 'prog_home_perte_poids',
    title: 'Domicile & Extérieur — Cardio-Renfo & Dépense Énergétique',
    description: 'Séances complémentaires dynamiques sans matériel pour booster votre dépense calorique et votre endurance entre vos séances au club.',
    objective: 'Perte de poids, tonification & souffle',
    level: 'Tous niveaux',
    durationWeeks: 8,
    weeklyFrequency: 2,
    frequencyHebdo: 2,
    generalInstructions: 'Adaptez le rythme à votre souffle. Zéro matériel requis.',
    isTemplate: true,
    programLocation: 'domicile_exterieur',
    assignedUserIds: [],
    sessions: [
      {
        id: 'sess_home_pp_1',
        name: 'Domicile — Circuit Renfo & Cardio Doux (30 min)',
        title: 'Domicile — Circuit Renfo & Cardio Doux (30 min)',
        focus: 'Dépense énergétique & Tonification corps complet',
        dayOfWeek: 'Libre (Domicile)',
        estimatedDurationMinutes: 30,
        estimatedDurationMin: 30,
        exercises: [
          { id: 'se_hpp_1', exerciseId: 'ex_air_squat', order: 1, sets: 4, reps: '15', restSeconds: 45, coachNotes: 'Rythme dynamique et contrôlé.' },
          { id: 'se_hpp_2', exerciseId: 'ex_pushups', order: 2, sets: 4, reps: '10-12', restSeconds: 45, coachNotes: 'Sur les genoux ou pieds selon le niveau.' },
          { id: 'se_hpp_3', exerciseId: 'ex_bodyweight_lunges', order: 3, sets: 4, reps: '12/jambe', restSeconds: 45, coachNotes: 'Alternez jambe droite et gauche.' },
          { id: 'se_hpp_4', exerciseId: 'ex_glute_bridge', order: 4, sets: 3, reps: '15', restSeconds: 45, coachNotes: 'Enchaînez avec fluidité.' },
          { id: 'se_hpp_5', exerciseId: 'ex_plank', order: 5, sets: 3, reps: '45s', restSeconds: 45, coachNotes: 'Gainage solide sans bloquer la respiration.' }
        ]
      },
      {
        id: 'sess_home_pp_2',
        name: 'Extérieur — Sortie Endurance & Renfo Parc (35 min)',
        title: 'Extérieur — Sortie Endurance & Renfo Parc (35 min)',
        focus: 'Cardio plein air & Vitalité',
        dayOfWeek: 'Libre (Extérieur)',
        estimatedDurationMinutes: 35,
        estimatedDurationMin: 35,
        exercises: [
          { id: 'se_hpp_6', exerciseId: 'ex_brisk_walk_intervals', order: 1, sets: 1, reps: '30 min', restSeconds: 60, coachNotes: 'Marche rapide ou footing léger fractionné.' },
          { id: 'se_hpp_7', exerciseId: 'ex_bodyweight_lunges', order: 2, sets: 3, reps: '10/jambe', restSeconds: 45, coachNotes: 'Fentes dynamiques en plein air.' },
          { id: 'se_hpp_8', exerciseId: 'ex_cat_cow', order: 3, sets: 2, reps: '8 cycles', restSeconds: 30, coachNotes: 'Étirements doux au retour.' }
        ]
      }
    ]
  },
  {
    id: 'prog_home_renforcement',
    title: 'Domicile & Extérieur — Renforcement Global Sans Matériel',
    description: 'Séances complémentaires axées sur le renforcement musculaire, la tonification et le gainage, réalisables partout sans équipement.',
    objective: 'Renforcement, tonification & gainage',
    level: 'Tous niveaux',
    durationWeeks: 8,
    weeklyFrequency: 2,
    frequencyHebdo: 2,
    generalInstructions: 'Contrôlez bien chaque répétition (2 à 3 secondes à la descente) pour un travail musculaire optimal au poids du corps.',
    isTemplate: true,
    programLocation: 'domicile_exterieur',
    assignedUserIds: [],
    sessions: [
      {
        id: 'sess_home_renfo_1',
        name: 'Domicile — Renforcement Corps Complet (35 min)',
        title: 'Domicile — Renforcement Corps Complet (35 min)',
        focus: 'Renforcement musculaire & Gainage',
        dayOfWeek: 'Libre (Domicile)',
        estimatedDurationMinutes: 35,
        estimatedDurationMin: 35,
        exercises: [
          { id: 'se_hr_1', exerciseId: 'ex_air_squat', order: 1, sets: 4, reps: '15', restSeconds: 60, coachNotes: 'Descente lente sur 3 secondes.' },
          { id: 'se_hr_2', exerciseId: 'ex_pushups', order: 2, sets: 4, reps: '12', restSeconds: 60, coachNotes: 'Amplitude complète, corps bien aligné.' },
          { id: 'se_hr_3', exerciseId: 'ex_bodyweight_lunges', order: 3, sets: 3, reps: '12/jambe', restSeconds: 60, coachNotes: 'Gardez le buste fier.' },
          { id: 'se_hr_4', exerciseId: 'ex_glute_bridge', order: 4, sets: 4, reps: '15', restSeconds: 45, coachNotes: 'Marquez 2 secondes de pause en haut.' },
          { id: 'se_hr_5', exerciseId: 'ex_plank', order: 5, sets: 3, reps: '50s', restSeconds: 45, coachNotes: 'Gainage complet abdos & fessiers.' }
        ]
      },
      {
        id: 'sess_home_renfo_2',
        name: 'Extérieur — Renfo Parc & Cardio Actif (35 min)',
        title: 'Extérieur — Renfo Parc & Cardio Actif (35 min)',
        focus: 'Renforcement plein air & Souffle',
        dayOfWeek: 'Libre (Extérieur)',
        estimatedDurationMinutes: 35,
        estimatedDurationMin: 35,
        exercises: [
          { id: 'se_hr_6', exerciseId: 'ex_brisk_walk_intervals', order: 1, sets: 1, reps: '20 min', restSeconds: 60, coachNotes: 'Échauffement cardiovasculaire en extérieur.' },
          { id: 'se_hr_7', exerciseId: 'ex_pushups', order: 2, sets: 4, reps: '12', restSeconds: 60, coachNotes: 'Au sol ou mains sur un banc.' },
          { id: 'se_hr_8', exerciseId: 'ex_air_squat', order: 3, sets: 4, reps: '15', restSeconds: 60, coachNotes: 'Explosif à la montée, contrôlé à la descente.' },
          { id: 'se_hr_9', exerciseId: 'ex_bird_dog', order: 4, sets: 3, reps: '10/côté', restSeconds: 45, coachNotes: 'Gainage postural de finition.' }
        ]
      }
    ]
  }
];

export function getRecommendedHomeOutdoorProgramId(objectifPrioritaire?: string): string {
  const norm = (objectifPrioritaire || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  if (norm.includes('perdre') || norm.includes('mincir') || norm.includes('gras') || norm.includes('poids') || norm.includes('endurance')) {
    return 'prog_home_perte_poids';
  }
  if (norm.includes('muscl') || norm.includes('fort') || norm.includes('tonifi') || norm.includes('sculpter') || norm.includes('transformer')) {
    return 'prog_home_renforcement';
  }
  return 'prog_home_sante_bien_etre';
}

// Données de démonstration de séances déjà réalisées (pour Victor)
export const mockWorkoutLogs: ExecutedWorkoutLog[] = [
  {
    id: 'log_victor_1',
    clientId: 'u_client_1',
    sessionId: 'sess_fb_1',
    sessionTitle: 'Séance A - Force & Chaîne postérieure',
    startedAt: '2026-09-15 10:15',
    completedAt: '2026-09-15 11:10',
    durationMinutes: 55,
    overallFeeling: 'Adapté',
    energyLevel: 4,
    totalVolumeKg: 4850,
    totalReps: 114,
    personalRecordsAchieved: ['Nouveau PR Squat : 65 kg x 8'],
    notes: 'Super ressenti sur le squat ! Bonne congestion sur les bras en fin de séance.',
    exercises: [
      {
        exerciseId: 'ex_squat',
        exerciseName: 'Squat à la barre',
        sets: [
          { setNumber: 1, weightKg: 40, reps: 12, completed: true, timestamp: '10:20' },
          { setNumber: 2, weightKg: 60, reps: 10, completed: true, rpe: 7, timestamp: '10:23' },
          { setNumber: 3, weightKg: 62.5, reps: 10, completed: true, rpe: 8, timestamp: '10:26' },
          { setNumber: 4, weightKg: 65, reps: 8, completed: true, rpe: 8.5, timestamp: '10:30' },
        ]
      },
      {
        exerciseId: 'ex_bench_press',
        exerciseName: 'Développé couché à la barre',
        sets: [
          { setNumber: 1, weightKg: 30, reps: 12, completed: true, timestamp: '10:34' },
          { setNumber: 2, weightKg: 50, reps: 10, completed: true, rpe: 7, timestamp: '10:37' },
          { setNumber: 3, weightKg: 52.5, reps: 10, completed: true, rpe: 8, timestamp: '10:41' },
          { setNumber: 4, weightKg: 55, reps: 8, completed: true, rpe: 8.5, timestamp: '10:45' },
        ]
      },
      {
        exerciseId: 'ex_rowing_barre',
        exerciseName: 'Rowing barre buste penché',
        sets: [
          { setNumber: 1, weightKg: 45, reps: 10, completed: true, rpe: 7, timestamp: '10:49' },
          { setNumber: 2, weightKg: 47.5, reps: 10, completed: true, rpe: 8, timestamp: '10:53' },
          { setNumber: 3, weightKg: 50, reps: 10, completed: true, rpe: 8, timestamp: '10:56' },
        ]
      }
    ]
  },
  {
    id: 'log_victor_2',
    clientId: 'u_client_1',
    sessionId: 'sess_fb_2',
    sessionTitle: 'Séance B - Athlétisme & Densité',
    startedAt: '2026-09-17 17:30',
    completedAt: '2026-09-17 18:22',
    durationMinutes: 52,
    overallFeeling: 'Adapté',
    energyLevel: 5,
    totalVolumeKg: 5200,
    totalReps: 98,
    personalRecordsAchieved: ['Nouveau PR Deadlift : 90 kg x 6'],
    notes: 'Excellente forme aujourd’hui. Aucune douleur lombaire.',
    exercises: [
      {
        exerciseId: 'ex_deadlift',
        exerciseName: 'Soulevé de terre traditionnel',
        sets: [
          { setNumber: 1, weightKg: 60, reps: 8, completed: true, timestamp: '17:35' },
          { setNumber: 2, weightKg: 80, reps: 6, completed: true, rpe: 7, timestamp: '17:40' },
          { setNumber: 3, weightKg: 85, reps: 6, completed: true, rpe: 8, timestamp: '17:45' },
          { setNumber: 4, weightKg: 90, reps: 6, completed: true, rpe: 8.5, timestamp: '17:50' },
        ]
      }
    ]
  }
];

// Records personnels pour les tests (Victor)
export const mockPersonalRecords: PersonalRecord[] = [
  { id: 'pr_1', clientId: 'u_client_1', exerciseId: 'ex_squat', exerciseName: 'Squat à la barre', recordType: 'max_weight', value: 65, unit: 'kg', date: '2026-09-15' },
  { id: 'pr_2', clientId: 'u_client_1', exerciseId: 'ex_squat', exerciseName: 'Squat à la barre', recordType: 'est_1rm', value: 81, unit: 'kg', date: '2026-09-15' },
  { id: 'pr_3', clientId: 'u_client_1', exerciseId: 'ex_deadlift', exerciseName: 'Soulevé de terre', recordType: 'max_weight', value: 90, unit: 'kg', date: '2026-09-17' },
  { id: 'pr_4', clientId: 'u_client_1', exerciseId: 'ex_deadlift', exerciseName: 'Soulevé de terre', recordType: 'est_1rm', value: 108, unit: 'kg', date: '2026-09-17' },
  { id: 'pr_5', clientId: 'u_client_1', exerciseId: 'ex_bench_press', exerciseName: 'Développé couché', recordType: 'max_weight', value: 55, unit: 'kg', date: '2026-09-15' },
];

// Messages de coaching sportif
export const mockSportsMessages: SportsCoachMessage[] = [
  {
    id: 'sp_msg_1',
    clientId: 'u_client_1',
    senderId: 'u_coach_1',
    senderName: 'Nicolas Coach',
    senderRole: 'coach',
    content: 'Salut Victor ! Très belle séance mardi sur le squat, la profondeur était impeccable. On valide la charge de 65kg pour la semaine prochaine.',
    date: '2026-09-16 09:30'
  },
  {
    id: 'sp_msg_2',
    clientId: 'u_client_1',
    senderId: 'u_client_1',
    senderName: 'Victor',
    senderRole: 'client',
    content: 'Merci Nicolas ! J’ai bien ressenti les ischios aussi sur le RDL. Pas de courbature anormale.',
    date: '2026-09-16 11:15'
  }
];

// Demande de Bilan de forme en attente (démonstration initiale pour le Coach Admin)
export const mockPendingBilanRequests: BilanDeFormeRequest[] = [
  {
    id: 'bilan_req_demo_1',
    createdAt: '2026-09-18 10:45',
    status: 'en_attente',
    notesInternes: ['Contact téléphonique prévu ce soir à 18h30.'],
    data: {
      conditionPhysique: 'Moyenne',
      ressentis: [
        'Vite essoufflé',
        'Prise de poids et de gras',
        'Fatigue physique',
        'Stress'
      ],
      dureeSituation: 'Depuis environ 1 an et demi (changement de poste sédentaire)',
      aucuneContrainte: false,
      contraintesPhysiquesDetails: 'Entorse cheville droite en 2023, petite gêne récurrente lors des flexions profondes si mal échauffé. Éviter les impacts violents au début.',
      declic: 'Prise de conscience après avoir couru après mon train la semaine dernière, essoufflement anormal et envie de retrouver mon corps d’avant.',
      resultatsRecherches: [
        'Augmenter mon énergie et ma vitalité',
        'Perdre du poids, du gras ou mincir',
        'Me muscler, me dessiner ou être plus fort',
        'Faire baisser ma fatigue',
        'Retrouver confiance en moi'
      ],
      objectifPrioritaire: 'Perdre du poids, du gras ou mincir',
      premiersResultatsDelai: 'D’ici 1 à 2 mois',
      impactAttendu: 'Me sentir plus léger au quotidien, pouvoir remettre mes vêtements taille 40 et retrouver un dynamisme dans mon travail.',
      importancePersonnelle: 'Essentiel pour ma santé et pour être capable de jouer avec mes enfants sans être épuisé au bout de 10 minutes.',
      tempsPenseeReprise: 'J’y pense sérieusement depuis 4 mois.',
      frequenceHebdo: 3,
      disponibilites: {
        'Lundi': ['Midi', 'Soir'],
        'Mardi': ['Midi'],
        'Mercredi': ['Soir'],
        'Jeudi': ['Midi', 'Soir'],
        'Vendredi': ['Midi'],
        'Samedi': ['Matin']
      },
      encouragement: 'Ma compagne qui me soutient et veut aussi que je prenne soin de mon cœur.',
      demarrage: 'La semaine prochaine',
      nom: 'Martin',
      prenom: 'Camille',
      telephone: '06 12 34 56 78',
      meilleurHoraireContact: 'Entre 12h30 et 14h, ou après 18h',
      email: 'camille.martin@example.com',
      profession: 'Ingénieure de projet informatique',
      adressePostale: '14 rue des Lilas, 69003 Lyon'
    }
  }
];
