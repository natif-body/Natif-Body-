const fs = require('fs');
let code = fs.readFileSync('src/pages/PlanDuJour.tsx', 'utf8');

const regex = /<div key=\{idx\} className="space-y-4">\s*<h4 className="font-semibold text-zinc-50 flex items-center gap-3">\s*\{meal\.name\}\s*\{\(\(\) => \{[\s\S]*?<\/h4>/g;

const matches = [...code.matchAll(regex)];

if (matches.length > 1) {
    const secondMatchStart = matches[1].index;
    const toRemoveRegex = /<div key=\{idx\} className="space-y-4">[\s\S]*?<\/h4>\s*<div className="space-y-3">/;
    // But wait, the second match is the original one. Let's just do a manual string replace.
}
