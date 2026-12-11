const fs = require('fs');
let code = fs.readFileSync('src/pages/client/ClientDashboard.tsx', 'utf8');

const regex = /let currentPlan = mealPlans\.find\(m => m\.clientId === currentUser\.id\);[\s\S]*?if \(!currentPlan\) \{[\s\S]*?\}/;

const replacement = `
    let currentPlan = mealPlans.find(m => m.clientId === currentUser.id);
    
    if (!currentPlan) {
      // In Dashboard, don't generate on the fly since we can't easily save from inside the render loop without a useEffect
      // We will just show a fallback message, and suggest they visit the Plan du Jour to generate it.
    }
`;

code = code.replace(regex, replacement);

fs.writeFileSync('src/pages/client/ClientDashboard.tsx', code);
