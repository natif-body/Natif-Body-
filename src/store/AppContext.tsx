import { comprehensiveFoodsDB } from '../data/foodsDB';
import { genericFoodsDB } from '../data/genericFoodsDB';
import React, { createContext, useContext, useEffect, useState, ReactNode, useRef, useCallback } from 'react';
import {
  onAuthStateChanged, signInWithEmailAndPassword, signInAnonymously, signOut, createUserWithEmailAndPassword,
  sendEmailVerification, User as FirebaseUser,
} from 'firebase/auth';
import { doc, getDoc, getDocs, setDoc, collection, query, where, writeBatch, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';
import { CloudSync, Session, SyncKey, CATALOG_KEYS, docIdOf, generateActivationCode } from '../lib/cloudSync';
import { 
  Food, 
  PrepMyMeal, 
  MealPlanConfig, 
  Supplement, 
  DailyTracking,
  ExtraMeal,
  BloodTest, 
  UserSettings,
  User,
  CoachAlert,
  HistoryLog,
  Message,
  ChangeRequest,
  Notification,
  License,
  Subscription,
  CheckIn,
  Activity,
  ExerciseItem,
  WorkoutProgram,
  ExecutedWorkoutLog,
  PersonalRecord,
  SportsCoachMessage,
  BilanDeFormeData,
  BilanDeFormeRequest,
  SportQuestionnaireData,
  SportQuestionnaireStatus
} from '../types';
import { 
  defaultFoods, 
  defaultPrepMyMeals, 
  defaultSupplements, 
  defaultMealPlans, 
  defaultSettings,
  mockUsers,
  mockAlerts,
  mockHistory,
  mockMessages,
  mockChangeRequests,
  mockNotifications,
  mockLicenses,
  mockSubscriptions,
  mockCheckIns
} from '../data/defaultData';
import {
  defaultExercises,
  defaultWorkoutPrograms,
  mockWorkoutLogs,
  mockPersonalRecords,
  mockSportsMessages,
  mockPendingBilanRequests,
  getProgramSessions,
  getRecommendedHomeOutdoorProgramId
} from '../data/sportsData';

interface AppState {
  currentUser: User;
  users: User[];
  alerts: CoachAlert[];
  history: HistoryLog[];
  messages: Message[];
  changeRequests: ChangeRequest[];
  notifications: Notification[];
  licenses: License[];
  subscriptions: Subscription[];
  checkIns: CheckIn[];
  settings: UserSettings;
  foods: Food[];
  prepMyMeals: PrepMyMeal[];
  supplements: Supplement[];
  mealPlans: MealPlanConfig[];
  tracking: DailyTracking[];
  extras: ExtraMeal[];
  activities: Activity[];
  bloodTests: BloodTest[];
  // Natif Body Sports & Bilan
  exercises: ExerciseItem[];
  workoutPrograms: WorkoutProgram[];
  workoutLogs: ExecutedWorkoutLog[];
  personalRecords: PersonalRecord[];
  sportsMessages: SportsCoachMessage[];
  bilanRequests: BilanDeFormeRequest[];
}

interface AppContextProps extends AppState {
  authStatus: AuthStatus;
  syncError: string | null;
  clearSyncError: () => void;
  signIn: (email: string, password: string) => Promise<void>;
  signOutUser: () => Promise<void>;
  activateAccount: (email: string, code: string, password: string) => Promise<void>;
  createStaffPassword: (email: string, password: string) => Promise<void>;
  enterTestMode: () => Promise<void>;
  testModeEnabled: boolean;
  isTester: boolean;
  isStaffSession: boolean;
  viewingAs: string | null;
  viewAs: (userId: string | null) => void;
  registerFromBilan: (data: BilanDeFormeData, password: string) => Promise<User>;
  setCurrentUser: (user: User) => void;
  addUser: (user: User) => void;
  deleteUser: (id: string) => void;
  updateUser: (id: string, updates: Partial<User>) => void;
  updateSettings: (settings: Partial<UserSettings>) => void;
  updateFood: (id: string, food: Partial<Food>) => void;
  addFood: (food: Food) => void;
  deleteFood: (id: string) => void;
  updatePrepMyMeal: (id: string, pmm: Partial<PrepMyMeal>) => void;
  addPrepMyMeal: (pmm: PrepMyMeal) => void;
  deletePrepMyMeal: (id: string) => void;
  addSupplement: (supplement: Supplement) => void;
  updateSupplement: (id: string, supplement: Partial<Supplement>) => void;
  deleteSupplement: (id: string) => void;
  updateMealPlan: (id: string, plan: Partial<MealPlanConfig>) => void;
  addTracking: (track: DailyTracking) => void;
  addExtra: (extra: ExtraMeal) => void;
  updateExtra: (id: string, updates: Partial<ExtraMeal>) => void;
  addActivity: (activity: Activity) => void;
  updateActivity: (id: string, updates: Partial<Activity>) => void;
  deleteActivity: (id: string) => void;
  addBloodTest: (test: BloodTest) => void;
  deleteBloodTest: (id: string) => void;
  addCheckIn: (checkIn: CheckIn) => void;
  updateTracking: (clientId: string, date: string, track: Partial<DailyTracking>) => void;
  getTrackingByDate: (clientId: string, date: string) => DailyTracking | undefined;
  addChangeRequest: (req: ChangeRequest) => void;
  updateChangeRequestStatus: (id: string, status: ChangeRequest['status']) => void;
  markAllChangeRequestsTreated: () => void;
  markNotificationRead: (id: string) => void;
  addNotification: (notification: Notification) => void;
  addMessage: (msg: Omit<Message, 'id'>) => void;
  // Natif Body Sports & Bilan methods
  addBilanRequest: (data: BilanDeFormeData) => { requestId: string; user: User };
  updateBilanRequestStatus: (id: string, status: BilanDeFormeRequest['status'], note?: string) => void;
  addBilanInternalNote: (id: string, note: string) => void;
  deleteBilanRequest: (id: string) => void;
  createMemberFromBilan: (requestId: string, initialProgramId?: string) => User;
  addExercise: (exercise: ExerciseItem) => void;
  updateExercise: (id: string, updates: Partial<ExerciseItem>) => void;
  deleteExercise: (id: string) => void;
  addWorkoutProgram: (program: WorkoutProgram) => void;
  updateWorkoutProgram: (id: string, updates: Partial<WorkoutProgram>) => void;
  deleteWorkoutProgram: (id: string) => void;
  assignProgramToUser: (programId: string, userId: string) => void;
  addWorkoutLog: (log: ExecutedWorkoutLog) => void;
  addPersonalRecord: (pr: PersonalRecord) => void;
  addSportsMessage: (msg: Omit<SportsCoachMessage, 'id'>) => void;
  reportPainAlert: (userId: string, painDescription: string) => void;
  clearPainAlert: (userId: string) => void;
  activateNutriCoachingForUser: (userId: string) => void;
  activateUserNatifFood: (userId: string) => void;
  removeUserNatifFood: (userId: string) => void;
  activateUserNatifTraining: (userId: string, programId?: string) => void;
  removeUserNatifTraining: (userId: string) => void;
  saveSportQuestionnaire: (userId: string, data: SportQuestionnaireData, isDraft?: boolean) => void;
  submitNutriCoachingWizard: (userId: string, settings: UserSettings) => void;
  validateAndSendSportProgram: (userId: string, programId: string, coachNotes?: string, homeOutdoorProgramId?: string | null) => void;
  validateAndSendNutriPlan: (userId: string) => void;
}

export type AuthStatus = 'loading' | 'signed_out' | 'syncing' | 'ready' | 'unverified' | 'no_account';

export const GUEST_USER: User = { id: 'guest', role: 'client', name: '', email: '' } as User;

function authErrorMessage(err: any): string {
  const code = err?.code || '';
  if (code.includes('invalid-credential') || code.includes('wrong-password') || code.includes('user-not-found'))
    return 'E-mail ou mot de passe incorrect.';
  if (code.includes('email-already-in-use'))
    return 'Un compte existe déjà avec cet e-mail. Connecte-toi avec ton mot de passe.';
  if (code.includes('weak-password')) return 'Le mot de passe doit contenir au moins 6 caractères.';
  if (code.includes('invalid-email')) return "L'adresse e-mail n'est pas valide.";
  if (code.includes('too-many-requests')) return 'Trop de tentatives. Réessaie dans quelques minutes.';
  if (code.includes('network')) return 'Pas de connexion internet.';
  return err?.message || 'Erreur de connexion.';
}

function buildBilanObjects(data: BilanDeFormeData): { newUser: User; newRequest: BilanDeFormeRequest } {
  const ts = Date.now();
  const newId = `bilan_req_${ts}`;
  const newUserId = `u_member_${ts}`;
  const now = new Date();
  const dateStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  const fullName = `${data.prenom} ${data.nom}`.trim() || 'Nouvel Adhérent';
  const memberEmail = (data.email || '').trim().toLowerCase();

  const newUser: User = {
    id: newUserId,
    role: 'client',
    name: fullName,
    email: memberEmail,
    phone: data.telephone,
    profession: data.profession,
    postalAddress: data.adressePostale,
    createdAt: dateStr,
    status: 'pending',
    hasNatifBody: true,
    hasNatifTraining: true,
    hasNutriCoaching: true,
    hasNatifFood: true,
    bilanDeForme: { ...data, date: dateStr },
    sportQuestionnaireStatus: 'a_completer',
    nutritionQuestionnaireStatus: 'a_completer',
    sportProgramStatus: 'a_preparer',
    assignedProgramId: undefined,
    painAlert: !data.aucuneContrainte && data.contraintesPhysiquesDetails ? data.contraintesPhysiquesDetails : undefined
  };

  const newRequest: BilanDeFormeRequest = {
    id: newId,
    createdAt: dateStr,
    status: 'valide',
    data: { ...data, date: dateStr },
    notesInternes: [`Compte créé par l'adhérent à l'envoi du bilan (identifiant : ${memberEmail}).`],
    createdUserId: newUserId,
    createdUserEmail: memberEmail
  };
  return { newUser, newRequest };
}

const AppContext = createContext<AppContextProps | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppState>(() => {
    const saved: string | null = null; // Les données viennent désormais de Firestore (voir CloudSync)
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        let loadedUsers = parsed.users || mockUsers;
        
        // Fix for legacy duplicate IDs & ensure Victor settings
        let victor = loadedUsers.find(u => u.name === 'Victor');
        let julie = loadedUsers.find(u => u.name === 'Julie');
        if (victor && julie && victor.id === julie.id) {
            victor.id = 'u_client_1';
            julie.id = 'u_client_2';
            if (parsed.currentUser && parsed.currentUser.name === 'Victor') {
                parsed.currentUser.id = 'u_client_1';
            }
        }
        if (victor && victor.hasNutriCoaching !== false && victor.hasNatifFood !== false) {
          const defaultVictor = mockUsers.find(u => u.name === 'Victor');
          victor.settings = {
            ...defaultVictor?.settings,
            ...victor.settings,
            allowedFoodIds: (victor.settings?.allowedFoodIds && victor.settings.allowedFoodIds.length > 0)
              ? victor.settings.allowedFoodIds.filter(id => id !== 'f_omega3' && id !== 'f_whey')
              : defaultVictor?.settings?.allowedFoodIds,
            allowedSupplementIds: (victor.settings?.allowedSupplementIds && victor.settings.allowedSupplementIds.length > 0)
              ? victor.settings.allowedSupplementIds
              : ['sup_44', 'sup_45', 'sup_43', 'sup_54'],
            allowedPmmIds: (victor.settings?.allowedPmmIds && victor.settings.allowedPmmIds.length > 0)
              ? victor.settings.allowedPmmIds
              : defaultVictor?.settings?.allowedPmmIds,
            baseKcal: victor.settings?.baseKcal !== undefined ? victor.settings.baseKcal : 3010,
          };
        }

        const adminExists = loadedUsers.some((u: any) => u.role === 'admin');
        if (!adminExists) {
            const admin = mockUsers.find(u => u.role === 'admin');
            if (admin) loadedUsers = [admin, ...loadedUsers];
        }

        // Migration: Ensure all users have Natif Training & Natif Food flags and canonical settings normalized
        loadedUsers = loadedUsers.map((u: User) => {
          const nutriEnabled = u.hasNatifFood !== undefined ? u.hasNatifFood : (u.hasNutriCoaching !== undefined ? u.hasNutriCoaching : true);
          const trainingEnabled = u.hasNatifTraining !== undefined ? u.hasNatifTraining : (u.hasNatifBody !== undefined ? u.hasNatifBody : true);
          const normMeals = u.settings?.mealsCount ?? u.settings?.mealCount ?? 3;
          const normSnacks = u.settings?.snacksCount ?? u.settings?.snackCount ?? 0;
          const normTrainingDays = u.settings?.trainingDaysPerWeek ?? u.settings?.trainingDays ?? 4;
          const normalizedSettings = u.settings ? {
            ...u.settings,
            mealsCount: normMeals,
            mealCount: normMeals,
            snacksCount: normSnacks,
            snackCount: normSnacks,
            trainingDaysPerWeek: normTrainingDays,
            trainingDays: normTrainingDays,
          } : undefined;
          return {
            ...u,
            phone: u.phone || u.bilanDeForme?.telephone,
            profession: u.profession || u.bilanDeForme?.profession,
            postalAddress: u.postalAddress || u.bilanDeForme?.adressePostale,
            createdAt: u.createdAt || u.bilanDeForme?.date || '2026-01-15',
            hasNutriCoaching: nutriEnabled,
            hasNatifFood: nutriEnabled,
            hasNatifBody: trainingEnabled,
            hasNatifTraining: trainingEnabled,
            settings: normalizedSettings,
            assignedProgramId: u.assignedProgramId || ((trainingEnabled && u.role === 'client') ? 'prog_fullbody_sante' : undefined)
          };
        });

        let curUser = parsed.currentUser || loadedUsers[2] || mockUsers[2];
        const curNutriEnabled = curUser.hasNatifFood !== undefined ? curUser.hasNatifFood : (curUser.hasNutriCoaching !== undefined ? curUser.hasNutriCoaching : true);
        const curTrainingEnabled = curUser.hasNatifTraining !== undefined ? curUser.hasNatifTraining : (curUser.hasNatifBody !== undefined ? curUser.hasNatifBody : true);
        curUser = {
          ...curUser,
          hasNutriCoaching: curNutriEnabled,
          hasNatifFood: curNutriEnabled,
          hasNatifBody: curTrainingEnabled,
          hasNatifTraining: curTrainingEnabled,
          assignedProgramId: curUser.assignedProgramId || ((curTrainingEnabled && curUser.role === 'client') ? 'prog_fullbody_sante' : undefined)
        };

        return {
          currentUser: curUser,
          users: loadedUsers,
          alerts: parsed.alerts || mockAlerts,
          history: parsed.history || mockHistory,
          messages: parsed.messages || mockMessages,
          changeRequests: parsed.changeRequests || mockChangeRequests,
          notifications: parsed.notifications || mockNotifications,
          licenses: parsed.licenses || mockLicenses,
          subscriptions: parsed.subscriptions || mockSubscriptions,
          checkIns: parsed.checkIns || mockCheckIns,
          settings: parsed.settings || defaultSettings,
          foods: (function() {
            const loadedFoods = parsed.foods || [];
            const systemIds = new Set(comprehensiveFoodsDB.map(f => f.id));
            const userFoods = loadedFoods.filter((f: any) => !systemIds.has(f.id) && f.id && !f.id.startsWith('f_'));
            
            // Unique map with genericFoodsDB taking first priority for generic IDs
            const foodMap = new Map<string, Food>();
            for (const gf of genericFoodsDB) {
              foodMap.set(gf.id, { ...gf, foodType: 'generic', brand: 'Générique', shop: 'Général' });
            }
            for (const df of defaultFoods) {
              if (!foodMap.has(df.id)) foodMap.set(df.id, df);
            }
            for (const cf of comprehensiveFoodsDB) {
              if (!foodMap.has(cf.id)) foodMap.set(cf.id, cf);
            }
            for (const uf of userFoods) {
              if (!foodMap.has(uf.id)) foodMap.set(uf.id, uf);
            }
            const allFoods = Array.from(foodMap.values()).filter(f => f.id !== 'f_omega3' && f.id !== 'f_whey' && f.family !== 'Compléments');
            return allFoods.map(f => {
              const customKeywords = ['auchan', 'carrefour', 'alpro', 'nutripure', 'prep my meal', 'bjorg', 'isolate', 'creapure', 'epax', 'monoprix', 'leclerc', 'intermarché', 'lidl', 'aldi', 'fleury', 'herta', 'danone', 'yoplait', 'alvalle', 'bonduelle'];
              const lowerName = (f.name || '').toLowerCase();
              const hasBrand = f.brand && f.brand !== 'Générique';
              const hasShop = f.shop && f.shop !== 'Général' && f.shop !== 'Toutes les enseignes';
              const isCustom = f.foodType === 'custom' || (!f.foodType && (hasBrand || hasShop || customKeywords.some(keyword => lowerName.includes(keyword))));
              return { 
                ...f, 
                name: f.name || 'Aliment',
                kcal: Math.round(Number(f.kcal) || 0),
                protein: Number((Number(f.protein) || 0).toFixed(1)),
                carbs: Number((Number(f.carbs) || 0).toFixed(1)),
                fat: Number((Number(f.fat) || 0).toFixed(1)),
                foodType: f.foodType || (isCustom ? 'custom' : 'generic') 
              };
            });
          })(),
          prepMyMeals: (function() {
            let loaded = parsed.prepMyMeals?.length ? parsed.prepMyMeals : defaultPrepMyMeals;
            return loaded.map((p: any) => {
              const defaultMatch = defaultPrepMyMeals.find(d => d.id === p.id);
              if (defaultMatch) {
                return { ...p, ...defaultMatch, ranking: '1 kg' };
              }
              return p.ranking === 'XL' ? { ...p, ranking: '1 kg' } : p;
            });
          })(),
          supplements: (function() {
            let loaded = parsed.supplements?.length ? parsed.supplements : defaultSupplements;
            const existingIds = new Set(loaded.map(s => s.id));
            const missingDefaults = defaultSupplements.filter(ds => !existingIds.has(ds.id));
            if (missingDefaults.length > 0) {
              loaded = [...loaded, ...missingDefaults];
            }
            return loaded.map((s: Supplement) => 
              s.name === 'Whey isolate' || s.name === 'Whey isolate Nutripure' ? { ...s, name: 'Whey isolate Nutripure', dose: s.dose === 'Variable' ? '30g' : s.dose, kcal: 112, protein: 28.2, carbs: 0.4, fat: 0.1 } : s
            );
          })(),
          mealPlans: (function() {
            let loaded = parsed.mealPlans?.length ? parsed.mealPlans : defaultMealPlans;
            loaded = loaded.map((plan: any) => {
              if (plan.customMeals && Array.isArray(plan.customMeals)) {
                return {
                  ...plan,
                  customMeals: plan.customMeals.map((m: any) => ({
                    ...m,
                    items: Array.isArray(m.items) ? m.items : [],
                    pmms: Array.isArray(m.pmms) ? m.pmms : []
                  }))
                };
              }
              return plan;
            });
            if (!loaded.find((m: any) => m.prepMyMealId === 'sans_pmm')) {
              loaded = [
                ...loaded,
                { id: 'mp_sans_pmm_t', dayType: 'Training', prepMyMealId: 'sans_pmm', wheyG: 40, avoineG: 60, fruitsRougesG: 150, bjorgMl: 300, bananeG: 150, painSeigleG: 60, beurreCacahuetesG: 30, skyrG: 200, soupeMl: 250, huileOliveG: 20, omega3Dose: 1 },
                { id: 'mp_sans_pmm_r', dayType: 'Repos', prepMyMealId: 'sans_pmm', wheyG: 40, avoineG: 40, fruitsRougesG: 150, bjorgMl: 300, bananeG: 100, painSeigleG: 40, beurreCacahuetesG: 30, skyrG: 200, soupeMl: 250, huileOliveG: 20, omega3Dose: 1 }
              ];
            }
            return loaded;
          })(),
          tracking: parsed.tracking || [],
          bloodTests: parsed.bloodTests || [],
          extras: parsed.extras || [],
          activities: parsed.activities || [],
          // Natif Body
          exercises: (function() {
            const loaded = parsed.exercises?.length ? parsed.exercises : defaultExercises;
            const existingIds = new Set(loaded.map((e: ExerciseItem) => e.id));
            const missing = defaultExercises.filter(de => !existingIds.has(de.id));
            return missing.length > 0 ? [...loaded, ...missing] : loaded;
          })(),
          workoutPrograms: (function() {
            const loaded = parsed.workoutPrograms?.length ? parsed.workoutPrograms : defaultWorkoutPrograms;
            const existingIds = new Set(loaded.map((p: WorkoutProgram) => p.id));
            const missing = defaultWorkoutPrograms.filter(dp => !existingIds.has(dp.id));
            const merged = missing.length > 0 ? [...loaded, ...missing] : loaded;
            return merged.map((p: WorkoutProgram) => {
              const sessions = getProgramSessions(p);
              const defaultMatch = defaultWorkoutPrograms.find(dp => dp.id === p.id);
              return {
                ...p,
                programLocation: p.programLocation || defaultMatch?.programLocation || 'club',
                sessions,
                frequencyHebdo: p.frequencyHebdo || p.weeklyFrequency || (sessions.length || 3),
                level: p.level || 'Intermédiaire'
              };
            });
          })(),
          workoutLogs: parsed.workoutLogs?.length ? parsed.workoutLogs : mockWorkoutLogs,
          personalRecords: parsed.personalRecords?.length ? parsed.personalRecords : mockPersonalRecords,
          sportsMessages: parsed.sportsMessages?.length ? parsed.sportsMessages : mockSportsMessages,
          bilanRequests: parsed.bilanRequests?.length ? parsed.bilanRequests : mockPendingBilanRequests,
        };
      } catch (e) {
        console.error("Failed to parse state", e);
      }
    }

    const defaultInitUsers: User[] = [];

    return {
      currentUser: GUEST_USER,
      users: defaultInitUsers,
      alerts: [],
      history: [],
      messages: [],
      changeRequests: [],
      notifications: [],
      licenses: [],
      subscriptions: [],
      checkIns: [],
      settings: defaultSettings,
      foods: (function() {
        const foodMap = new Map<string, Food>();
        for (const gf of genericFoodsDB) foodMap.set(gf.id, { ...gf, foodType: 'generic', brand: 'Générique', shop: 'Général' });
        for (const df of defaultFoods) if (!foodMap.has(df.id)) foodMap.set(df.id, df);
        for (const cf of comprehensiveFoodsDB) if (!foodMap.has(cf.id)) foodMap.set(cf.id, cf);
        return Array.from(foodMap.values())
          .filter(f => f.id !== 'f_omega3' && f.id !== 'f_whey' && f.family !== 'Compléments')
          .map(f => ({
            ...f,
            name: f.name || 'Aliment',
            kcal: Math.round(Number(f.kcal) || 0),
            protein: Number((Number(f.protein) || 0).toFixed(1)),
            carbs: Number((Number(f.carbs) || 0).toFixed(1)),
            fat: Number((Number(f.fat) || 0).toFixed(1)),
            foodType: f.foodType || 'generic'
          }));
      })(),
      prepMyMeals: defaultPrepMyMeals,
      supplements: defaultSupplements,
      mealPlans: [
        ...defaultMealPlans,
        { id: 'mp_sans_pmm_t', dayType: 'Training', prepMyMealId: 'sans_pmm', wheyG: 40, avoineG: 60, fruitsRougesG: 150, bjorgMl: 300, bananeG: 150, painSeigleG: 60, beurreCacahuetesG: 30, skyrG: 200, soupeMl: 250, huileOliveG: 20, omega3Dose: 1 },
        { id: 'mp_sans_pmm_r', dayType: 'Repos', prepMyMealId: 'sans_pmm', wheyG: 40, avoineG: 40, fruitsRougesG: 150, bjorgMl: 300, bananeG: 100, painSeigleG: 40, beurreCacahuetesG: 30, skyrG: 200, soupeMl: 250, huileOliveG: 20, omega3Dose: 1 }
      ],
      tracking: [],
      extras: [],
      activities: [],
      bloodTests: [],
      // Natif Body
      exercises: defaultExercises,
      workoutPrograms: defaultWorkoutPrograms.map(p => {
        const sessions = getProgramSessions(p);
        return {
          ...p,
          sessions,
          frequencyHebdo: p.frequencyHebdo || p.weeklyFrequency || (sessions.length || 3),
          level: p.level || 'Intermédiaire'
        };
      }),
      workoutLogs: [],
      personalRecords: [],
      sportsMessages: [],
      bilanRequests: [],
    };
  });

  // ---------------------------------------------------------------------------
  // FIREBASE : connexion + synchronisation temps réel
  // ---------------------------------------------------------------------------
  const [authStatus, setAuthStatus] = useState<AuthStatus>('loading');
  const [syncError, setSyncError] = useState<string | null>(null);
  const stateRef = useRef(state);
  stateRef.current = state;
  const defaultsRef = useRef<Record<string, any[]>>({
    foods: state.foods, prepMyMeals: state.prepMyMeals, supplements: state.supplements,
    exercises: state.exercises, workoutPrograms: state.workoutPrograms, mealPlans: state.mealPlans,
  });
  const syncRef = useRef<CloudSync | null>(null);
  const sessionRef = useRef<Session | null>(null);
  const registeringRef = useRef(false);
  const viewAsRef = useRef<string | null>(null);
  const [viewingAs, setViewingAs] = useState<string | null>(null);
  const [isTester, setIsTester] = useState(false);
  const [testModeEnabled, setTestModeEnabled] = useState(false);

  useEffect(() => {
    getDoc(doc(db, 'config', 'testMode'))
      .then(snap => setTestModeEnabled(!!(snap.exists() && (snap.data() as any).enabled)))
      .catch(() => setTestModeEnabled(false));
  }, []);
  const pushTimer = useRef<number | null>(null);

  // Petit cache non sensible pour l'export PDF (aliments et barquettes uniquement)
  useEffect(() => {
    try {
      localStorage.setItem('nutrition_app_state', JSON.stringify({ foods: state.foods, prepMyMeals: state.prepMyMeals }));
    } catch { /* quota */ }
  }, [state.foods, state.prepMyMeals]);

  const applyRemote = useCallback((key: SyncKey, remoteItems: any[]) => {
    const engine = syncRef.current;
    if (!engine) return;
    engine.push(stateRef.current as any); // on envoie d'abord les modifications locales en attente
    setState(prev => {
      const local: any[] = (prev as any)[key] || [];
      const pending = engine.pendingIds(key);
      const remoteById = new Map<string, any>(remoteItems.map(it => [docIdOf(key, it), it] as [string, any]));
      const isCatalog = (CATALOG_KEYS as readonly string[]).includes(key);
      const defaults = new Map<string, any>((defaultsRef.current[key] || []).map(it => [docIdOf(key, it), it] as [string, any]));
      const merged: any[] = [];
      const used = new Set<string>();
      for (const it of local) {
        const id = docIdOf(key, it);
        if (used.has(id)) continue;
        if (pending.has(id)) { merged.push(it); used.add(id); continue; }
        if (remoteById.has(id)) { merged.push(remoteById.get(id)); used.add(id); continue; }
        if (isCatalog && defaults.has(id)) { merged.push(defaults.get(id)); used.add(id); continue; }
      }
      for (const [id, it] of remoteById) if (!used.has(id)) { merged.push(it); used.add(id); }
      if (isCatalog) for (const [id, it] of defaults) if (!used.has(id)) { merged.push(it); used.add(id); }
      const next: any = { ...prev, [key]: merged };
      if (key === 'users' && sessionRef.current) {
        const me = merged.find((u: User) => u.id === (viewAsRef.current || sessionRef.current!.userId));
        if (me) next.currentUser = me;
      }
      return next;
    });
  }, []);

  // Envoi des modifications locales vers Firestore (regroupées toutes les 300 ms)
  useEffect(() => {
    if (!syncRef.current) return;
    if (pushTimer.current) window.clearTimeout(pushTimer.current);
    pushTimer.current = window.setTimeout(() => syncRef.current?.push(stateRef.current as any), 300);
  }, [state]);

  const resetLocalData = useCallback(() => {
    setState(prev => ({
      ...prev,
      currentUser: GUEST_USER,
      users: [], alerts: [], history: [], messages: [], changeRequests: [], notifications: [],
      licenses: [], subscriptions: [], checkIns: [], tracking: [], extras: [], activities: [],
      bloodTests: [], workoutLogs: [], personalRecords: [], sportsMessages: [], bilanRequests: [],
      foods: defaultsRef.current.foods, prepMyMeals: defaultsRef.current.prepMyMeals,
      supplements: defaultsRef.current.supplements, exercises: defaultsRef.current.exercises,
      workoutPrograms: defaultsRef.current.workoutPrograms, mealPlans: defaultsRef.current.mealPlans,
    }));
  }, []);

  const startSession = useCallback(async (fbUser: FirebaseUser) => {
    const email = (fbUser.email || '').toLowerCase();
    let session: Session | null = null;
    let staffInfo: { role?: string; name?: string } | null = null;

    if (fbUser.isAnonymous) {
      // Mode test : compte anonyme avec droits admin tant que config/testMode.enabled = true
      const userId = 'u_test_admin';
      const testAdmin = { id: userId, role: 'admin', name: 'Admin Test', email: 'test@natif-body.fr', organizationId: 'org_1' } as User;
      await setDoc(doc(db, 'users', userId), {
        _owner: userId, role: 'admin', email: 'test@natif-body.fr', json: JSON.stringify(testAdmin), updatedAt: serverTimestamp(),
      });
      session = { mode: 'staff', userId, uid: fbUser.uid, email: 'test@natif-body.fr' };
      setIsTester(true);
    }
    const staffSnap = session ? null : await getDoc(doc(db, 'staff', email)).catch(() => null);
    if (session) {
      // session de test déjà prête
    } else if (staffSnap && staffSnap.exists()) {
      if (!fbUser.emailVerified) {
        await sendEmailVerification(fbUser).catch(() => {});
        await signOut(auth);
        setAuthStatus('unverified');
        return;
      }
      staffInfo = staffSnap.data() as any;
      const existing = await getDocs(query(collection(db, 'users'), where('email', '==', email)));
      let userId = existing.docs[0]?.id;
      if (!userId) {
        userId = `u_staff_${fbUser.uid}`;
        const staffUser: User = {
          id: userId,
          role: (staffInfo?.role === 'coach' ? 'coach' : 'admin') as User['role'],
          name: staffInfo?.name || email.split('@')[0],
          email,
          organizationId: 'org_1',
        } as User;
        await setDoc(doc(db, 'users', userId), {
          _owner: userId, role: staffUser.role, email, json: JSON.stringify(staffUser), updatedAt: serverTimestamp(),
        });
      }
      session = { mode: 'staff', userId, uid: fbUser.uid, email };
    } else {
      const acc = await getDoc(doc(db, 'accounts', fbUser.uid)).catch(() => null);
      if (!acc || !acc.exists()) {
        await signOut(auth);
        setAuthStatus('no_account');
        return;
      }
      session = { mode: 'client', userId: (acc.data() as any).userId, uid: fbUser.uid, email };
    }

    sessionRef.current = session;
    syncRef.current?.stop();
    const engine = new CloudSync(session, (key, items) => applyRemote(key, items), msg => setSyncError(msg), defaultsRef.current as any);
    syncRef.current = engine;
    setAuthStatus('syncing');
    engine.start(() => setAuthStatus('ready'));
  }, [applyRemote]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, fbUser => {
      if (registeringRef.current) return; // l'inscription démarre la session elle-même
      if (!fbUser) {
        syncRef.current?.stop();
        syncRef.current = null;
        sessionRef.current = null;
        setAuthStatus(prev => (prev === 'unverified' || prev === 'no_account') ? prev : 'signed_out');
        return;
      }
      startSession(fbUser).catch(err => {
        console.error(err);
        setSyncError(`Connexion impossible : ${err?.code || err?.message}`);
        setAuthStatus('signed_out');
      });
    });
    return () => unsub();
  }, [startSession]);

  const signIn = async (email: string, password: string) => {
    setSyncError(null);
    setAuthStatus(st => (st === 'unverified' || st === 'no_account') ? 'signed_out' : st);
    try {
      await signInWithEmailAndPassword(auth, email.trim().toLowerCase(), password);
    } catch (err: any) {
      throw new Error(authErrorMessage(err));
    }
  };

  const enterTestMode = async () => {
    setSyncError(null);
    try {
      await signInAnonymously(auth);
    } catch (err: any) {
      throw new Error(authErrorMessage(err));
    }
  };

  const viewAs = (userId: string | null) => {
    viewAsRef.current = userId;
    setViewingAs(userId);
    setState(prev => {
      const target = prev.users.find(u => u.id === (userId || sessionRef.current?.userId));
      return target ? { ...prev, currentUser: target } : prev;
    });
  };

  const signOutUser = async () => {
    viewAsRef.current = null;
    setViewingAs(null);
    setIsTester(false);
    syncRef.current?.push(stateRef.current as any);
    syncRef.current?.stop();
    syncRef.current = null;
    sessionRef.current = null;
    await signOut(auth);
    resetLocalData();
    setAuthStatus('signed_out');
  };

  const createStaffPassword = async (email: string, password: string) => {
    const cleanEmail = email.trim().toLowerCase();
    registeringRef.current = true;
    let created: FirebaseUser | null = null;
    try {
      const cred = await createUserWithEmailAndPassword(auth, cleanEmail, password);
      created = cred.user;
      const staffSnap = await getDoc(doc(db, 'staff', cleanEmail)).catch(() => null);
      if (!staffSnap || !staffSnap.exists()) {
        throw new Error("Cette adresse n'est pas dans la liste du staff.");
      }
      created = null;
      await sendEmailVerification(cred.user).catch(() => {});
      await signOut(auth);
      setAuthStatus('unverified');
    } catch (err: any) {
      if (created) await created.delete().catch(() => {});
      throw new Error(err?.code ? authErrorMessage(err) : err.message);
    } finally {
      registeringRef.current = false;
    }
  };

  const activateAccount = async (email: string, code: string, password: string) => {
    const cleanEmail = email.trim().toLowerCase();
    const cleanCode = code.trim().toUpperCase();
    registeringRef.current = true;
    try {
      const cred = await createUserWithEmailAndPassword(auth, cleanEmail, password);
      const act = await getDoc(doc(db, 'activation', cleanCode)).catch(() => null);
      if (!act || !act.exists()) {
        await cred.user.delete().catch(() => {});
        throw new Error("Code d'activation ou e-mail incorrect. Vérifie le code donné par ton coach.");
      }
      const userId = (act.data() as any).userId;
      const batch = writeBatch(db);
      batch.set(doc(db, 'accounts', cred.user.uid), { userId, code: cleanCode });
      batch.set(doc(db, 'claims', userId), { uid: cred.user.uid });
      await batch.commit().catch(async () => {
        await cred.user.delete().catch(() => {});
        throw new Error('Ce compte a déjà été activé. Connecte-toi avec ton e-mail et ton mot de passe.');
      });
      await startSession(cred.user);
    } catch (err: any) {
      if (auth.currentUser && !sessionRef.current) await signOut(auth).catch(() => {});
      throw new Error(err?.code ? authErrorMessage(err) : err.message);
    } finally {
      registeringRef.current = false;
    }
  };

  const registerFromBilan = async (data: BilanDeFormeData, password: string) => {
    const { newUser, newRequest } = buildBilanObjects(data);
    registeringRef.current = true;
    let created: FirebaseUser | null = null;
    try {
      const cred = await createUserWithEmailAndPassword(auth, newUser.email, password);
      created = cred.user;
      const batch = writeBatch(db);
      batch.set(doc(db, 'users', newUser.id), {
        _owner: newUser.id, role: 'client', email: newUser.email, json: JSON.stringify(newUser), updatedAt: serverTimestamp(),
      });
      batch.set(doc(db, 'accounts', cred.user.uid), { userId: newUser.id, self: true });
      batch.set(doc(db, 'claims', newUser.id), { uid: cred.user.uid });
      await batch.commit();
      created = null; // la fiche est créée : on garde le compte même si la suite échoue
      await setDoc(doc(db, 'bilanRequests', newRequest.id), {
        _owner: newUser.id, json: JSON.stringify(newRequest), updatedAt: serverTimestamp(),
      });
      // On ne connecte pas l'adhérent automatiquement : il se connecte lui-même depuis l'accueil
      await signOut(auth);
      setAuthStatus('signed_out');
      return newUser;
    } catch (err: any) {
      if (created) await created.delete().catch(() => {});
      if (auth.currentUser && !sessionRef.current) await signOut(auth).catch(() => {});
      throw new Error(err?.code ? authErrorMessage(err) : err.message);
    } finally {
      registeringRef.current = false;
    }
  };

  const setCurrentUser = (user: User) => {
    setState(prev => ({ ...prev, currentUser: user }));
  };

  const addUser = (user: User) => {
    setState(prev => ({ ...prev, users: [...prev.users, user] }));
  };
  
  const deleteUser = (id: string) => {
    setState(prev => {
      const remainingUsers = prev.users.filter(u => u.id !== id);
      const newCurrentUser = prev.currentUser.id === id
        ? (remainingUsers.find(u => u.role === 'admin') || remainingUsers[0] || prev.currentUser)
        : prev.currentUser;
      return {
        ...prev,
        users: remainingUsers,
        currentUser: newCurrentUser,
        checkIns: prev.checkIns.filter(c => c.clientId !== id),
        changeRequests: prev.changeRequests.filter(c => c.clientId !== id),
        messages: prev.messages.filter(m => m.clientId !== id),
        tracking: prev.tracking ? prev.tracking.filter(t => t.clientId !== id) : [],
        mealPlans: prev.mealPlans ? prev.mealPlans.filter(mp => mp.clientId !== id) : []
      };
    });
  };

  const removeUserNatifFood = (userId: string) => {
    setState(prev => {
      const updatedUsers = prev.users.map(u => {
        if (u.id !== userId) return u;
        return {
          ...u,
          hasNutriCoaching: false,
          hasNatifFood: false,
          nutritionQuestionnaireStatus: 'non_commence' as const,
          settings: u.settings ? {
            ...u.settings,
            baseKcal: 0,
            allowedFoodIds: [],
            allowedPmmIds: [],
            allowedSupplementIds: []
          } : undefined
        };
      });
      const updatedCurrentUser = prev.currentUser.id === userId
        ? {
            ...prev.currentUser,
            hasNutriCoaching: false,
            hasNatifFood: false,
            nutritionQuestionnaireStatus: 'non_commence' as const,
            settings: prev.currentUser.settings ? {
              ...prev.currentUser.settings,
              baseKcal: 0,
              allowedFoodIds: [],
              allowedPmmIds: [],
              allowedSupplementIds: []
            } : undefined
          }
        : prev.currentUser;
      return {
        ...prev,
        users: updatedUsers,
        currentUser: updatedCurrentUser,
        mealPlans: prev.mealPlans ? prev.mealPlans.filter(mp => mp.clientId !== userId) : []
      };
    });
  };

  const activateUserNatifFood = (userId: string) => {
    setState(prev => {
      const updatedUsers = prev.users.map(u => {
        if (u.id !== userId) return u;
        return {
          ...u,
          hasNutriCoaching: true,
          hasNatifFood: true,
          nutritionQuestionnaireStatus: u.nutritionQuestionnaireStatus === 'non_commence' ? ('disponible' as const) : u.nutritionQuestionnaireStatus,
          settings: {
            ...defaultSettings,
            ...u.settings,
            baseKcal: u.settings?.baseKcal && u.settings.baseKcal > 0 ? u.settings.baseKcal : 2200
          }
        };
      });
      const updatedCurrentUser = prev.currentUser.id === userId
        ? {
            ...prev.currentUser,
            hasNutriCoaching: true,
            hasNatifFood: true,
            nutritionQuestionnaireStatus: prev.currentUser.nutritionQuestionnaireStatus === 'non_commence' ? ('disponible' as const) : prev.currentUser.nutritionQuestionnaireStatus,
            settings: {
              ...defaultSettings,
              ...prev.currentUser.settings,
              baseKcal: prev.currentUser.settings?.baseKcal && prev.currentUser.settings.baseKcal > 0 ? prev.currentUser.settings.baseKcal : 2200
            }
          }
        : prev.currentUser;
      return { ...prev, users: updatedUsers, currentUser: updatedCurrentUser };
    });
  };

  const removeUserNatifTraining = (userId: string) => {
    setState(prev => {
      const updatedUsers = prev.users.map(u => {
        if (u.id !== userId) return u;
        return {
          ...u,
          hasNatifBody: false,
          hasNatifTraining: false,
          assignedProgramId: undefined,
          sportProgramStatus: 'a_preparer' as const
        };
      });
      const updatedCurrentUser = prev.currentUser.id === userId
        ? {
            ...prev.currentUser,
            hasNatifBody: false,
            hasNatifTraining: false,
            assignedProgramId: undefined,
            sportProgramStatus: 'a_preparer' as const
          }
        : prev.currentUser;
      return { ...prev, users: updatedUsers, currentUser: updatedCurrentUser };
    });
  };

  const activateUserNatifTraining = (userId: string, programId?: string) => {
    setState(prev => {
      const updatedUsers = prev.users.map(u => {
        if (u.id !== userId) return u;
        return {
          ...u,
          hasNatifBody: true,
          hasNatifTraining: true,
          assignedProgramId: programId || u.assignedProgramId || 'prog_fullbody_sante',
          sportProgramStatus: 'disponible' as const
        };
      });
      const updatedCurrentUser = prev.currentUser.id === userId
        ? {
            ...prev.currentUser,
            hasNatifBody: true,
            hasNatifTraining: true,
            assignedProgramId: programId || prev.currentUser.assignedProgramId || 'prog_fullbody_sante',
            sportProgramStatus: 'disponible' as const
          }
        : prev.currentUser;
      return { ...prev, users: updatedUsers, currentUser: updatedCurrentUser };
    });
  };

  const updateUser = (id: string, updates: Partial<User>) => {
    const mergeAndNormalizeUser = (existing: User): User => {
      let mergedSettings = existing.settings;
      if (updates.settings) {
        const rawMerged = { ...(existing.settings || defaultSettings), ...updates.settings };
        const syncedMeals = updates.settings.mealsCount ?? updates.settings.mealCount ?? rawMerged.mealsCount ?? rawMerged.mealCount ?? 3;
        const syncedSnacks = updates.settings.snacksCount ?? updates.settings.snackCount ?? rawMerged.snacksCount ?? rawMerged.snackCount ?? 0;
        const syncedTraining = updates.settings.trainingDaysPerWeek ?? updates.settings.trainingDays ?? rawMerged.trainingDaysPerWeek ?? rawMerged.trainingDays ?? 3;
        mergedSettings = {
          ...rawMerged,
          mealsCount: syncedMeals,
          mealCount: syncedMeals,
          snacksCount: syncedSnacks,
          snackCount: syncedSnacks,
          trainingDaysPerWeek: syncedTraining,
          trainingDays: syncedTraining,
        };
      }

      // Bidirectional sync between top-level User coordinates and bilanDeForme
      const nextName = updates.name !== undefined
        ? updates.name
        : updates.bilanDeForme && (updates.bilanDeForme.prenom !== undefined || updates.bilanDeForme.nom !== undefined)
          ? `${updates.bilanDeForme.prenom ?? existing.bilanDeForme?.prenom ?? ''} ${updates.bilanDeForme.nom ?? existing.bilanDeForme?.nom ?? ''}`.trim()
          : existing.name;

      const nameParts = nextName.trim().split(/\s+/);
      const derivedPrenom = nameParts[0] || '';
      const derivedNom = nameParts.slice(1).join(' ');

      const nextEmail = updates.email ?? updates.bilanDeForme?.email ?? existing.email;
      const nextPhone = updates.phone ?? updates.bilanDeForme?.telephone ?? existing.phone;
      const nextProfession = updates.profession ?? updates.bilanDeForme?.profession ?? existing.profession;
      const nextPostalAddress = updates.postalAddress ?? updates.bilanDeForme?.adressePostale ?? existing.postalAddress;

      const mergedBilan = (existing.bilanDeForme || updates.bilanDeForme)
        ? {
            ...(existing.bilanDeForme || {}),
            ...(updates.bilanDeForme || {}),
            prenom: updates.bilanDeForme?.prenom ?? (updates.name !== undefined ? derivedPrenom : existing.bilanDeForme?.prenom ?? derivedPrenom),
            nom: updates.bilanDeForme?.nom ?? (updates.name !== undefined ? derivedNom : existing.bilanDeForme?.nom ?? derivedNom),
            email: nextEmail,
            telephone: nextPhone || '',
            profession: nextProfession || '',
            adressePostale: nextPostalAddress || '',
          } as BilanDeFormeData
        : undefined;

      return {
        ...existing,
        ...updates,
        name: nextName,
        email: nextEmail,
        phone: nextPhone,
        profession: nextProfession,
        postalAddress: nextPostalAddress,
        bilanDeForme: mergedBilan,
        settings: mergedSettings,
      };
    };

    setState(prev => {
      const newUsers = prev.users.map(u => u.id === id ? mergeAndNormalizeUser(u) : u);
      const newCurrentUser = prev.currentUser.id === id ? mergeAndNormalizeUser(prev.currentUser) : prev.currentUser;
      return { ...prev, users: newUsers, currentUser: newCurrentUser };
    });
  };

  const addCheckIn = (checkIn: CheckIn) => {
    setState(prev => ({
      ...prev,
      checkIns: [...prev.checkIns, checkIn].sort((a, b) => b.date.localeCompare(a.date))
    }));
  };

  const addChangeRequest = (req: ChangeRequest) => {
    setState(prev => ({ ...prev, changeRequests: [req, ...prev.changeRequests] }));
  };

  const markAllChangeRequestsTreated = () => {
    setState(prev => ({
      ...prev,
      changeRequests: prev.changeRequests.map(cr => cr.status === 'pending' ? { ...cr, status: 'approved' } : cr)
    }));
  };

  const updateChangeRequestStatus = (id: string, status: ChangeRequest['status']) => {
    setState(prev => ({
      ...prev,
      changeRequests: prev.changeRequests.map(cr => cr.id === id ? { ...cr, status } : cr)
    }));
  };

  const markNotificationRead = (id: string) => {
    setState(prev => ({
      ...prev,
      notifications: prev.notifications.map(n => n.id === id ? { ...n, read: true } : n)
    }));
  };

  const addNotification = (notification: Notification) => {
    setState(prev => ({
      ...prev,
      notifications: [notification, ...prev.notifications]
    }));
  };

  const addMessage = (msg: Omit<Message, 'id'>) => {
    const newMsg: Message = {
      ...msg,
      id: `msg_${Date.now()}`
    };
    setState(prev => ({
      ...prev,
      messages: [...prev.messages, newMsg]
    }));
  };

  const updateSettings = (updates: Partial<UserSettings>) => {
    setState(prev => ({ ...prev, settings: { ...prev.settings, ...updates } }));
  };

  const updateFood = (id: string, updates: Partial<Food>) => {
    setState(prev => ({
      ...prev,
      foods: prev.foods.map(f => f.id === id ? { ...f, ...updates } : f)
    }));
  };

  const addFood = (food: Food) => setState(prev => ({ ...prev, foods: [...prev.foods, food] }));
  const deleteFood = (id: string) => setState(prev => ({ ...prev, foods: prev.foods.filter(f => f.id !== id) }));

  const updatePrepMyMeal = (id: string, updates: Partial<PrepMyMeal>) => {
    setState(prev => ({
      ...prev,
      prepMyMeals: prev.prepMyMeals.map(p => p.id === id ? { ...p, ...updates } : p)
    }));
  };

  const addPrepMyMeal = (pmm: PrepMyMeal) => setState(prev => ({ ...prev, prepMyMeals: [...prev.prepMyMeals, pmm] }));
  const deletePrepMyMeal = (id: string) => setState(prev => ({ ...prev, prepMyMeals: prev.prepMyMeals.filter(p => p.id !== id) }));

  const addSupplement = (supplement: Supplement) => setState(prev => ({ ...prev, supplements: [...prev.supplements, supplement] }));
  const deleteSupplement = (id: string) => setState(prev => ({ ...prev, supplements: prev.supplements.filter(s => s.id !== id) }));
  const updateSupplement = (id: string, updates: Partial<Supplement>) => {
    setState(prev => ({
      ...prev,
      supplements: prev.supplements.map(s => s.id === id ? { ...s, ...updates } : s)
    }));
  };

  const updateMealPlan = (id: string, updates: Partial<MealPlanConfig>) => {
    setState(prev => {
      const exists = prev.mealPlans.some(m => m.id === id);
      if (!exists) {
        return { ...prev, mealPlans: [...prev.mealPlans, { id, ...updates } as MealPlanConfig] };
      }
      return {
        ...prev,
        mealPlans: prev.mealPlans.map(m => m.id === id ? { ...m, ...updates } : m)
      };
    });
    return;
  };

  const addBloodTest = (test: BloodTest) => {
    setState(prev => ({ ...prev, bloodTests: [...prev.bloodTests, test] }));
  };

  const deleteBloodTest = (id: string) => {
    setState(prev => ({ ...prev, bloodTests: prev.bloodTests.filter(t => t.id !== id) }));
  };


  const addActivity = (activity: Activity) => setState(prev => ({ ...prev, activities: [...prev.activities, activity] }));
  const updateActivity = (id: string, updates: Partial<Activity>) => setState(prev => ({ ...prev, activities: prev.activities.map(a => a.id === id ? { ...a, ...updates } : a) }));
  const deleteActivity = (id: string) => setState(prev => ({ ...prev, activities: prev.activities.filter(a => a.id !== id) }));

  const addExtra = (extra: ExtraMeal) => setState(prev => ({ ...prev, extras: [...prev.extras, extra] }));
  const updateExtra = (id: string, updates: Partial<ExtraMeal>) => setState(prev => ({ ...prev, extras: prev.extras.map(e => e.id === id ? { ...e, ...updates } : e) }));

  const addTracking = (track: DailyTracking) => {
    setState(prev => ({
      ...prev,
      tracking: [...prev.tracking.filter(t => !(t.date === track.date && t.clientId === track.clientId)), track].sort((a, b) => a.date.localeCompare(b.date))
    }));
  };

  const updateTracking = (clientId: string, date: string, updates: Partial<DailyTracking>) => {
    setState(prev => ({
      ...prev,
      tracking: prev.tracking.map(t => (t.date === date && t.clientId === clientId) ? { ...t, ...updates } : t)
    }));
  };

  const getTrackingByDate = (clientId: string, date: string) => {
    return state.tracking.find(t => t.date === date && t.clientId === clientId);
  };

  // Natif Body Sports & Bilan Methods
  const addBilanRequest = (data: BilanDeFormeData): { requestId: string; user: User } => {
    const { newUser, newRequest } = buildBilanObjects(data);
    setState(prev => ({
      ...prev,
      users: [...prev.users, newUser],
      bilanRequests: [newRequest, ...prev.bilanRequests],
    }));
    return { requestId: newRequest.id, user: newUser };
  };

  const updateBilanRequestStatus = (id: string, status: BilanDeFormeRequest['status'], note?: string) => {
    setState(prev => ({
      ...prev,
      bilanRequests: prev.bilanRequests.map(r => {
        if (r.id === id) {
          const notes = note ? [...(r.notesInternes || []), note] : r.notesInternes;
          return { ...r, status, notesInternes: notes };
        }
        return r;
      })
    }));
  };

  const addBilanInternalNote = (id: string, note: string) => {
    setState(prev => ({
      ...prev,
      bilanRequests: prev.bilanRequests.map(r => r.id === id ? { ...r, notesInternes: [...(r.notesInternes || []), note] } : r)
    }));
  };

  const deleteBilanRequest = (id: string) => {
    setState(prev => ({
      ...prev,
      bilanRequests: prev.bilanRequests.filter(r => r.id !== id)
    }));
  };

  const createMemberFromBilan = (requestId: string, initialProgramId?: string): User => {
    const req = state.bilanRequests.find(r => r.id === requestId);
    if (!req) throw new Error("Demande introuvable");
    const newUserId = `u_member_${Date.now()}`;
    const fullName = `${req.data.prenom} ${req.data.nom}`.trim();
    const pin = generateActivationCode();
    
    const newUser: User = {
      id: newUserId,
      role: 'client',
      name: fullName,
      email: (req.data.email || `${req.data.prenom.toLowerCase()}@natifbody.fr`).trim().toLowerCase(),
      phone: req.data.telephone,
      profession: req.data.profession,
      postalAddress: req.data.adressePostale,
      createdAt: req.createdAt || new Date().toISOString().split('T')[0],
      pin: pin,
      status: 'pending',
      hasNatifBody: true,
      hasNatifTraining: true,
      hasNutriCoaching: false,
      hasNatifFood: false,
      bilanDeForme: req.data,
      sportQuestionnaireStatus: 'a_completer',
      nutritionQuestionnaireStatus: 'a_completer',
      sportProgramStatus: 'a_preparer',
      assignedProgramId: initialProgramId || undefined,
      painAlert: !req.data.aucuneContrainte && req.data.contraintesPhysiquesDetails ? req.data.contraintesPhysiquesDetails : undefined
    };

    setState(prev => {
      const updatedRequests = prev.bilanRequests.map(r => r.id === requestId ? { ...r, status: 'valide' as const } : r);
      let updatedPrograms = prev.workoutPrograms;
      if (initialProgramId) {
        updatedPrograms = prev.workoutPrograms.map(p => {
          if (p.id === initialProgramId) {
            return { ...p, assignedUserIds: [...(p.assignedUserIds || []), newUserId] };
          }
          return p;
        });
      }
      return {
        ...prev,
        users: [...prev.users, newUser],
        bilanRequests: updatedRequests,
        workoutPrograms: updatedPrograms
      };
    });

    return newUser;
  };

  const saveSportQuestionnaire = (userId: string, data: SportQuestionnaireData, isDraft = false) => {
    const status: SportQuestionnaireStatus = isDraft ? 'en_cours' : 'envoye';
    setState(prev => {
      const targetUser = prev.users.find(u => u.id === userId) || prev.currentUser;
      const isCurrentUser = prev.currentUser.id === userId;
      const nowStr = new Date().toISOString().replace('T', ' ').slice(0, 16);
      const newPain = !data.contraintesExactes && data.nouvellesContraintesDetails ? data.nouvellesContraintesDetails : targetUser?.painAlert;

      // Auto-assign generalist Home & Outdoor supplemental program when member opts in
      const wantsHomeOutdoor = Boolean(
        data.programmeDomicileExterieur && data.programmeDomicileExterieur !== 'non'
      );
      const recommendedHomeOutdoorId = wantsHomeOutdoor
        ? (targetUser?.assignedHomeOutdoorProgramId || getRecommendedHomeOutdoorProgramId(targetUser?.bilanDeForme?.objectifPrioritaire))
        : undefined;

      const updatedUser: User = {
        ...targetUser,
        sportQuestionnaire: {
          ...data,
          lastSavedAt: nowStr,
          submittedAt: isDraft ? targetUser?.sportQuestionnaire?.submittedAt : nowStr
        },
        sportQuestionnaireStatus: status,
        sportProgramStatus: isDraft ? (targetUser?.sportProgramStatus || 'a_preparer') : 'a_preparer',
        assignedHomeOutdoorProgramId: recommendedHomeOutdoorId,
        painAlert: newPain
      };

      const updatedUsers = prev.users.map(u => u.id === userId ? updatedUser : u);
      const updatedCurrentUser = isCurrentUser ? updatedUser : prev.currentUser;

      const newNotifs = [...prev.notifications];
      if (!isDraft) {
        newNotifs.unshift({
          id: `notif_sport_client_${Date.now()}`,
          userId: userId,
          title: 'Questionnaire Natif Training envoyé !',
          message: wantsHomeOutdoor
            ? 'Tes réponses ont bien été transmises à ton coach. Ton programme complémentaire Domicile & Extérieur est déjà prêt dans ton espace !'
            : 'Tes réponses ont bien été transmises. Ton coach va maintenant choisir et valider ton programme sportif.',
          date: nowStr,
          read: false,
          type: 'success'
        });

        const staffUsers = prev.users.filter(u => u.role === 'coach' || u.role === 'admin');
        staffUsers.forEach((staff, idx) => {
          newNotifs.unshift({
            id: `notif_sport_staff_${Date.now()}_${idx}`,
            userId: staff.id,
            title: `Programme Natif Training à valider : ${updatedUser.name}`,
            message: `${updatedUser.name} a rempli son questionnaire Natif Training (${data.dureeSeance}${wantsHomeOutdoor ? ' • Option Domicile & Extérieur activée' : ''}). Choisissez et validez son programme sportif.`,
            date: nowStr,
            read: false,
            type: 'alert'
          });

          if (!data.contraintesExactes && data.nouvellesContraintesDetails) {
            newNotifs.unshift({
              id: `notif_alert_${Date.now()}_${idx}`,
              userId: staff.id,
              title: `Contrainte physique signalée : ${updatedUser.name}`,
              message: `L'adhérent a signalé de nouvelles contraintes lors du questionnaire Natif Training : ${data.nouvellesContraintesDetails}`,
              date: nowStr,
              read: false,
              type: 'alert'
            });
          }
        });
      }

      return {
        ...prev,
        users: updatedUsers,
        currentUser: updatedCurrentUser,
        notifications: newNotifs
      };
    });
  };

  const submitNutriCoachingWizard = (userId: string, userSettings: UserSettings) => {
    setState(prev => {
      const targetUser = prev.users.find(u => u.id === userId) || prev.currentUser;
      const isCurrentUser = prev.currentUser.id === userId;

      const updatedUser: User = {
        ...targetUser,
        settings: userSettings,
        status: 'pending',
        hasNatifFood: true,
        hasNutriCoaching: true,
        nutritionQuestionnaireStatus: 'envoye'
      };

      const nowStr = new Date().toISOString().replace('T', ' ').slice(0, 16);
      const staffNotifs: Notification[] = prev.users
        .filter(u => u.role === 'admin' || u.role === 'coach')
        .map((staff, idx) => ({
          id: `notif_coach_${Date.now()}_${idx}`,
          userId: staff.id,
          title: `Questionnaire Natif Food reçu : ${targetUser.name}`,
          message: `${targetUser.name} a validé son questionnaire Natif Food (${userSettings.baseKcal} kcal). Son plan alimentaire est paramétré et prêt à être vérifié et validé.`,
          date: nowStr,
          read: false,
          type: 'alert'
        }));

      const newNotifs: Notification[] = [
        ...staffNotifs,
        {
          id: `notif_${Date.now()}`,
          userId: userId,
          title: 'Questionnaire Natif Food envoyé !',
          message: 'Merci d’avoir validé votre questionnaire ! Votre coach va maintenant vérifier et valider votre plan alimentaire Natif Food.',
          date: nowStr,
          read: false,
          type: 'info'
        },
        ...prev.notifications
      ];

      return {
        ...prev,
        users: prev.users.map(u => u.id === userId ? updatedUser : u),
        currentUser: isCurrentUser ? updatedUser : prev.currentUser,
        notifications: newNotifs
      };
    });
  };

  const validateAndSendSportProgram = (userId: string, programId: string, coachNotes?: string, homeOutdoorProgramId?: string | null) => {
    setState(prev => {
      const targetUser = prev.users.find(u => u.id === userId);
      const isCurrentUser = prev.currentUser.id === userId;
      if (!targetUser) return prev;

      const nextHomeOutdoorId = homeOutdoorProgramId === null
        ? undefined
        : (homeOutdoorProgramId !== undefined ? homeOutdoorProgramId : targetUser.assignedHomeOutdoorProgramId);
      const bothReady = targetUser.nutritionQuestionnaireStatus === 'disponible' || targetUser.hasNatifFood === false;

      const updatedUser: User = {
        ...targetUser,
        status: bothReady ? 'active' : targetUser.status,
        assignedProgramId: programId,
        assignedHomeOutdoorProgramId: nextHomeOutdoorId,
        sportQuestionnaireStatus: 'disponible',
        sportProgramStatus: 'disponible',
        sportCoachNotes: coachNotes !== undefined ? coachNotes : targetUser.sportCoachNotes
      };

      const updatedPrograms = prev.workoutPrograms.map(p => {
        if (p.id === programId) {
          const uids = new Set([...(p.assignedUserIds || []), userId]);
          return { ...p, assignedUserIds: Array.from(uids) };
        } else if (p.programLocation !== 'domicile_exterieur') {
          return { ...p, assignedUserIds: (p.assignedUserIds || []).filter(id => id !== userId) };
        }
        return p;
      });

      const newNotifs: Notification[] = [
        {
          id: `notif_${Date.now()}`,
          userId: userId,
          title: 'Programme Natif Training disponible !',
          message: 'Ton coach a validé et envoyé ton programme sportif sur-mesure. Retrouve tes séances dès maintenant dans ton espace !',
          date: new Date().toISOString().replace('T', ' ').slice(0, 16),
          read: false,
          type: 'success'
        },
        ...prev.notifications
      ];

      return {
        ...prev,
        users: prev.users.map(u => u.id === userId ? updatedUser : u),
        currentUser: isCurrentUser ? updatedUser : prev.currentUser,
        workoutPrograms: updatedPrograms,
        notifications: newNotifs
      };
    });
  };

  const validateAndSendNutriPlan = (userId: string) => {
    setState(prev => {
      const targetUser = prev.users.find(u => u.id === userId);
      const isCurrentUser = prev.currentUser.id === userId;
      if (!targetUser) return prev;

      const bothReady = targetUser.sportProgramStatus === 'disponible' || targetUser.hasNatifTraining === false;

      const updatedUser: User = {
        ...targetUser,
        status: bothReady ? 'active' : targetUser.status,
        hasNatifFood: true,
        hasNutriCoaching: true,
        nutritionQuestionnaireStatus: 'disponible'
      };

      const newNotifs: Notification[] = [
        {
          id: `notif_${Date.now()}`,
          userId: userId,
          title: 'Plan Natif Food validé !',
          message: 'Ton coach a validé ton plan alimentaire Natif Food. Tes repas personnalisés sont dès à présent disponibles.',
          date: new Date().toISOString().replace('T', ' ').slice(0, 16),
          read: false,
          type: 'success'
        },
        ...prev.notifications
      ];

      return {
        ...prev,
        users: prev.users.map(u => u.id === userId ? updatedUser : u),
        currentUser: isCurrentUser ? updatedUser : prev.currentUser,
        notifications: newNotifs
      };
    });
  };

  const addExercise = (exercise: ExerciseItem) => {
    setState(prev => ({ ...prev, exercises: [exercise, ...prev.exercises] }));
  };

  const updateExercise = (id: string, updates: Partial<ExerciseItem>) => {
    setState(prev => ({
      ...prev,
      exercises: prev.exercises.map(e => e.id === id ? { ...e, ...updates } : e)
    }));
  };

  const deleteExercise = (id: string) => {
    setState(prev => ({ ...prev, exercises: prev.exercises.filter(e => e.id !== id) }));
  };

  const addWorkoutProgram = (program: WorkoutProgram) => {
    setState(prev => ({ ...prev, workoutPrograms: [program, ...prev.workoutPrograms] }));
  };

  const updateWorkoutProgram = (id: string, updates: Partial<WorkoutProgram>) => {
    setState(prev => ({
      ...prev,
      workoutPrograms: prev.workoutPrograms.map(p => p.id === id ? { ...p, ...updates } : p)
    }));
  };

  const deleteWorkoutProgram = (id: string) => {
    setState(prev => ({ ...prev, workoutPrograms: prev.workoutPrograms.filter(p => p.id !== id) }));
  };

  const assignProgramToUser = (programId: string, userId: string) => {
    setState(prev => {
      const updatedUsers = prev.users.map(u => u.id === userId ? { ...u, assignedProgramId: programId } : u);
      const updatedCurrentUser = prev.currentUser.id === userId ? { ...prev.currentUser, assignedProgramId: programId } : prev.currentUser;
      const updatedPrograms = prev.workoutPrograms.map(p => {
        if (p.id === programId) {
          const setUsers = new Set([...(p.assignedUserIds || []), userId]);
          return { ...p, assignedUserIds: Array.from(setUsers) };
        } else {
          return { ...p, assignedUserIds: (p.assignedUserIds || []).filter(uid => uid !== userId) };
        }
      });
      return {
        ...prev,
        users: updatedUsers,
        currentUser: updatedCurrentUser,
        workoutPrograms: updatedPrograms
      };
    });
  };

  const addWorkoutLog = (log: ExecutedWorkoutLog) => {
    setState(prev => ({
      ...prev,
      workoutLogs: [log, ...prev.workoutLogs]
    }));
  };

  const addPersonalRecord = (pr: PersonalRecord) => {
    setState(prev => ({
      ...prev,
      personalRecords: [pr, ...prev.personalRecords]
    }));
  };

  const addSportsMessage = (msg: Omit<SportsCoachMessage, 'id'>) => {
    const newMsg: SportsCoachMessage = {
      ...msg,
      id: `sp_msg_${Date.now()}`
    };
    setState(prev => ({
      ...prev,
      sportsMessages: [...prev.sportsMessages, newMsg]
    }));
  };

  const reportPainAlert = (userId: string, painDescription: string) => {
    setState(prev => {
      const updatedUsers = prev.users.map(u => u.id === userId ? { ...u, painAlert: painDescription } : u);
      const updatedCurrentUser = prev.currentUser.id === userId ? { ...prev.currentUser, painAlert: painDescription } : prev.currentUser;
      return { ...prev, users: updatedUsers, currentUser: updatedCurrentUser };
    });
  };

  const clearPainAlert = (userId: string) => {
    setState(prev => {
      const updatedUsers = prev.users.map(u => u.id === userId ? { ...u, painAlert: undefined } : u);
      const updatedCurrentUser = prev.currentUser.id === userId ? { ...prev.currentUser, painAlert: undefined } : prev.currentUser;
      return { ...prev, users: updatedUsers, currentUser: updatedCurrentUser };
    });
  };

  const activateNutriCoachingForUser = (userId: string) => {
    setState(prev => {
      const updatedUsers = prev.users.map(u => u.id === userId ? { ...u, hasNutriCoaching: true } : u);
      const updatedCurrentUser = prev.currentUser.id === userId ? { ...prev.currentUser, hasNutriCoaching: true } : prev.currentUser;
      return { ...prev, users: updatedUsers, currentUser: updatedCurrentUser };
    });
  };

  return (
    <AppContext.Provider value={{
      ...state,
      authStatus,
      syncError,
      clearSyncError: () => setSyncError(null),
      signIn,
      signOutUser,
      activateAccount,
      createStaffPassword,
      registerFromBilan,
      enterTestMode,
      testModeEnabled,
      isTester,
      isStaffSession: sessionRef.current?.mode === 'staff',
      viewingAs,
      viewAs,
      setCurrentUser,
      addUser,
      deleteUser,
      updateUser,
      updateSettings,
      updateFood,
      addFood,
      deleteFood,
      updatePrepMyMeal,
      addPrepMyMeal,
      deletePrepMyMeal,
      addSupplement,
      updateSupplement,
      deleteSupplement,
      updateMealPlan,
      addTracking,
      addExtra,
      addActivity,
      updateActivity,
      deleteActivity,
      updateExtra,
      addBloodTest,
      deleteBloodTest,
      updateTracking,
      getTrackingByDate,
      addCheckIn,
      addChangeRequest,
      updateChangeRequestStatus,
      markAllChangeRequestsTreated,
      markNotificationRead,
      addNotification,
      addMessage,
      // Sports & Bilan
      addBilanRequest,
      updateBilanRequestStatus,
      addBilanInternalNote,
      deleteBilanRequest,
      createMemberFromBilan,
      addExercise,
      updateExercise,
      deleteExercise,
      addWorkoutProgram,
      updateWorkoutProgram,
      deleteWorkoutProgram,
      assignProgramToUser,
      addWorkoutLog,
      addPersonalRecord,
      addSportsMessage,
      reportPainAlert,
      clearPainAlert,
      activateNutriCoachingForUser,
      activateUserNatifFood,
      removeUserNatifFood,
      activateUserNatifTraining,
      removeUserNatifTraining,
      saveSportQuestionnaire,
      submitNutriCoachingWizard,
      validateAndSendSportProgram,
      validateAndSendNutriPlan
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};
