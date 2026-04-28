const fs = require('fs');

const registryPath = 'd:\\reposhubnew\\tools-website\\src\\components\\tools\\ToolRegistry.tsx';
let registry = fs.readFileSync(registryPath, 'utf8');

const bizToolsJson = JSON.parse(fs.readFileSync('d:\\reposhubnew\\tools-website\\biztools-slugs.json', 'utf8'));

// Determine component path based on slug type
const getComponentPath = (slug) => {
    const generatorKeywords = ['generator', 'builder', 'template', 'planner', 'tracker', 'scheduler'];
    if (generatorKeywords.some(keyword => slug.includes(keyword))) {
        return './generators/SharedInvoiceEngine';
    }
    return './calculators/SharedFinanceEngine';
};

const bizToolsToInject = bizToolsJson.filter(c => !registry.includes(`'${c}': dynamic`));

let injectionString = '';
for (const slug of bizToolsToInject) {
    injectionString += `    '${slug}': dynamic(() => import('${getComponentPath(slug)}')),\n`;
}

if (injectionString) {
    const marker = "// Education Tools";
    registry = registry.replace(marker, '// Business & Financial Tools\n' + injectionString + '\n    ' + marker);
    fs.writeFileSync(registryPath, registry);
    console.log(`Injected ${bizToolsToInject.length} business tools into Registry!`);
} else {
    console.log("No new business tools to inject.");
}
