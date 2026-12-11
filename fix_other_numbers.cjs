const fs = require('fs');

['src/pages/MesDepenses.tsx', 'src/pages/MonExtra.tsx'].forEach(filePath => {
  let code = fs.readFileSync(filePath, 'utf8');
  
  // Replace {act.kcal} with {Math.round(act.kcal)}
  code = code.replace(/\{act\.kcal\}/g, "{Math.round(act.kcal || 0)}");
  code = code.replace(/\{estimatedActivity\.kcal\}/g, "{Math.round(estimatedActivity.kcal || 0)}");
  
  code = code.replace(/\{estimatedExtra\.kcal\}/g, "{Math.round(estimatedExtra.kcal || 0)}");
  code = code.replace(/\{estimatedExtra\.p\}/g, "{Math.round(estimatedExtra.p || 0)}");
  code = code.replace(/\{estimatedExtra\.c\}/g, "{Math.round(estimatedExtra.c || 0)}");
  code = code.replace(/\{estimatedExtra\.f\}/g, "{Math.round(estimatedExtra.f || 0)}");
  
  fs.writeFileSync(filePath, code);
});

