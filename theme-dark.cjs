const fs = require('fs');
const path = require('path');

const replaceMap = {
  'bg-neutral-50': 'bg-zinc-950',
  'bg-white': 'bg-zinc-900',
  'border-neutral-200': 'border-zinc-800',
  'border-neutral-100': 'border-zinc-800',
  'text-neutral-900': 'text-zinc-50',
  'text-neutral-700': 'text-zinc-300',
  'text-neutral-600': 'text-zinc-400',
  'text-neutral-500': 'text-zinc-400',
  'text-neutral-400': 'text-zinc-500',
  'bg-neutral-900': 'bg-zinc-100',
  'text-white': 'text-zinc-900',
  'hover:bg-neutral-100': 'hover:bg-zinc-800',
  'bg-neutral-100': 'bg-zinc-800',
  
  // Specific tweaks
  'bg-amber-50': 'bg-amber-950/30',
  'border-amber-100': 'border-amber-900/50',
  'text-amber-800': 'text-amber-400',
  'text-amber-700': 'text-amber-500',
  
  'bg-emerald-50': 'bg-emerald-950/30',
  'border-emerald-100': 'border-emerald-900/50',
  'text-emerald-700': 'text-emerald-400',
  'text-emerald-900': 'text-emerald-500',
  
  'bg-red-50': 'bg-red-950/30',
  'border-red-100': 'border-red-900/50',
  'text-red-700': 'text-red-400',
  'text-red-900': 'text-red-500',
  
  'focus:ring-neutral-900': 'focus:ring-zinc-100',
  'focus:border-neutral-900': 'focus:border-zinc-100',
  'focus-within:ring-neutral-900': 'focus-within:ring-zinc-100',
  'hover:bg-neutral-800': 'hover:bg-zinc-200',
  
  // Chart Colors
  'stroke="#171717"': 'stroke="#f4f4f5"',
  'fill: \'#171717\'': 'fill: \'#f4f4f5\'',
  'stroke="#E5E5E5"': 'stroke="#27272a"',
  'fill: \'#737373\'': 'fill: \'#a1a1aa\'',
  'boxShadow: \'0 4px 6px -1px rgb(0 0 0 / 0.1)\'': 'boxShadow: \'0 4px 6px -1px rgb(0 0 0 / 0.5)\', backgroundColor: \'#18181b\', color: \'#fafafa\'',
  
  'divide-neutral-100': 'divide-zinc-800',
};

function processFile(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');
  for (const [key, value] of Object.entries(replaceMap)) {
    content = content.split(key).join(value);
  }
  fs.writeFileSync(filePath, content);
}

const files = [
  'src/components/Layout.tsx',
  'src/pages/Dashboard.tsx',
  'src/pages/PlanDuJour.tsx',
  'src/pages/RepasLibre.tsx',
  'src/pages/BaseAliments.tsx',
  'src/pages/ListeCourses.tsx',
  'src/pages/Suivi.tsx',
  'src/pages/Parametres.tsx',
];

files.forEach(processFile);
console.log("Done theme conversion.");
