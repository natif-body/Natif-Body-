const fs = require('fs');
let code = fs.readFileSync('src/components/DietGenerator.tsx', 'utf8');

code = code.replace(/updateSettings \} = useAppContext\(\);/g, "updateUser, updateSettings } = useAppContext();");

code = code.replace(/const selectedFoods = settings\./g, "const clientSettings = client.settings || settings;\n  const handleUpdateSettings = (updates: Partial<any>) => {\n    updateUser(client.id, { settings: { ...clientSettings, ...updates } });\n  };\n\n  const selectedFoods = clientSettings.");

code = code.replace(/settings\./g, 'clientSettings.');
code = code.replace(/updateSettings\(/g, 'handleUpdateSettings(');

fs.writeFileSync('src/components/DietGenerator.tsx', code);
