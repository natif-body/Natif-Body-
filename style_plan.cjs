const fs = require('fs');
let content = fs.readFileSync('src/pages/PlanDuJour.tsx', 'utf8');

// The top macro boxes are around: <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
const boxesStart = '<div className="grid grid-cols-2 md:grid-cols-4 gap-4">';
const boxesEndStr = '{Math.abs(currentMacros.protein - targetProt) > 10 && (';

let idxStart = content.indexOf(boxesStart);
let idxEnd = content.indexOf(boxesEndStr);

if (idxStart !== -1 && idxEnd !== -1) {
  const newBoxes = `<div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-5 rounded-2xl bg-zinc-950/80 border border-zinc-800/80 relative overflow-hidden group hover:border-zinc-700 transition-all">
            <div className="absolute top-0 right-0 w-16 h-16 bg-zinc-800/20 rounded-bl-full -mr-8 -mt-8"></div>
            <p className="text-[10px] uppercase tracking-wider text-zinc-500 font-bold mb-2 flex items-center">
              Calories
              {isLocked('baseKcal') && <Lock className="w-3 h-3 ml-1 text-zinc-600" />}
            </p>
            <div className="flex items-baseline gap-2">
              <span className={\`text-2xl font-black tracking-tight \${Math.abs(currentMacros.kcal - targetKcal) > 50 ? 'text-amber-500' : 'text-zinc-100'}\`}>
                {formatNumber(currentMacros.kcal)}
              </span>
              <span className="text-xs font-medium text-zinc-500">/ {targetKcal} kcal</span>
            </div>
          </div>
          
          <div className="p-5 rounded-2xl bg-zinc-950/80 border border-zinc-800/80 border-b-2 border-b-emerald-500 relative overflow-hidden group hover:border-emerald-500/30 transition-all">
            <div className="absolute top-0 right-0 w-16 h-16 bg-emerald-500/5 rounded-bl-full -mr-8 -mt-8"></div>
            <p className="text-[10px] uppercase tracking-wider text-zinc-500 font-bold mb-2 flex items-center">
              Protéines
              {isLocked('proteinTarget') && <Lock className="w-3 h-3 ml-1 text-zinc-600" />}
            </p>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-black tracking-tight text-zinc-100">{formatNumber(currentMacros.protein, 1)}</span>
              <span className="text-xs font-medium text-zinc-500">g</span>
            </div>
          </div>
          
          <div className="p-5 rounded-2xl bg-zinc-950/80 border border-zinc-800/80 border-b-2 border-b-blue-500 relative overflow-hidden group hover:border-blue-500/30 transition-all">
            <div className="absolute top-0 right-0 w-16 h-16 bg-blue-500/5 rounded-bl-full -mr-8 -mt-8"></div>
            <p className="text-[10px] uppercase tracking-wider text-zinc-500 font-bold mb-2">
              Glucides
            </p>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-black tracking-tight text-zinc-100">{formatNumber(currentMacros.carbs, 1)}</span>
              <span className="text-xs font-medium text-zinc-500">g</span>
            </div>
          </div>
          
          <div className="p-5 rounded-2xl bg-zinc-950/80 border border-zinc-800/80 border-b-2 border-b-amber-500 relative overflow-hidden group hover:border-amber-500/30 transition-all">
            <div className="absolute top-0 right-0 w-16 h-16 bg-amber-500/5 rounded-bl-full -mr-8 -mt-8"></div>
            <p className="text-[10px] uppercase tracking-wider text-zinc-500 font-bold mb-2">
              Lipides
            </p>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-black tracking-tight text-zinc-100">{formatNumber(currentMacros.fat, 1)}</span>
              <span className="text-xs font-medium text-zinc-500">g</span>
            </div>
          </div>
        </div>

        `;
  
  content = content.substring(0, idxStart) + newBoxes + content.substring(idxEnd);
}


// Replace the meal structure headers (e.g. `<h4 className="font-semibold text-zinc-50 flex items-center gap-3">`)
content = content.replace(
  /<h4 className="font-semibold text-zinc-50 flex items-center gap-3">\s*\{meal\.name\}\s*\{\(\(\) => \{/g,
  `<h4 className="font-bold text-lg text-zinc-100 flex items-center gap-3 mb-4 border-b border-zinc-800/50 pb-2">\n                    <div className="w-2 h-6 bg-emerald-500 rounded-full"></div>\n                    {meal.name}\n                    {(() => {`
);

content = content.replace(
  /<h4 className="font-semibold text-zinc-50 flex flex-wrap items-center gap-2">\s*Matin <span/g,
  `<h4 className="font-bold text-lg text-zinc-100 flex flex-wrap items-center gap-3 mb-4 border-b border-zinc-800/50 pb-2">\n                <div className="w-2 h-6 bg-emerald-500 rounded-full"></div>\n                Matin <span`
);

content = content.replace(
  /<h4 className="font-semibold text-zinc-50 flex flex-wrap items-center gap-2">\s*Midi & Pré-entraînement/g,
  `<h4 className="font-bold text-lg text-zinc-100 flex flex-wrap items-center gap-3 mb-4 border-b border-zinc-800/50 pb-2">\n                <div className="w-2 h-6 bg-blue-500 rounded-full"></div>\n                Midi & Pré-entraînement`
);

content = content.replace(
  /<h4 className="font-semibold text-zinc-50 flex flex-wrap items-center gap-2">\s*Soir & Post-entraînement/g,
  `<h4 className="font-bold text-lg text-zinc-100 flex flex-wrap items-center gap-3 mb-4 border-b border-zinc-800/50 pb-2">\n                <div className="w-2 h-6 bg-purple-500 rounded-full"></div>\n                Soir & Post-entraînement`
);

// Style macros inside the headers
content = content.replace(
  /<span className="text-xs font-normal text-zinc-400 bg-zinc-900 px-2 py-1 rounded-md">\{formatMacros\(/g,
  `<span className="text-xs font-medium text-zinc-400 bg-zinc-950 border border-zinc-800 px-3 py-1 rounded-full shadow-sm ml-auto">{formatMacros(`
);

content = content.replace(
  /<span className="text-xs font-normal text-zinc-400 bg-zinc-900 px-2 py-1 rounded-md">\{getSectionMacros\(/g,
  `<span className="text-xs font-medium text-zinc-400 bg-zinc-950 border border-zinc-800 px-3 py-1 rounded-full shadow-sm ml-auto">{getSectionMacros(`
);

// Style custom meal wrapping card
content = content.replace(
  /<div key=\{idx\} className="space-y-4">/g,
  `<div key={idx} className="space-y-4 bg-zinc-900/50 p-6 rounded-2xl border border-zinc-800/50 hover:border-zinc-700/50 transition-colors">`
);

// Style standard sections wrapper
content = content.replace(
  /<div className="space-y-4">\s*<h4/g,
  `<div className="space-y-4 bg-zinc-900/50 p-6 rounded-2xl border border-zinc-800/50 hover:border-zinc-700/50 transition-colors">\n              <h4`
);

fs.writeFileSync('src/pages/PlanDuJour.tsx', content);
console.log('Styled PlanDuJour');
