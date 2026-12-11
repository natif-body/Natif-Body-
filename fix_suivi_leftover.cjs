const fs = require('fs');
let code = fs.readFileSync('src/pages/coach/ClientProfile.tsx', 'utf8');

// The leftover starts at line 883 (approx) up to the end of the component.
// We just want to remove everything from `{tracking.photos && ...` up to the FIRST closing `</div></div></div>);};`

const badCodeRegex = /\{tracking\.photos && \([\s\S]*?Aucun suivi trouvé pour ce client\.<\/div>\s*\)\}\s*<\/div>\s*<\/div>\s*\)\}/;
code = code.replace(badCodeRegex, "");

fs.writeFileSync('src/pages/coach/ClientProfile.tsx', code);
