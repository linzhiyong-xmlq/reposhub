const fs = require('fs');
const data = JSON.parse(fs.readFileSync('d:\\reposhubnew\\tools-website\\src\\data\\tools.json', 'utf8'));

const timeSlugs = data.filter(t =>
    t.slug.includes('time') ||
    t.slug.includes('date') ||
    t.slug.includes('age') ||
    t.slug.includes('stopwatch') ||
    t.slug.includes('timer') ||
    t.slug.includes('calendar') ||
    t.slug.includes('days-between') ||
    t.slug.includes('hours') ||
    t.slug.includes('minutes') ||
    t.slug.includes('seconds') ||
    t.slug.includes('leap-year') ||
    t.slug.includes('century') ||
    t.slug.includes('millennium')
).map(t => t.slug);

const scienceSlugs = data.filter(t =>
    t.category === 'Science & Specialized Tools' ||
    t.slug.includes('ohm') ||
    t.slug.includes('voltage') ||
    t.slug.includes('current') ||
    t.slug.includes('power') ||
    t.slug.includes('resistance') ||
    t.slug.includes('capacit') ||
    t.slug.includes('induct') ||
    t.slug.includes('fluid') ||
    t.slug.includes('flow') ||
    t.slug.includes('pressure') ||
    t.slug.includes('kinetic') ||
    t.slug.includes('velocity') ||
    t.slug.includes('acceleration') ||
    t.slug.includes('gravity') ||
    t.slug.includes('density') ||
    t.slug.includes('mass') ||
    t.slug.includes('energy') ||
    t.slug.includes('work') ||
    t.slug.includes('momentum') ||
    t.slug.includes('frequency') ||
    t.slug.includes('wavelength') ||
    t.slug.includes('speed-of-light') ||
    t.slug.includes('mach') ||
    t.slug.includes('decibel') ||
    t.slug.includes('gas-law') ||
    t.slug.includes('thermodynamic')
).map(t => t.slug);

fs.writeFileSync('d:\\reposhubnew\\tools-website\\time-slugs.json', JSON.stringify([...new Set(timeSlugs)], null, 2));
fs.writeFileSync('d:\\reposhubnew\\tools-website\\science-slugs.json', JSON.stringify([...new Set(scienceSlugs)], null, 2));

console.log(`Time Tools: ${[...new Set(timeSlugs)].length}`);
console.log(`Science Tools: ${[...new Set(scienceSlugs)].length}`);
