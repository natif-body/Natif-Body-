const fs = require('fs');
let code = fs.readFileSync('src/store/AppContext.tsx', 'utf8');

if (!code.includes('activities: Activity[]')) {
  // Update AppState
  code = code.replace(
    'extras: ExtraMeal[];',
    'extras: ExtraMeal[];\n  activities: Activity[];'
  );

  // Update AppContextProps
  code = code.replace(
    'updateExtra: (id: string, updates: Partial<ExtraMeal>) => void;',
    'updateExtra: (id: string, updates: Partial<ExtraMeal>) => void;\n  addActivity: (activity: Activity) => void;\n  updateActivity: (id: string, updates: Partial<Activity>) => void;\n  deleteActivity: (id: string) => void;'
  );

  // Initial State inside AppProvider
  code = code.replace(
    'extras: [],',
    'extras: [],\n          activities: [],'
  );
  code = code.replace(
    'extras: parsed.extras || [],',
    'extras: parsed.extras || [],\n        activities: parsed.activities || [],'
  );
  code = code.replace(
    'extras: [],',
    'extras: [],\n      activities: [],'
  );

  // Methods
  const addExtraMethod = `  const addExtra = (extra: ExtraMeal) => {
    setState(prev => ({ ...prev, extras: [...prev.extras, extra] }));
  };`;

  const newMethods = `
  const addActivity = (activity: Activity) => {
    setState(prev => ({ ...prev, activities: [...(prev.activities || []), activity] }));
  };

  const updateActivity = (id: string, updates: Partial<Activity>) => {
    setState(prev => ({
      ...prev,
      activities: prev.activities.map(a => a.id === id ? { ...a, ...updates } : a)
    }));
  };

  const deleteActivity = (id: string) => {
    setState(prev => ({
      ...prev,
      activities: prev.activities.filter(a => a.id !== id)
    }));
  };
`;

  code = code.replace(addExtraMethod, addExtraMethod + newMethods);

  // Context value return
  code = code.replace(
    'addExtra,',
    'addExtra,\n    addActivity,\n    updateActivity,\n    deleteActivity,'
  );

  code = code.replace(
    "import { User, UserSettings, CoachAlert, HistoryLog, Message, ChangeRequest, Notification, License, Subscription, CheckIn, Food, PrepMyMeal, Supplement, MealPlanConfig, DailyTracking, ExtraMeal, BloodTest }",
    "import { User, UserSettings, CoachAlert, HistoryLog, Message, ChangeRequest, Notification, License, Subscription, CheckIn, Food, PrepMyMeal, Supplement, MealPlanConfig, DailyTracking, ExtraMeal, BloodTest, Activity }"
  );

  fs.writeFileSync('src/store/AppContext.tsx', code);
}
