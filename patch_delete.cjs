const fs = require('fs');
let code = fs.readFileSync('src/store/AppContext.tsx', 'utf8');

if (!code.includes('deleteUser: (id: string) => void;')) {
  code = code.replace(
    'addUser: (user: User) => void;',
    'addUser: (user: User) => void;\n  deleteUser: (id: string) => void;'
  );
  
  code = code.replace(
    /const addUser = \(user: User\) => \{\s*setState\(prev => \(\{\s*\.\.\.prev,\s*users: \[\.\.\.prev\.users, user\]\s*\}\)\);\s*\};/,
    `const addUser = (user: User) => {
    setState(prev => ({ ...prev, users: [...prev.users, user] }));
  };
  
  const deleteUser = (id: string) => {
    setState(prev => ({
      ...prev,
      users: prev.users.filter(u => u.id !== id)
    }));
  };`
  );
  
  code = code.replace(
    /addUser,/,
    'addUser,\n      deleteUser,'
  );
  
  fs.writeFileSync('src/store/AppContext.tsx', code);
}
