const fs = require('fs');
const data = JSON.parse(fs.readFileSync('d:\\reposhubnew\\tools-website\\src\\data\\tools.json', 'utf8'));
const registry = fs.readFileSync('d:\\reposhubnew\\tools-website\\src\\components\\tools\\ToolRegistry.tsx', 'utf8');

const missing = data.filter(t => !registry.includes(`'${t.slug}': dynamic`));

console.log(`Missing count: `, missing.length);
console.log(`Categories of missing tools:`);
const cats = {};
missing.forEach(m => {
    cats[m.category] = (cats[m.category] || 0) + 1;
});
console.log(cats);

console.log('Sample missing slugs: ', missing.slice(0, 30).map(m => m.slug).join(', '));
