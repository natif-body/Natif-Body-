const fs = require('fs');

let content = fs.readFileSync('src/pages/BaseAliments.tsx', 'utf8');

// Remove getSelectedFoodsDetails
content = content.replace(/const getSelectedFoodsDetails = \(\) => \{[\s\S]*?return grouped;\n\s*\};\n\n\s*const selectedFoodsGrouped = getSelectedFoodsDetails\(\);\n/g, '');

// Clean up isSelected from rendering classes
content = content.replace(/\$\{isSelected \? 'bg-emerald-500\/10 border-emerald-500\/30' : 'bg-zinc-900 border-zinc-800 hover:border-zinc-700'\}/g, 'bg-zinc-900 border-zinc-800 hover:border-zinc-700');
content = content.replace(/\$\{[\s]*isSelected \? 'bg-emerald-500\/5 border-emerald-500\/30 shadow-\[inset_0_0_0_1px_rgba\(16,185,129,0\.2\)\]' : 'bg-zinc-900 border-zinc-800 hover:border-zinc-700'[\s]*\}/g, 'bg-zinc-900 border-zinc-800 hover:border-zinc-700');
content = content.replace(/\$\{[\s]*isSelected \? 'bg-purple-500\/10 border-purple-500\/30' : 'bg-zinc-900 border-zinc-800 hover:border-zinc-700'[\s]*\}/g, 'bg-zinc-900 border-zinc-800 hover:border-zinc-700');

// Remove the sidebar! It's starting around `{/* PREP MY MEAL SECTION */}` or similar.
// Wait, looking at the previous grep, I see:
/*
  {/* PREP MY MEAL SECTION *\/}
  <div>
    <h4 className="text-xs font-bold text-emerald-500 uppercase tracking-wider mb-3">Prep My Meal ({allowedPmms.length})</h4>
*/
// The sidebar has a wrapping div maybe? ` {/* Sidebar : Sélections */} `
const sidebarStart = content.indexOf('{/* Sidebar : Sélections */}');
if (sidebarStart !== -1) {
  // Try to find the start of the Modal to cut until there
  const modalStart = content.indexOf('{/* Add Modal */}');
  if (modalStart !== -1) {
    content = content.slice(0, sidebarStart) + content.slice(modalStart);
  }
} else {
  // If the comment was removed, I need to find something else.
  // Let's find `<h3 className="text-xl font-bold text-zinc-100 flex items-center mb-6">` 
  // which might be `Mes sélections`
  const mesSelectionsStart = content.indexOf('<h3 className="text-xl font-bold text-zinc-100 flex items-center mb-6">');
  if (mesSelectionsStart !== -1) {
    // Find the enclosing div, probably `<div className="sticky top-6">` or `<div className="bg-zinc-950/50...`
    // It's safer to just regex out the whole thing if we know it.
    // Let's just remove the block with allowedPmms/allowedFoods
  }
}

// Let's just use string slicing on specific known markers.
const startCut = content.lastIndexOf('<div className="lg:col-span-1 space-y-6">');
const endCut = content.indexOf('{/* Add Modal */}');
if (startCut !== -1 && endCut !== -1 && startCut < endCut) {
  content = content.slice(0, startCut) + content.slice(endCut);
} else {
  // Maybe it's already removed? Let's check where allowedPmms is used.
  console.log("Could not find startCut");
  // Let's remove any block containing PREP MY MEAL SECTION to the Enregistrer button
  const start = content.indexOf('PREP MY MEAL SECTION');
  const end = content.indexOf('Enregistrer les choix');
  if (start !== -1 && end !== -1) {
    // We will just remove from <div> before start to </button>...</div>
    // It's easier to remove the `allowedPmms` related code with a targeted regex.
    content = content.replace(/\{(\/\* PREP MY MEAL SECTION \*\/)?[\s\S]*?handleSaveChanges[\s\S]*?<\/button>\s*<\/div>\s*<\/div>\s*<\/div>/, '');
  }
}

fs.writeFileSync('src/pages/BaseAliments.tsx', content);
