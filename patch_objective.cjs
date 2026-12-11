const fs = require('fs');

// Patch ClientProfile
let code1 = fs.readFileSync('src/pages/coach/ClientProfile.tsx', 'utf8');

const helper = `
const getObjectiveDisplay = (client: any, settings: any) => {
  const intensity = settings?.dietIntensity;
  if (intensity) {
    if (intensity === 'tres_peu_restrictive') return 'Sèche (Très peu restrictive)';
    if (intensity === 'moderee') return 'Sèche (Modérée)';
    if (intensity === 'tres_restrictive') return 'Sèche (Très restrictive)';
    if (intensity === 'maintien_strict') return 'Maintien calorique';
    if (intensity === 'pm_legere') return 'Prise de masse (Légère)';
    if (intensity === 'pm_intense') return 'Prise de masse (Intense)';
  }
  if (client.objective) {
    const base = client.objective === 'sèche' ? 'Sèche' : (client.objective === 'prise_de_masse' ? 'Prise de masse' : 'Maintien');
    return \`\${base} \${client.objectiveDetails ? '(' + client.objectiveDetails + ')' : ''}\`.trim();
  }
  return 'Non défini';
};
`;

code1 = code1.replace("export const ClientProfile: React.FC<Props> = ({ client, onBack }) => {", helper + "\nexport const ClientProfile: React.FC<Props> = ({ client, onBack }) => {");

const oldHeader1 = "Objectif : {currentClient.objective === 'sèche' ? 'Sèche' : (currentClient.objective === 'prise_de_masse' ? 'Prise de masse' : (currentClient.objective === 'maintien' ? 'Maintien' : 'Non défini'))} {currentClient.objectiveDetails ? `(${currentClient.objectiveDetails})` : ''}";
const newHeader1 = "Objectif : {getObjectiveDisplay(currentClient, clientSettings)}";

code1 = code1.replace(oldHeader1, newHeader1);
fs.writeFileSync('src/pages/coach/ClientProfile.tsx', code1);

// Patch ClientDashboard
let code2 = fs.readFileSync('src/pages/client/ClientDashboard.tsx', 'utf8');

code2 = code2.replace("export const ClientDashboard: React.FC = () => {", helper + "\nexport const ClientDashboard: React.FC = () => {");

const oldHeader2 = `{currentUser.objective && (
            <div className="text-sm text-emerald-500 font-medium uppercase tracking-wider mt-1">
              Objectif : {currentUser.objective === 'sèche' ? 'Sèche' : (currentUser.objective === 'prise_de_masse' ? 'Prise de masse' : 'Maintien')} {currentUser.objectiveDetails ? \`(\${currentUser.objectiveDetails})\` : ''}
            </div>
          )}`;
const newHeader2 = `<div className="text-sm text-emerald-500 font-medium uppercase tracking-wider mt-1">
              Objectif : {getObjectiveDisplay(currentUser, settings)}
            </div>`;

code2 = code2.replace(oldHeader2, newHeader2);
fs.writeFileSync('src/pages/client/ClientDashboard.tsx', code2);

console.log("Patched both components.");
