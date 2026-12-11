const fs = require('fs');

let code = fs.readFileSync('src/App.tsx', 'utf8');

if (!code.includes('window.addEventListener("navigate"')) {
    code = code.replace(
        'const [selectedClient, setSelectedClient] = useState<User | null>(null);',
        `const [selectedClient, setSelectedClient] = useState<User | null>(null);\n\n  React.useEffect(() => {\n    const handleNavigate = (e: any) => setActiveTab(e.detail);\n    window.addEventListener('navigate', handleNavigate);\n    return () => window.removeEventListener('navigate', handleNavigate);\n  }, []);`
    );
    fs.writeFileSync('src/App.tsx', code);
}
