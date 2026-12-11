const fs = require('fs');

let content = fs.readFileSync('src/pages/BaseAliments.tsx', 'utf8');

const sidebarStart = content.indexOf('{/* SIDEBAR: MES SÉLECTIONS */}');

if (sidebarStart !== -1) {
  // It's the last element before the closing divs.
  // The layout has:
  // <div className="space-y-8">
  //   <div className="space-y-6"> ... main content ... </div>
  //   {/* SIDEBAR */}
  //   <div ...> ... </div>
  // </div>
  // Let's just find the last </div> before the sidebar, or we can just cut to the end of the file except the last `    </div>\n  );\n};\n`

  // Let's just slice until the end of the file and manually add the closing tags.
  const mainContentClose = content.lastIndexOf('</div>', sidebarStart);
  
  content = content.slice(0, sidebarStart);
  
  // Now we are at the end of the `lg:col-span-3` equivalent closing tag, but wait, I already changed it to `<div className="space-y-6">`.
  // Wait, let's just append the necessary closing tags.
  content += `\n      </div>\n    </div>\n  );\n};\n`;
}

// Ensure the variable `getSelectedFoodsDetails` is really removed, and `allowedFoods` etc from states
content = content.replace(/const \[allowedFoods, setAllowedFoods\] = useState<string\[\]>\(currentUser\?\.settings\?\.allowedFoodIds \|\| \[\]\);\n/g, '');
content = content.replace(/const \[allowedPmms, setAllowedPmms\] = useState<string\[\]>\(currentUser\?\.settings\?\.allowedPmmIds \|\| \[\]\);\n/g, '');
content = content.replace(/const \[allowedSups, setAllowedSups\] = useState<string\[\]>\(currentUser\?\.settings\?\.allowedSupplementIds \|\| \[\]\);\n/g, '');

fs.writeFileSync('src/pages/BaseAliments.tsx', content);
console.log('Sidebar removed.');
