const fs = require('fs');
let code = fs.readFileSync('src/store/AppContext.tsx', 'utf8');

const oldFn = `  const updateUser = (id: string, updates: Partial<User>) => {
    setState(prev => ({ ...prev, users: prev.users.map(u => u.id === id ? { ...u, ...updates } : u) }));
  };`;

const newFn = `  const updateUser = (id: string, updates: Partial<User>) => {
    setState(prev => {
      const newUsers = prev.users.map(u => u.id === id ? { ...u, ...updates } : u);
      const newCurrentUser = prev.currentUser.id === id ? { ...prev.currentUser, ...updates } : prev.currentUser;
      return { ...prev, users: newUsers, currentUser: newCurrentUser };
    });
  };`;

code = code.replace(oldFn, newFn);
fs.writeFileSync('src/store/AppContext.tsx', code);
