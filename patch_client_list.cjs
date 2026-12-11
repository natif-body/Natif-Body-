const fs = require('fs');
let code = fs.readFileSync('src/pages/coach/ClientList.tsx', 'utf8');

if (!code.includes('import { useAppContext }')) {
  code = code.replace(
    "import React from 'react';",
    "import React from 'react';\nimport { useAppContext } from '../../store/AppContext';\nimport { X } from 'lucide-react';"
  );
} else if (!code.includes('import { X }')) {
  code = code.replace(
    "import React",
    "import { X } from 'lucide-react';\nimport React"
  );
}

if (!code.includes('deleteUser')) {
  code = code.replace(
    "export const ClientList: React.FC<{ onSelectClient?: (c: any) => void }> = ({ onSelectClient }) => {",
    "export const ClientList: React.FC<{ onSelectClient?: (c: any) => void }> = ({ onSelectClient }) => {\n  const { deleteUser } = useAppContext();"
  );
}

const replacement = `
<td className="px-6 py-4 text-right">
  <div className="flex items-center justify-end space-x-2">
    <button 
      onClick={() => onSelectClient?.(client)}
      className="text-zinc-50 font-medium hover:underline text-xs bg-zinc-800 px-3 py-1.5 rounded-lg"
    >
      Voir profil
    </button>
    <button 
      onClick={() => {
        if (window.confirm('Supprimer cet utilisateur ?')) {
          deleteUser(client.id);
        }
      }}
      className="text-red-400 hover:text-red-300 hover:bg-red-400/10 p-1.5 rounded-lg transition-colors"
      title="Supprimer"
    >
      <X className="w-4 h-4" />
    </button>
  </div>
</td>
`;

code = code.replace(/<td className="px-6 py-4 text-right">[\s\S]*?<\/td>/, replacement);

fs.writeFileSync('src/pages/coach/ClientList.tsx', code);
