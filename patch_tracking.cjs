const fs = require('fs');

// Patch types.ts
let types = fs.readFileSync('src/types.ts', 'utf8');
types = types.replace(
  "export interface DailyTracking {\n  date: string; // YYYY-MM-DD",
  "export interface DailyTracking {\n  clientId: string;\n  date: string; // YYYY-MM-DD"
);
fs.writeFileSync('src/types.ts', types);

// Patch AppContext.tsx
let ctx = fs.readFileSync('src/store/AppContext.tsx', 'utf8');
ctx = ctx.replace(
  "updateTracking: (date: string, track: Partial<DailyTracking>) => void;\n  getTrackingByDate: (date: string) => DailyTracking | undefined;",
  "updateTracking: (clientId: string, date: string, track: Partial<DailyTracking>) => void;\n  getTrackingByDate: (clientId: string, date: string) => DailyTracking | undefined;"
);

ctx = ctx.replace(
  "const addTracking = (track: DailyTracking) => {\n    setState(prev => ({\n      ...prev,\n      tracking: [...prev.tracking.filter(t => t.date !== track.date), track].sort((a, b) => a.date.localeCompare(b.date))\n    }));\n  };",
  "const addTracking = (track: DailyTracking) => {\n    setState(prev => ({\n      ...prev,\n      tracking: [...prev.tracking.filter(t => !(t.date === track.date && t.clientId === track.clientId)), track].sort((a, b) => a.date.localeCompare(b.date))\n    }));\n  };"
);

ctx = ctx.replace(
  "const updateTracking = (date: string, updates: Partial<DailyTracking>) => {\n    setState(prev => ({\n      ...prev,\n      tracking: prev.tracking.map(t => t.date === date ? { ...t, ...updates } : t)\n    }));\n  };",
  "const updateTracking = (clientId: string, date: string, updates: Partial<DailyTracking>) => {\n    setState(prev => ({\n      ...prev,\n      tracking: prev.tracking.map(t => (t.date === date && t.clientId === clientId) ? { ...t, ...updates } : t)\n    }));\n  };"
);

ctx = ctx.replace(
  "const getTrackingByDate = (date: string) => {\n    return state.tracking.find(t => t.date === date);\n  };",
  "const getTrackingByDate = (clientId: string, date: string) => {\n    return state.tracking.find(t => t.date === date && t.clientId === clientId);\n  };"
);

fs.writeFileSync('src/store/AppContext.tsx', ctx);
