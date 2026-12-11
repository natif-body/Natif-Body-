const fs = require('fs');
let code = fs.readFileSync('src/pages/coach/ClientList.tsx', 'utf8');

code = code.replace(
  "const { users } = useAppContext();",
  "const { users, deleteUser } = useAppContext();"
);

fs.writeFileSync('src/pages/coach/ClientList.tsx', code);
