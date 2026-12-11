const fs = require('fs');
let code = fs.readFileSync('src/pages/client/ClientDashboard.tsx', 'utf8');

code = code.replace("import { useNavigate } from 'react-router-dom';", "");
code = code.replace("const navigate = useNavigate();", "");
code = code.replace("onClick={() => navigate('/mon_extra')}", "onClick={() => window.dispatchEvent(new CustomEvent('navigate', { detail: 'mon_extra' }))}");
code = code.replace("onClick={() => navigate('/mes_depenses')}", "onClick={() => window.dispatchEvent(new CustomEvent('navigate', { detail: 'mes_depenses' }))}");

fs.writeFileSync('src/pages/client/ClientDashboard.tsx', code);
