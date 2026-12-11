const fs = require('fs');
let code = fs.readFileSync('src/data/defaultData.ts', 'utf8');

code = code.replace(
  "{ id: 'u_client_2', role: 'client', name: 'Victor',",
  "{ id: 'u_client_1', role: 'client', name: 'Victor',"
);

fs.writeFileSync('src/data/defaultData.ts', code);
