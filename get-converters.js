const fs = require('fs');
const data = JSON.parse(fs.readFileSync('d:\\reposhubnew\\tools-website\\src\\data\\tools.json', 'utf8'));

const converters = data.filter(t => t.category === "Converters").map(t => t.slug);
fs.writeFileSync('d:\\reposhubnew\\tools-website\\converter-slugs.json', JSON.stringify(converters, null, 2));

const specificTools = data.filter(t => t.category.includes("Color")).map(t => t.slug);
fs.writeFileSync('d:\\reposhubnew\\tools-website\\color-slugs.json', JSON.stringify(specificTools, null, 2));
