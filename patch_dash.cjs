const fs = require('fs');
let code = fs.readFileSync('src/pages/client/ClientDashboard.tsx', 'utf8');

if (!code.includes('const { currentUser, settings: globalSettings, tracking } = useAppContext();')) {
  code = code.replace(
    "const { currentUser, settings: globalSettings } = useAppContext();",
    "const { currentUser, settings: globalSettings, tracking } = useAppContext();\n\n  const clientTracking = tracking.filter(t => t.clientId === currentUser.id);\n  const startWeight = clientTracking.length > 0 ? [...clientTracking].sort((a,b) => a.date.localeCompare(b.date)).find(t => t.weight)?.weight : '--';\n  \n  import { getTodayDateString, getWeekDates } from '../../lib/utils';\n  const today = getTodayDateString();\n  const weekDates = getWeekDates(today);\n  const weekWeighIns = clientTracking.filter(t => weekDates.includes(t.date) && t.weight !== undefined);\n  const weeklyAvg = weekWeighIns.length > 0 ? (weekWeighIns.reduce((sum, t) => sum + (t.weight || 0), 0) / weekWeighIns.length).toFixed(1) : '--';"
  );
}

code = code.replace(
  '<span className="text-zinc-50 font-bold">86.0 kg</span>',
  '<span className="text-zinc-50 font-bold">{startWeight} kg</span>'
);

code = code.replace(
  '<span className="text-zinc-50 font-bold">83.8 kg</span>',
  '<span className="text-zinc-50 font-bold">{weeklyAvg} kg</span>'
);

fs.writeFileSync('src/pages/client/ClientDashboard.tsx', code);
