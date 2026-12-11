const fs = require('fs');

let code = fs.readFileSync('src/pages/client/ClientDashboard.tsx', 'utf8');

// Ensure useNavigate is imported
if (!code.includes('useNavigate')) {
  code = code.replace("import React from 'react';", "import React from 'react';\nimport { useNavigate } from 'react-router-dom';");
}

fs.writeFileSync('src/pages/client/ClientDashboard.tsx', code);
