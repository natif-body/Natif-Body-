const fs = require('fs');
let code = fs.readFileSync('server.ts', 'utf8');

const oldParse = `      let jsonStr = response.text || '{"kcal": 0}';
      jsonStr = jsonStr.replace(/\`\`\`json/g, '').replace(/\`\`\`/g, '').trim();
      jsonStr = jsonStr.replace(/\\n/g, '\\\\n');

      const results = JSON.parse(jsonStr);`;

const newParse = `      let jsonStr = response.text || '{"kcal": 0}';
      jsonStr = jsonStr.replace(/\`\`\`json/g, '').replace(/\`\`\`/g, '').trim();
      
      let results;
      try {
        results = JSON.parse(jsonStr);
      } catch (e) {
        // Fallback for unescaped newlines in transcript
        const escaped = jsonStr.replace(/\\n/g, ' ').replace(/\\r/g, '');
        results = JSON.parse(escaped);
      }`;

code = code.replace(oldParse, newParse);
fs.writeFileSync('server.ts', code);
