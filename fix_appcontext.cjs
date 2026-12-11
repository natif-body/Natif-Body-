const fs = require('fs');
let code = fs.readFileSync('src/store/AppContext.tsx', 'utf8');

// The block for 'bloodTests: parsed.bloodTests || [],' needs extras and activities
code = code.replace(
  'bloodTests: parsed.bloodTests || [],\n        };',
  'bloodTests: parsed.bloodTests || [],\n          extras: parsed.extras || [],\n          activities: parsed.activities || [],\n        };'
);

fs.writeFileSync('src/store/AppContext.tsx', code);
