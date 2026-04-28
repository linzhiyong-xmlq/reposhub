const fs = require('fs');

const registryPath = 'd:\\reposhubnew\\tools-website\\src\\components\\tools\\ToolRegistry.tsx';
let registry = fs.readFileSync(registryPath, 'utf8');

const convertersJson = JSON.parse(fs.readFileSync('d:\\reposhubnew\\tools-website\\converter-slugs.json', 'utf8'));
const unitConvertersToInject = convertersJson.filter(c =>
    c.includes('-to-') &&
    !c.includes('pdf') &&
    !c.includes('jpg') &&
    !c.includes('png') &&
    !c.includes('webp') &&
    !c.includes('csv') &&
    !c.includes('json') &&
    !c.includes('xml') &&
    !c.includes('html') &&
    !c.includes('markdown') &&
    !c.includes('mp4') &&
    !c.includes('mp3') &&
    !c.includes('wav') &&
    !c.includes('mov') &&
    !c.includes('avi') &&
    !c.includes('gif') &&
    !c.includes('epub') &&
    !c.includes('mobi') &&
    !c.includes('heic') &&
    !c.includes('svg') &&
    !c.includes('ico') &&
    !c.includes('psd') &&
    !c.includes('tiff') &&
    !c.includes('bmp') &&
    !c.includes('yaml') &&
    !c.includes('base64') &&
    !c.includes('sql') &&
    !c.includes('zip') &&
    !c.includes('tar') &&
    !c.includes('rtf') &&
    !c.includes('binary') &&
    !c.includes('hex') &&
    !c.includes('decimal') &&
    !c.includes('text') &&
    !c.includes('ascii') &&
    !c.includes('rgb') &&
    !c.includes('hsl') &&
    !c.includes('cmyk') &&
    !registry.includes(`'${c}': dynamic`)
);

let injectionString = '';
for (const slug of unitConvertersToInject) {
    injectionString += `    '${slug}': dynamic(() => import('./converters/SharedConverter')),\n`;
}

if (injectionString) {
    const marker = "// Color Tools";
    registry = registry.replace(marker, injectionString + '\n    ' + marker);
    fs.writeFileSync(registryPath, registry);
    console.log(`Injected ${unitConvertersToInject.length} precise unit converters into Registry!`);
} else {
    console.log("No new converters to inject.");
}
