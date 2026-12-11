const fs = require('fs');
let code = fs.readFileSync('src/store/AppContext.tsx', 'utf8');

if (!code.includes("import { comprehensiveFoodsDB }")) {
  code = code.replace(
    "import { \n  Food,",
    "import { comprehensiveFoodsDB } from '../data/foodsDB';\nimport { \n  Food,"
  );
  // Just in case it's in a single line
  code = code.replace(
    "import { Food,",
    "import { comprehensiveFoodsDB } from '../data/foodsDB';\nimport { Food,"
  );
  
  // Actually let's just prepend it after the React import
  code = code.replace(
    "import React,",
    "import { comprehensiveFoodsDB } from '../data/foodsDB';\nimport React,"
  );
  fs.writeFileSync('src/store/AppContext.tsx', code);
}
console.log('Fixed AppContext import');
