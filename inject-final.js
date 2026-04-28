const fs = require('fs');

const registryPath = 'd:\\reposhubnew\\tools-website\\src\\components\\tools\\ToolRegistry.tsx';
let registry = fs.readFileSync(registryPath, 'utf8');

const hashSlugs = JSON.parse(fs.readFileSync('d:\\reposhubnew\\tools-website\\hash-slugs.json', 'utf8'));
const formatSlugs = JSON.parse(fs.readFileSync('d:\\reposhubnew\\tools-website\\format-slugs.json', 'utf8'));
const networkSlugs = JSON.parse(fs.readFileSync('d:\\reposhubnew\\tools-website\\network-slugs.json', 'utf8'));
const funSlugs = JSON.parse(fs.readFileSync('d:\\reposhubnew\\tools-website\\fun-slugs.json', 'utf8'));

// Filter out already injected
const filterNew = (slugs) => slugs.filter(s => !registry.includes(`'${s}': dynamic`));

const injectStr = (slugs, pathKey) => {
    let str = '';
    for (const slug of filterNew(slugs)) {
        str += `    '${slug}': dynamic(() => import('${pathKey}')),\n`;
    }
    return str;
};

let devStr = injectStr(hashSlugs, './developers/SharedDevTool');
let formStr = injectStr(formatSlugs, './developers/SharedFormatter');
let netStr = injectStr(networkSlugs, './developers/SharedNetworkEngine');
let funStr = injectStr(funSlugs, './generators/SharedGenerator');

const fullInjection = [
    devStr ? `// Developer Encode & Hashes\n${devStr}` : '',
    formStr ? `// Formatters & Linters\n${formStr}` : '',
    netStr ? `// Network & Validation\n${netStr}` : '',
    funStr ? `// Random & Fun\n${funStr}` : ''
].filter(Boolean).join('\n');

if (fullInjection) {
    const marker = "// Education Tools";
    registry = registry.replace(marker, fullInjection + '\n    ' + marker);
    fs.writeFileSync(registryPath, registry);
    console.log(`Injected hundreds of remaining tools into Registry!`);
} else {
    console.log('No new IT, Dev, or Fun tools to inject.');
}
