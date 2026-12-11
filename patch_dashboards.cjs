const fs = require('fs');

let clientDash = fs.readFileSync('src/pages/client/ClientDashboard.tsx', 'utf8');
clientDash = clientDash.replace(/\{settings\.bodyFatPercent && \([\s\S]*?Cible \(Estimation\)[\s\S]*?\{settings\.bodyFatPercent\} kg<\/span>[\s\S]*?<\/div>[\s\S]*?\)\}/,
`{settings.bodyFatUnknown ? (
              <div className="flex items-center justify-between">
                <span className="text-zinc-400 text-sm">Masse Grasse</span>
                <span className="text-zinc-50 font-bold text-xs">Non renseignée</span>
              </div>
            ) : settings.bodyFatPercent ? (
              <div className="flex items-center justify-between">
                <span className="text-zinc-400 text-sm">Masse Grasse</span>
                <span className="text-zinc-50 font-bold">{settings.bodyFatPercent}%</span>
              </div>
            ) : null}`);
fs.writeFileSync('src/pages/client/ClientDashboard.tsx', clientDash);

let dash = fs.readFileSync('src/pages/Dashboard.tsx', 'utf8');
dash = dash.replace(/<span className="text-4xl font-black tracking-tight text-zinc-50">\{settings\.bodyFatPercent \? settings\.bodyFatPercent : "--"\}<\/span>\s*<span className="text-zinc-500 font-bold">%<\/span>/,
`<span className="text-4xl font-black tracking-tight text-zinc-50">{settings.bodyFatUnknown || !settings.bodyFatPercent ? <span className="text-lg">Non renseignée</span> : settings.bodyFatPercent}</span>
              {!(settings.bodyFatUnknown || !settings.bodyFatPercent) && <span className="text-zinc-500 font-bold">%</span>}`);
fs.writeFileSync('src/pages/Dashboard.tsx', dash);

console.log("Patched dashboards");
