const fs = require('fs');

let dash = fs.readFileSync('src/pages/Dashboard.tsx', 'utf8');
dash = dash.replace(/<span className="text-4xl font-black tracking-tight text-zinc-50">\{settings\.bodyFatPercent \? settings\.bodyFatPercent : "--"\}<\/span>\s*<span className="text-xs font-bold text-zinc-500 mb-1">%<\/span>/,
`<span className="text-4xl font-black tracking-tight text-zinc-50">{settings.bodyFatUnknown || !settings.bodyFatPercent ? <span className="text-lg">Non renseignée</span> : settings.bodyFatPercent}</span>
            {!(settings.bodyFatUnknown || !settings.bodyFatPercent) && <span className="text-xs font-bold text-zinc-500 mb-1">%</span>}`);
fs.writeFileSync('src/pages/Dashboard.tsx', dash);

console.log("Patched dashboards2");
