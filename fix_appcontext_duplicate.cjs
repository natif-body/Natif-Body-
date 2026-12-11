const fs = require('fs');
let code = fs.readFileSync('src/store/AppContext.tsx', 'utf8');

code = code.replace(
  "import { comprehensiveFoodsDB } from '../data/foodsDB';\nimport React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';\nimport { comprehensiveFoodsDB } from '../data/foodsDB';\n",
  "import { comprehensiveFoodsDB } from '../data/foodsDB';\nimport React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';\n"
);

fs.writeFileSync('src/store/AppContext.tsx', code);
console.log('Removed duplicate');
