import fs from 'fs';
let code = fs.readFileSync('server.ts', 'utf8');

const audioRouteStart = code.indexOf("app.post('/api/estimate-meal-audio'");
const nextRouteStart = code.indexOf("// API Route for Meal Text Analysis");

if (audioRouteStart !== -1 && nextRouteStart !== -1) {
  code = code.substring(0, audioRouteStart) + code.substring(nextRouteStart);
  fs.writeFileSync('server.ts', code);
  console.log("Removed audio route.");
}
