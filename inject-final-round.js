const fs = require('fs');

const registryPath = 'd:\\reposhubnew\\tools-website\\src\\components\\tools\\ToolRegistry.tsx';
let registry = fs.readFileSync(registryPath, 'utf8');

const healthSlugs = JSON.parse(fs.readFileSync('d:\\reposhubnew\\tools-website\\health-slugs.json', 'utf8'));
const mathSlugs = JSON.parse(fs.readFileSync('d:\\reposhubnew\\tools-website\\math-slugs.json', 'utf8'));
const financeSlugs = JSON.parse(fs.readFileSync('d:\\reposhubnew\\tools-website\\finance-slugs.json', 'utf8'));

// Filter out already injected
const filterNew = (slugs) => slugs.filter(s => !registry.includes(`'${s}': dynamic`));

const injectStr = (slugs, pathKey) => {
    let str = '';
    for (const slug of filterNew(slugs)) {
        str += `    '${slug}': dynamic(() => import('${pathKey}')),\n`;
    }
    return str;
};

let healthStr = injectStr(healthSlugs, './calculators/SharedHealthEngine');
let mathStr = injectStr(mathSlugs, './calculators/SharedMathEngine');
let financeStr = injectStr(financeSlugs, './calculators/SharedInvestmentEngine');

const fullInjection = [
    healthStr ? `// Health & Fitness\n${healthStr}` : '',
    mathStr ? `// Math & Geometry\n${mathStr}` : '',
    financeStr ? `// Investment & Bonds\n${financeStr}` : ''
].filter(Boolean).join('\n');

if (fullInjection) {
    const marker = "// Education Tools";
    if (registry.includes(marker)) {
        registry = registry.replace(marker, fullInjection + '\n    ' + marker);
    } else { // Fallback just prepend
        registry = registry.replace('const toolComponents', fullInjection + '\n\nconst toolComponents');
    }
    fs.writeFileSync(registryPath, registry);
    console.log(`Injected hundreds of remaining health/math/finance tools into Registry!`);
} else {
    console.log('No new tools to inject.');
}
