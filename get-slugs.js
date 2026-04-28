const fs = require('fs');
const data = JSON.parse(fs.readFileSync('d:\\reposhubnew\\tools-website\\src\\data\\tools.json', 'utf8'));

const textTools = data.filter(t => t.category === "Text Tools").map(t => t.slug);
fs.writeFileSync('d:\\reposhubnew\\tools-website\\texttools-slugs.json', JSON.stringify(textTools, null, 2));

const bizTools = data.filter(t => t.category === "Business Tools").map(t => t.slug);
fs.writeFileSync('d:\\reposhubnew\\tools-website\\biztools-slugs.json', JSON.stringify(bizTools, null, 2));
