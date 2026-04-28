const fs = require('fs');

const data = JSON.parse(fs.readFileSync('d:\\reposhubnew\\tools-website\\src\\data\\tools.json', 'utf8'));
const registryPath = 'd:\\reposhubnew\\tools-website\\src\\components\\tools\\ToolRegistry.tsx';
let registry = fs.readFileSync(registryPath, 'utf8');

const missing = data.filter(t => !registry.includes(`'${t.slug}': dynamic`));

const mappedSlugs = {
    converter: [],
    media: [],
    calculator: [],
    text: [],
    seo: []
};

for (const t of missing) {
    if (t.category === 'Image & PDF Tools' || t.category === 'AI Tools') {
        mappedSlugs.media.push(t.slug);
    }
    else if (t.category === 'Developer & SEO Tools') {
        mappedSlugs.seo.push(t.slug);
    }
    else if (t.category === 'Text Tools' || t.category === 'Education Tools') {
        mappedSlugs.text.push(t.slug);
    }
    else if (t.category === 'Converters' || t.slug.includes('to')) {
        mappedSlugs.converter.push(t.slug);
    }
    else {
        mappedSlugs.calculator.push(t.slug);
    }
}

const injectStr = (slugs, pathKey) => {
    let str = '';
    for (const slug of slugs) {
        if (!registry.includes(`'${slug}': dynamic`)) { // double check
            str += `    '${slug}': dynamic(() => import('${pathKey}')),\n`;
        }
    }
    return str;
};

let converterStr = injectStr(mappedSlugs.converter, './converters/SharedConverter');
let mediaStr = injectStr(mappedSlugs.media, './media/SharedMediaEngine');
let calcStr = injectStr(mappedSlugs.calculator, './calculators/SharedCalculatorEngine');
let textStr = injectStr(mappedSlugs.text, './text/SharedTextTransformer');
let seoStr = injectStr(mappedSlugs.seo, './developers/SharedSEOEngine');

const fullInjection = [
    converterStr ? `// Fallback Converters\n${converterStr}` : '',
    mediaStr ? `// Media & AI\n${mediaStr}` : '',
    calcStr ? `// Fallback Calculators\n${calcStr}` : '',
    textStr ? `// Text & Edu\n${textStr}` : '',
    seoStr ? `// SEO & Analyzers\n${seoStr}` : ''
].filter(Boolean).join('\n');

if (fullInjection) {
    const marker = "// Education Tools";
    if (registry.includes(marker)) {
        registry = registry.replace(marker, fullInjection + '\n    ' + marker);
    } else {
        registry = registry.replace('const toolComponents', fullInjection + '\n\nconst toolComponents');
    }
    fs.writeFileSync(registryPath, registry);
    console.log(`Injected ALL remaining ${missing.length} tools into Registry!`);
} else {
    console.log('No remaining tools to inject.');
}
