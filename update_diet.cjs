const fs = require('fs');
let content = fs.readFileSync('src/components/DietGenerator.tsx', 'utf8');

// Replace component declaration
content = content.replace(
  'export const BaseAliments: React.FC = () => {',
  'export const DietGenerator: React.FC<{ client: User }> = ({ client }) => {'
);

// Replace hook to extract currentUser
content = content.replace(
  'const { foods, prepMyMeals, supplements, currentUser, updateUser, addFood, addPrepMyMeal, addSupplement } = useAppContext();',
  'const { foods, prepMyMeals, supplements, updateUser, addFood, addPrepMyMeal, addSupplement } = useAppContext();'
);

// Replace state initializations
content = content.replace(
  'const [allowedFoods, setAllowedFoods] = useState<string[]>(currentUser?.settings?.allowedFoodIds || []);',
  'const [allowedFoods, setAllowedFoods] = useState<string[]>(client?.settings?.allowedFoodIds || []);'
);
content = content.replace(
  'const [allowedPmms, setAllowedPmms] = useState<string[]>(currentUser?.settings?.allowedPmmIds || []);',
  'const [allowedPmms, setAllowedPmms] = useState<string[]>(client?.settings?.allowedPmmIds || []);'
);
content = content.replace(
  'const [allowedSups, setAllowedSups] = useState<string[]>(currentUser?.settings?.allowedSupplementIds || []);',
  'const [allowedSups, setAllowedSups] = useState<string[]>(client?.settings?.allowedSupplementIds || []);'
);

// Replace save function references
content = content.replace(/currentUser\?/g, 'client?');
content = content.replace(/currentUser\./g, 'client.');
content = content.replace(/currentUser/g, 'client');

fs.writeFileSync('src/components/DietGenerator.tsx', content);
console.log('Done replacing strings in DietGenerator.tsx');
