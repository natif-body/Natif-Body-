import re

with open('src/pages/coach/CoachDashboard.tsx', 'r') as f:
    content = f.read()

table_block = """      {/* Client List Summary */}
      <div className="bg-zinc-900 rounded-2xl shadow-sm border border-zinc-800 overflow-hidden">
        <div className="p-6 border-b border-zinc-800 flex items-center justify-between">
          <h3 className="text-lg font-bold text-zinc-50">Vos Clients</h3>
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
            <input 
              type="text" 
              placeholder="Rechercher..." 
              className="pl-9 pr-4 py-2 bg-zinc-950 border border-zinc-800 rounded-lg text-sm text-zinc-300 focus:outline-none focus:border-zinc-600"
            />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-zinc-950/50 text-zinc-500 font-medium">
              <tr>
                <th className="px-6 py-4">Client</th>
                <th className="px-6 py-4">Objectif</th>
                <th className="px-6 py-4">Variation 7J</th>
                <th className="px-6 py-4">Adhérence</th>
                <th className="px-6 py-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800">
              {clients.map(client => (
                <tr key={client.id} className="hover:bg-zinc-800/50 transition-colors">
                  <td className="px-6 py-4 font-bold text-zinc-100">{client.name}</td>
                  <td className="px-6 py-4 text-zinc-400">Sèche (12%)</td>
                  <td className="px-6 py-4 font-medium text-emerald-400">-0.4 kg</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center">
                      <div className="w-full bg-zinc-800 rounded-full h-1.5 mr-2 max-w-[60px]">
                        <div className="bg-emerald-500 h-1.5 rounded-full" style={{ width: '92%' }}></div>
                      </div>
                      <span className="text-zinc-300 text-xs">92%</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button 
                      onClick={() => onSelectClient?.(client)}
                      className="text-zinc-50 font-medium hover:underline text-xs bg-zinc-800 px-3 py-1.5 rounded-lg"
                    >
                      Voir profil
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>"""

if table_block in content:
    content = content.replace(table_block, "")
    with open('src/pages/coach/CoachDashboard.tsx', 'w') as f:
        f.write(content)
    print("Table removed from CoachDashboard.tsx")
else:
    print("Could not find table block in CoachDashboard.tsx")
