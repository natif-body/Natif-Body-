const fs = require('fs');
let code = fs.readFileSync('src/store/AppContext.tsx', 'utf8');

const functionsToAdd = `
  const addActivity = (activity: Activity) => setState(prev => ({ ...prev, activities: [...prev.activities, activity] }));
  const updateActivity = (id: string, updates: Partial<Activity>) => setState(prev => ({ ...prev, activities: prev.activities.map(a => a.id === id ? { ...a, ...updates } : a) }));
  const deleteActivity = (id: string) => setState(prev => ({ ...prev, activities: prev.activities.filter(a => a.id !== id) }));
`;

code = code.replace(
  "  const addExtra = (extra: ExtraMeal) => setState(prev => ({ ...prev, extras: [...prev.extras, extra] }));",
  functionsToAdd + "\n  const addExtra = (extra: ExtraMeal) => setState(prev => ({ ...prev, extras: [...prev.extras, extra] }));"
);

fs.writeFileSync('src/store/AppContext.tsx', code);
