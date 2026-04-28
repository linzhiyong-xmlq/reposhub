const fs = require('fs');
const data = JSON.parse(fs.readFileSync('d:\\reposhubnew\\tools-website\\src\\data\\tools.json', 'utf8'));

const healthSlugs = data.filter(t =>
    t.category === 'Health & Fitness' ||
    t.slug.includes('calorie') ||
    t.slug.includes('pregnancy') ||
    t.slug.includes('bmi') ||
    t.slug.includes('bmr') ||
    t.slug.includes('macro') ||
    t.slug.includes('waist') ||
    t.slug.includes('body-fat') ||
    t.slug.includes('ovulation') ||
    t.slug.includes('weight') ||
    t.slug.includes('water-intake') ||
    t.slug.includes('sleep')
).map(t => t.slug);

const mathSlugs = data.filter(t =>
    t.category === 'Calculators' && (
        t.slug.includes('area') ||
        t.slug.includes('volume') ||
        t.slug.includes('fraction') ||
        t.slug.includes('percentage') ||
        t.slug.includes('lcm') ||
        t.slug.includes('gcd') ||
        t.slug.includes('pythagorean') ||
        t.slug.includes('geometry') ||
        t.slug.includes('triangle') ||
        t.slug.includes('circle') ||
        t.slug.includes('rectangle') ||
        t.slug.includes('math') ||
        t.slug.includes('factor') ||
        t.slug.includes('equation') ||
        t.slug.includes('kinetic') ||
        t.slug.includes('force') ||
        t.slug.includes('physics')
    )
).map(t => t.slug);

const financeSlugs = data.filter(t =>
    (t.category === 'Financial Tools' || t.category === 'Calculators' || t.category === 'Business Tools') && (
        t.slug.includes('depreciation') ||
        t.slug.includes('amortization') ||
        t.slug.includes('bond') ||
        t.slug.includes('pension') ||
        t.slug.includes('retirement') ||
        t.slug.includes('option') ||
        t.slug.includes('irr') ||
        t.slug.includes('npv') ||
        t.slug.includes('cagr') ||
        t.slug.includes('tax') ||
        t.slug.includes('investment') ||
        t.slug.includes('inflation') ||
        t.slug.includes('mortgage')
    )
).map(t => t.slug);

fs.writeFileSync('d:\\reposhubnew\\tools-website\\health-slugs.json', JSON.stringify([...new Set(healthSlugs)], null, 2));
fs.writeFileSync('d:\\reposhubnew\\tools-website\\math-slugs.json', JSON.stringify([...new Set(mathSlugs)], null, 2));
fs.writeFileSync('d:\\reposhubnew\\tools-website\\finance-slugs.json', JSON.stringify([...new Set(financeSlugs)], null, 2));

console.log(`Health Tools: ${[...new Set(healthSlugs)].length}`);
console.log(`Math Tools: ${[...new Set(mathSlugs)].length}`);
console.log(`Finance/Investment Tools: ${[...new Set(financeSlugs)].length}`);
