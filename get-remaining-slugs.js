const fs = require('fs');
const data = JSON.parse(fs.readFileSync('d:\\reposhubnew\\tools-website\\src\\data\\tools.json', 'utf8'));

const itHashes = data.filter(t => t.category === "Developer & SEO Tools" && (t.slug.includes('hash') || t.slug.includes('md5') || t.slug.includes('sha') || t.slug.includes('base64') || t.slug.includes('encode') || t.slug.includes('decode') || t.slug.includes('uuid') || t.slug.includes('guid'))).map(t => t.slug);
const formatters = data.filter(t => t.slug.includes('format') || t.slug.includes('minifier') || t.slug.includes('beautifier') || t.slug.includes('xml-to-') || t.slug.includes('json-to-')).map(t => t.slug);
const devAndNetwork = data.filter(t => t.slug.includes('ip') || t.slug.includes('regex') || t.slug.includes('mac') || t.slug.includes('dns') || t.slug.includes('ping') || t.slug.includes('validator') || t.slug.includes('checksum')).map(t => t.slug);
const randomAndFun = data.filter(t => t.category === "Fun & Random Tools" || t.slug.includes('qr') || t.slug.includes('barcode') || t.slug.includes('random')).map(t => t.slug);

fs.writeFileSync('d:\\reposhubnew\\tools-website\\hash-slugs.json', JSON.stringify(itHashes, null, 2));
fs.writeFileSync('d:\\reposhubnew\\tools-website\\format-slugs.json', JSON.stringify(formatters, null, 2));
fs.writeFileSync('d:\\reposhubnew\\tools-website\\network-slugs.json', JSON.stringify(devAndNetwork, null, 2));
fs.writeFileSync('d:\\reposhubnew\\tools-website\\fun-slugs.json', JSON.stringify(randomAndFun, null, 2));

console.log(`Hashes: ${itHashes.length}`);
console.log(`Formatters: ${formatters.length}`);
console.log(`Network/Dev: ${devAndNetwork.length}`);
console.log(`Random/Fun: ${randomAndFun.length}`);
