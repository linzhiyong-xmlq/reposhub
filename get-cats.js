const fs = require('fs');
const data = JSON.parse(fs.readFileSync('d:\\reposhubnew\\tools-website\\src\\data\\tools.json', 'utf8'));

const categories = {};
data.forEach(tool => {
    if (!categories[tool.category]) {
        categories[tool.category] = [];
    }
    categories[tool.category].push(tool.slug);
});

const out = Object.keys(categories).map(cat => ({
    category: cat,
    count: categories[cat].length,
    examples: categories[cat].slice(0, 5)
}));

fs.writeFileSync('d:\\reposhubnew\\tools-website\\cats.json', JSON.stringify(out, null, 2));
