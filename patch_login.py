import re

with open('src/pages/Login.tsx', 'r') as f:
    content = f.read()

buttons_old = """              <button
                type="button"
                onClick={() => {
                  const user = users.find(u => u.role === 'admin') || mockUsers.find(u => u.role === 'admin');
                  if (user) { setCurrentUser(user); onLogin(user); }
                }}
                className="w-full flex justify-center py-2 px-4 border border-zinc-700 rounded-lg shadow-sm text-sm font-medium text-amber-500 bg-zinc-950 hover:bg-zinc-800 focus:outline-none transition-colors"
              >
                Connexion Admin
              </button>
              <button
                type="button"
                onClick={() => {
                  const user = users.find(u => u.role === 'coach') || mockUsers.find(u => u.role === 'coach');
                  if (user) { setCurrentUser(user); onLogin(user); }
                }}
                className="w-full flex justify-center py-2 px-4 border border-zinc-700 rounded-lg shadow-sm text-sm font-medium text-emerald-500 bg-zinc-950 hover:bg-zinc-800 focus:outline-none transition-colors"
              >
                Connexion Coach
              </button>"""

buttons_new = """              <button
                type="button"
                onClick={() => {
                  const user = users.find(u => u.role === 'admin') || mockUsers.find(u => u.role === 'admin');
                  if (user) { setCurrentUser(user); onLogin(user); }
                }}
                className="w-full flex justify-center py-2 px-4 border border-zinc-700 rounded-lg shadow-sm text-sm font-medium text-emerald-500 bg-zinc-950 hover:bg-zinc-800 focus:outline-none transition-colors"
              >
                Connexion Coach / Admin
              </button>"""

content = content.replace(buttons_old, buttons_new)

with open('src/pages/Login.tsx', 'w') as f:
    f.write(content)
