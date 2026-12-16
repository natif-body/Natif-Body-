export type Goal = 'sèche' | 'maintien' | 'prise_de_masse';
export type Role = 'admin' | 'coach' | 'client' | 'autonomous';
export type PermissionMode = 'locked' | 'semi' | 'autonomous';

export type SportQuestionnaireStatus = 
  | 'a_completer' 
  | 'en_cours' 
  | 'envoye' 
  | 'en_preparation' 
  | 'disponible';

export type NutritionQuestionnaireStatus = 
  | 'non_commence'
  | 'a_completer' 
  | 'en_cours' 
  | 'envoye' 
  | 'en_validation' 
  | 'disponible';

export interface SportQuestionnaireData {
  // Organisation des séances
  dureeSeance: string;
  lieuEntrainement: string;
  programmeDomicileExterieur?: 'oui_domicile_exterieur' | 'oui_domicile' | 'oui_exterieur' | 'non';
  joursPrivilegies: string[];
  formatSeances: string;

  // Expérience sportive
  pratiqueMusculation: string;
  dureePratique?: string;
  connaissanceAppareils: string;
  suiviProgrammePrecedent: string;
  activitesActuelles: string;
  aisanceSalle?: string;
  niveauSuivi?: string;
  sportPrepa?: string;
  formuleCoursCollectifs?: string;
  coursCollectifs?: string[];

  // Préférences
  typesEntrainement: string[];
  prioritesSanteBienEtre?: string[];
  appareilsPreferes: string[];
  exercicesRefuses?: string;
  inclureCardio: string;
  inclureMobilite: string;

  // Niveau actuel (facultatif)
  chargesReference?: {
    developpeCouche?: string;
    squat?: string;
    souleveDeTerre?: string;
    tractions?: string;
    developpeMilitaire?: string;
    autres?: string;
  };

  // Confirmation de sécurité
  contraintesExactes: boolean;
  nouvellesContraintesDetails?: string;

  submittedAt?: string;
  lastSavedAt?: string;
}

export interface User {
  pin?: string;
  id: string;
  role: Role;
  name: string;
  email: string;
  phone?: string;
  profession?: string;
  postalAddress?: string;
  createdAt?: string;
  avatar?: string;
  organizationId?: string;
  coachId?: string;
  publicCoachNote?: string;
  privateCoachNote?: string;
  objective?: Goal;
  objectiveDetails?: string;
  settings?: UserSettings;
  status?: 'pending' | 'active';
  hasNutriCoaching?: boolean;
  hasNatifFood?: boolean;
  hasNatifBody?: boolean;
  hasNatifTraining?: boolean;
  bilanDeForme?: BilanDeFormeData;
  assignedProgramId?: string;
  assignedHomeOutdoorProgramId?: string;
  painAlert?: string;
  // Parcours post-création membre
  sportQuestionnaireStatus?: SportQuestionnaireStatus;
  sportQuestionnaire?: SportQuestionnaireData;
  nutritionQuestionnaireStatus?: NutritionQuestionnaireStatus;
  sportProgramStatus?: 'a_preparer' | 'en_preparation' | 'disponible';
  sportCoachNotes?: string;
}

export interface GranularPermissions {
  baseKcal: boolean;
  proteinTarget: boolean;
  carbsTarget: boolean;
  fatTarget: boolean;
  meals: boolean;
  meal_matin: boolean;
  meal_midi: boolean;
  meal_soir: boolean;
  supplements: boolean;
  freeMeals: boolean;
  pmm_soir?: boolean;
}

export interface HistoryLog {
  id: string;
  clientId: string;
  authorName: string;
  date: string;
  description: string;
  oldValue?: string;
  newValue?: string;
}

export interface Message {
  id: string;
  clientId: string;
  senderId: string;
  content: string;
  date: string;
}

export interface ChangeRequest {
  id: string;
  clientId: string;
  clientName: string;
  date: string;
  field: string;
  requestMessage: string;
  aiProposal?: string;
  status: 'pending' | 'approved' | 'rejected' | 'modified';
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  date: string;
  read: boolean;
  type: 'info' | 'alert' | 'success';
}

export interface License {
  id: string;
  clientId: string;
  type: 'autonomous' | 'coaching' | 'premium' | 'trial';
  startDate: string;
  endDate: string;
  status: 'active' | 'expired' | 'suspended';
}

export interface Subscription {
  id: string;
  clientId: string;
  planName: string;
  price: number;
  interval: 'monthly' | 'yearly';
  nextBillingDate: string;
  status: 'active' | 'trial' | 'unpaid' | 'canceled';
}

export interface PlanVersion {
  id: string;
  clientId: string;
  date: string;
  name: string;
  settingsSnapshot: UserSettings;
  mealPlansSnapshot: MealPlanConfig[];
}

export interface UserSettings {
  gender?: 'M' | 'F';
  age?: number;
  bodyFatKnown?: boolean;
  heightCm?: number;
  dietIntensity?: string;
  mealsCount?: number;
  snacksCount?: number;
  timingPreference?: string;
  mealTypePreference?: 'solid' | 'liquid' | 'mixed';
  intolerances?: string[];
  desiredMeals?: string[];
  tastePreference?: 'salé' | 'sucré' | 'les_deux';
  breakfastPreference?: 'salé' | 'sucré' | 'aucun';
  dessertPreference?: 'oui' | 'parfois' | 'non';
  pmmSavorySides?: 'non' | 'oui';
  dessertTypes?: string[];
  dessertMeals?: ('Midi' | 'Soir')[];
  mealStructure?: 'gros_repas' | 'equilibres' | 'petits_repas';
  favoriteFoods?: string[];
  dislikedFoods?: string[];
  dietaryExclusions?: string[];
  dietaryRestriction?: string;
  mealCount?: number;
  snackCount?: number;
  trainingDays?: number;

  // Cuisine et format des repas
  cookingDesire?: 'oui' | 'simple' | 'assemblage' | 'non';
  planType?: ('recettes' | 'mixte' | 'assemblage' | 'simple')[];
  cookingDifficulty?: 'sans_cuisson' | 'tres_simple' | 'simple' | 'intermediaire' | 'peu_importe';
  cookingMeals?: ('Matin' | 'Midi' | 'Soir' | 'Collation' | 'Tous' | 'Aucun')[];
  kitchenEquipment?: string[];
  mealTextures?: string[];
  mealPrepPreference?: 'instant' | 'plusieurs_portions' | 'plusieurs_jours' | 'non';
  batchDays?: number; // nombre de jours préparés en une session (si plusieurs_jours)
  mealVariety?: 'different' | 'repetitif' | 'tres_repetitif';

  weightKg: number;
  bodyFatPercent?: number;
  bodyFatUnknown?: boolean;
  locks?: { foodPreferences?: boolean; nutritionalTargets?: boolean; lifestyle?: boolean };
  proteinTarget: number;
  carbsTarget?: number;
  fatsTarget?: number;
  baseKcal: number;
  trainingDaysPerWeek: number;
  permissionMode?: PermissionMode;
  lockedFields?: string[]; // Legacy, migrating to granularPermissions
  granularPermissions?: GranularPermissions;
  foodSources?: 'classic' | 'pmm' | 'mixed' | 'manual';
  allowedPmmIds?: string[];
  pmmDistribution?: 'midi_soir' | 'midi_only' | 'soir_only';
  allowedFoodIds?: string[];
  allowedSupplementIds?: string[];
  freeMealsPerWeek?: number;
  activePhase?: string;
  shops?: string[];
  activityLevel?: 'sédentaire' | 'légèrement_actif' | 'actif' | 'très_actif';
}

export interface CoachAlert {
  id: string;
  clientId: string;
  clientName: string;
  type: 'danger' | 'warning' | 'info';
  title: string;
  description: string;
  date: string;
}

export interface CheckIn {
  id: string;
  clientId: string;
  date: string;
  weight: number;
  waist?: number;
  bodyFat?: number;
  adherence: number;
  hunger: number; // 1-10
  energy: number; // 1-10
  sleep: number; // 1-10
  stress: number; // 1-10
  digestion: number; // 1-10
  notes: string;
  aiSummary?: string;
}

export type FoodFamily = 
  | 'Pains' | 'Viandes blanches' | 'Viandes rouges' | 'Poissons' | 'Fruits de mer' 
  | 'Œufs' | 'Charcuteries' | 'Protéines végétales' | 'Produits laitiers' | 'Fromages' 
  | 'Skyrs et fromages blancs' | 'Boissons végétales' | 'Féculents' | 'Pâtes' 
  | 'Riz et céréales' | 'Pommes de terre' | 'Wraps' | 'Légumineuses' | 'Fruits' 
  | 'Légumes' | 'Oléagineux' | 'Matières grasses' | 'Sauces et condiments' 
  | 'Céréales du petit-déjeuner' | 'Biscuits et produits sucrés' | 'Desserts' 
  | 'Boissons' | 'Produits surgelés' | 'Plats préparés' | 'Autres' | 'Compléments'
  | 'Poissons maigres' | 'Poissons gras' | 'Féculents et céréales' 
  | 'Oléagineux et graines' | 'Pains et assimilés' | 'Alternatives végétales' 
  | 'Produits sucrés' | 'Divers' | 'Non classé';

export type DominantMacro = 'Protéines' | 'Glucides' | 'Lipides' | 'Protéines + Lipides' | 'Protéines + Glucides' | 'Mixte' | 'Aucune';

export type ConservationState = 'Frais' | 'Surgelé' | 'Conserve' | 'Sec' | 'Non spécifié';

export interface Food {
  id: string;
  name: string;
  searchName?: string;
  barcode?: string;
  brand?: string;
  subBrand?: string;
  shop?: string;
  family?: FoodFamily;
  subFamily?: string;
  dominantMacro?: DominantMacro;
  conservation?: ConservationState;
  foodType?: 'generic' | 'custom';
  genericFoodId?: string; // ID of the generic equivalent if this is a branded food
  genericKey?: string; // Canonical group key (e.g. 'blanc_poulet', 'thon_naturel', 'skyr_nature')
  preparationState?: 'cru' | 'cuit' | 'egoutte' | 'nature' | 'sec' | string;
  ciqualCode?: string; // Reference code from Table Ciqual (Anses)
  kcal: number; // pour 100g ou 100ml ou 1 portion
  protein: number;
  carbs: number;
  sugar?: number;
  fat: number;
  saturatedFat?: number;
  fiber?: number;
  salt?: number;
  sodium?: number;
  unit: '100g' | '100ml' | 'portion' | string;
  portionSize?: number;
  ingredients?: string;
  allergens?: string[];
  labels?: string[];
  nutriScore?: string;
  reliability?: 'verifie' | 'complet' | 'partiel' | 'a_verifier' | 'communautaire';
  source?: string;
  lastChecked?: string;
  isPrivate?: boolean;
  ownerId?: string;
  country?: string;
  imageUrl?: string;
}

export interface PrepMyMeal {
  id: string;
  name: string;
  kcal: number;
  protein: number;
  carbs: number;
  fat: number; // pour 1000g
  ranking: string;
}

export interface ExtraMeal {
  id: string;
  clientId: string;
  date: string;
  time: string;
  description: string;
  photoUrl?: string;
  itemsIdentified: string[];
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
  confidence: "fiable" | "approximative" | "à préciser";
  mealsConsumedBefore: string[];
  status: "applied" | "modified" | "cancelled" | "replaced";
  recalculatedPlan?: MealPlanConfig;
}

export interface DailyTracking {
  clientId: string;
  date: string; // YYYY-MM-DD
  weight?: number;
  waist?: number;
  isTraining: boolean;
  targetKcal: number;
  actualKcal?: number;
  steps?: number;
  sleepHours?: number;
  performance: 'baisse' | 'stable' | 'hausse' | '';
  notes: string;
  creatineStarted: boolean;
  photos?: { face?: string, profil?: string, dos?: string };
  freeMeals?: { mealName: string, description: string, photo?: string }[];
}

export interface Supplement {
  id: string;
  name: string;
  dose: string;
  kcal: number;
  protein?: number;
  carbs?: number;
  fat?: number;
  active: boolean;
  startDate?: string;
}

export interface MealItem { foodId: string; quantity: number; }
export interface CustomMeal { 
  name: string; 
  items: MealItem[]; 
  pmms?: { id: string; quantity: number; }[]; 
  recipeId?: string;
}
export interface MealPlanConfig {
  clientId?: string;
  id: string;
  dayType: 'Training' | 'Repos';
  prepMyMealId: string;
  pmmDistribution?: 'midi_soir' | 'midi_only' | 'soir_only';
  wheyG: number;
  avoineG: number;
  fruitsRougesG: number;
  bjorgMl: number;
  bananeG: number;
  painSeigleG: number;
  beurreCacahuetesG: number;
  skyrG: number;
  soupeMl: number;
  huileOliveG: number;
  omega3Dose: number; // 1 dose = 3 caps = 27 kcal
  isCustom?: boolean;
  customMeals?: CustomMeal[];
}

export interface BloodTestMarker {
  name: string;
  value: number | string;
  unit: string;
  minRange?: number | string | null;
  maxRange?: number | string | null;
  status: 'dans la norme' | 'bas' | 'haut' | 'à surveiller' | 'données insuffisantes';
}

export interface SuggestedSupplement {
  name: string;
  reason: string;
}

export interface BloodTest {
  id: string;
  clientId: string;
  date: string;
  markers: BloodTestMarker[];
  synthesis: string[];
  suggestedSupplements: SuggestedSupplement[];
}

export interface Activity {
  id: string;
  clientId: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM:SS
  description: string;
  activityType?: string;
  duration?: number; // minutes
  intensity?: 'Légère' | 'Modérée' | 'Intense';
  distance?: number;
  steps?: number;
  kcal: number;
  confidence: "fiable" | "approximative" | "à préciser";
  source: 'Calcul Natif Food' | 'Calcul NutriCoaching' | 'Saisie manuelle' | 'Objet connecté';
  status: 'Intégrée au bilan' | 'Plan rééquilibré' | 'Sans modification du plan' | 'Modifiée' | 'Supprimée';
  recalculatedPlan?: MealPlanConfig;
  appliedFactor?: number; // Percentage of calories reintegrated
}

// ================= Natif Body - Bilan de Forme =================

export interface BilanDeFormeData {
  conditionPhysique: 'Mauvaise' | 'Moyenne' | 'Excellente';
  ressentis: string[];
  dureeSituation: string;
  aucuneContrainte: boolean;
  contraintesPhysiquesDetails: string;
  // Mode de vie & Habitudes
  sommeil?: string;
  stress?: number; // 1-10
  eauParJour?: string;
  tabac?: string; // Ex: Non-fumeur, Occasionnel, Tous les jours
  alimentationType?: string; // Ex: Équilibrée, Désordonnée, etc.
  alimentationContraintes?: string; // Ex: Aucune, Végétarien, Sans gluten...
  activitePhysiqueNiveau?: string; // Ex: Sédentaire, Léger, Modéré, Intense
  activitePhysiqueDetails?: string; // Ex: Vélo et marche
  determination?: number; // 1-10
  declic: string;
  resultatsRecherches: string[];
  objectifPrioritaire: string;
  premiersResultatsDelai: string;
  impactAttendu: string;
  importancePersonnelle: string;
  tempsPenseeReprise: string;
  frequenceHebdo: number;
  disponibilites: { [jour: string]: string[] };
  encouragement: string;
  demarrage: 'Aujourd’hui' | 'La semaine prochaine';
  nom: string;
  prenom: string;
  sexe?: 'Homme' | 'Femme';
  dateNaissance?: string;
  age?: number;
  tailleCm?: number;
  poidsKg?: number;
  telephone: string;
  meilleurHoraireContact: string;
  email: string;
  profession: string;
  adressePostale: string;
  date?: string;
}

export interface BilanDeFormeRequest {
  id: string;
  createdAt: string;
  status: 'en_attente' | 'refuse' | 'valide';
  data: BilanDeFormeData;
  notesInternes?: string[];
  createdUserId?: string;
  createdUserPin?: string;
  createdUserEmail?: string;
}

// ================= Natif Body - Coaching Sportif & Carnet d'entraînement =================

export type ExerciseCategory = 'musculation' | 'cardio' | 'mobilite' | 'renforcement' | 'preparation_physique' | 'fonctionnel';

export interface ExerciseItem {
  id: string;
  name: string;
  category?: ExerciseCategory;
  primaryMuscle?: string;
  targetMuscle?: string;
  secondaryMuscles?: string[];
  equipment: string;
  level?: 'debutant' | 'intermediaire' | 'avance' | 'Débutant' | 'Intermédiaire' | 'Avancé';
  videoUrl?: string;
  instructions: string;
  technicalTips?: string[];
  commonErrors?: string[];
  breathing?: string;
  variants?: string[];
  replacementExerciseIds?: string[];
  precautions?: string;
  isCustom?: boolean;
}

export type SetSchemeType = 
  | 'classique' 
  | 'echauffement' 
  | 'drop_set' 
  | 'degressive' 
  | 'pyramidale' 
  | 'rest_pause' 
  | 'myo_reps' 
  | 'echec' 
  | 'partielle' 
  | 'emom' 
  | 'amrap' 
  | 'intervalles' 
  | 'temps' 
  | 'distance';

export interface PlannedSet {
  setNumber: number;
  isWarmup?: boolean;
  targetReps?: number | string;
  targetWeightKg?: number;
  percent1RM?: number;
  targetDurationSec?: number;
  targetDistanceM?: number;
  tempo?: string;
  targetRpe?: number;
  targetRir?: number;
}

export interface SessionExercise {
  id?: string;
  exerciseId: string;
  exerciseName?: string;
  customExerciseName?: string;
  order?: number;
  sets: number | PlannedSet[];
  plannedSets?: PlannedSet[];
  reps?: string;
  targetWeightKg?: number;
  restSeconds?: number;
  groupType?: 'single' | 'superset' | 'biset' | 'triset' | 'giant_set' | 'circuit';
  groupId?: string;
  setScheme?: SetSchemeType;
  targetRestSeconds?: number;
  coachNotes?: string;
  targetProgression?: string;
  alternativeExerciseIds?: string[];
}

export type WorkoutExercise = SessionExercise;

export interface WorkoutSession {
  id: string;
  name?: string;
  title?: string;
  focus?: string;
  dayOfWeek?: number | string;
  description?: string;
  exercises: SessionExercise[];
  estimatedDurationMinutes?: number;
  estimatedDurationMin?: number;
}

export interface WorkoutWeek {
  weekNumber: number;
  title?: string;
  isDeload?: boolean;
  sessions: WorkoutSession[];
}

export interface WorkoutProgram {
  id: string;
  title: string;
  description: string;
  objective?: string;
  level?: 'Débutant' | 'Intermédiaire' | 'Avancé' | string;
  durationWeeks?: number;
  weeklyFrequency?: number;
  frequencyHebdo?: number;
  startDate?: string;
  endDate?: string;
  generalInstructions?: string;
  memberVisibleNotes?: string;
  privateCoachNotes?: string;
  isTemplate?: boolean;
  programLocation?: 'club' | 'domicile_exterieur';
  assignedUserIds: string[];
  sessions?: WorkoutSession[];
  weeks?: WorkoutWeek[];
  archived?: boolean;
}

export interface ExecutedSetLog {
  setNumber: number;
  weightKg: number;
  reps: number;
  durationSec?: number;
  distanceM?: number;
  rpe?: number;
  rir?: number;
  completed: boolean;
  timestamp?: string;
}

export interface ExecutedExerciseLog {
  exerciseId: string;
  exerciseName: string;
  sets: ExecutedSetLog[];
  replacedByExerciseId?: string;
  replacementReason?: string;
  painReported?: string;
  notes?: string;
}

export interface ExecutedWorkoutLog {
  id: string;
  clientId?: string;
  userId?: string;
  userName?: string;
  sessionId: string;
  sessionName?: string;
  sessionTitle?: string;
  programId?: string;
  date?: string;
  startedAt?: string;
  completedAt?: string;
  durationMinutes: number;
  exercises: ExecutedExerciseLog[];
  feeling?: string;
  overallFeeling?: 'Très difficile' | 'Difficile' | 'Adapté' | 'Facile' | 'Trop facile';
  energyLevel?: number;
  painReported?: string;
  reportedPain?: string;
  notes?: string;
  totalVolumeKg: number;
  totalReps?: number;
  personalRecordsAchieved?: string[];
  offlineQueued?: boolean;
}

export interface PersonalRecord {
  id: string;
  clientId?: string;
  userId?: string;
  exerciseId: string;
  exerciseName: string;
  maxWeightKg?: number;
  reps?: number;
  recordType?: 'max_weight' | 'max_reps' | 'est_1rm' | 'max_volume';
  value?: number;
  unit?: string;
  date: string;
}

export interface SportsCoachMessage {
  id: string;
  clientId?: string;
  senderId: string;
  senderName: string;
  senderRole: 'coach' | 'client';
  receiverId?: string;
  receiverName?: string;
  content: string;
  date?: string;
  timestamp?: string;
  mediaUrl?: string;
  mediaType?: 'image' | 'video' | 'voice';
  isPainReport?: boolean;
}

