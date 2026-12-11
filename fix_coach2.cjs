const fs = require('fs');
let code = fs.readFileSync('src/pages/coach/CoachDashboard.tsx', 'utf8');

const regex = /        <\/div>      <\/div>    <\/div>/;
code = code.replace(regex, "        </div>      </div>    </div>\n  );\n};");

fs.writeFileSync('src/pages/coach/CoachDashboard.tsx', code);
