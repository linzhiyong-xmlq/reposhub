const fs = require('fs');

const registryPath = 'd:\\reposhubnew\\tools-website\\src\\components\\tools\\ToolRegistry.tsx';
let registry = fs.readFileSync(registryPath, 'utf8');

const timeSlugs = JSON.parse(fs.readFileSync('d:\\reposhubnew\\tools-website\\time-slugs.json', 'utf8'));
const scienceSlugs = JSON.parse(fs.readFileSync('d:\\reposhubnew\\tools-website\\science-slugs.json', 'utf8'));

// Filter out already injected
const filterNew = (slugs) => slugs.filter(s => !registry.includes(`'${s}': dynamic`));

const injectStr = (slugs, pathKey) => {
    let str = '';
    for (const slug of filterNew(slugs)) {
        str += `    '${slug}': dynamic(() => import('${pathKey}')),\n`;
    }
    return str;
};

// Map time to SharedDateEngine (some time converters might exist, but we will let them default to DateEngine if not caught before. Actually, we should map them to DateEngine)
let timeStr = injectStr(timeSlugs, './calculators/SharedDateEngine');
let scienceStr = injectStr(scienceSlugs, './calculators/SharedScienceEngine');

const fullInjection = [
    timeStr ? `// Date & Time Calculation Engine\n${timeStr}` : '',
    scienceStr ? `// Science & Specialized Engineering Engine\n${scienceStr}` : ''
].filter(Boolean).join('\n');

if (fullInjection) {
    const marker = "// Education Tools";
    if (registry.includes(marker)) {
        registry = registry.replace(marker, fullInjection + '\n    ' + marker);
    } else { // Fallback just prepend
        registry = registry.replace('const toolComponents', fullInjection + '\n\nconst toolComponents');
    }
    fs.writeFileSync(registryPath, registry);
    console.log(`Injected Time and Science tools into Registry!`);
} else {
    console.log('No new time/science tools to inject.');
}
