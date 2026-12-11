const fs = require('fs');

let code = fs.readFileSync('src/pages/client/ClientDashboard.tsx', 'utf8');

// Remove from the bottom
code = code.replace(/<ClientQuickActions \/>\n\s*<\/div>\n\s*\{\/\* Colonne Latérale: Objectif \*\/\}/g, '</div>\n\n        {/* Colonne Latérale: Objectif */}');

// Add next to title
code = code.replace(
  /Aperçu de ta journée et de tes objectifs\.<\/p>\n\s*<\/div>\n\s*<\/div>/g, 
  'Aperçu de ta journée et de tes objectifs.</p>\n        </div>\n        <div>\n          <ClientQuickActions />\n        </div>\n      </div>'
);

fs.writeFileSync('src/pages/client/ClientDashboard.tsx', code);
