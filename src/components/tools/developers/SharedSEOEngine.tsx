'use client';

import React, { useMemo, useState } from 'react';
import { Tool } from '../../../lib/tools';
import s from './DevTools.module.css';

interface Props {
    tool?: Tool;
}

function parseKeyValueInput(raw: string) {
    return raw
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean)
        .reduce<Record<string, string>>((acc, line) => {
            const [key, ...rest] = line.split(':');
            if (rest.length) acc[key.trim().toLowerCase()] = rest.join(':').trim();
            return acc;
        }, {});
}

function slugify(text: string) {
    return text.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

function hexToRgb(hex: string) {
    let value = hex.replace('#', '').trim();
    if (value.length === 3) value = value.split('').map((char) => char + char).join('');
    if (!/^[0-9a-f]{6}$/i.test(value)) throw new Error('Invalid HEX color');
    const r = parseInt(value.slice(0, 2), 16);
    const g = parseInt(value.slice(2, 4), 16);
    const b = parseInt(value.slice(4, 6), 16);
    return { r, g, b };
}

function rgbToHex(r: number, g: number, b: number) {
    return `#${[r, g, b].map((value) => Math.max(0, Math.min(255, value)).toString(16).padStart(2, '0')).join('').toUpperCase()}`;
}

function rgbToHsl(r: number, g: number, b: number) {
    const nr = r / 255;
    const ng = g / 255;
    const nb = b / 255;
    const max = Math.max(nr, ng, nb);
    const min = Math.min(nr, ng, nb);
    const delta = max - min;
    let h = 0;
    const l = (max + min) / 2;
    const s = delta === 0 ? 0 : delta / (1 - Math.abs(2 * l - 1));
    if (delta !== 0) {
        if (max === nr) h = ((ng - nb) / delta) % 6;
        else if (max === ng) h = (nb - nr) / delta + 2;
        else h = (nr - ng) / delta + 4;
    }
    return { h: Math.round(h * 60 < 0 ? h * 60 + 360 : h * 60), s: Math.round(s * 100), l: Math.round(l * 100) };
}

function hslToRgb(h: number, s: number, l: number) {
    const ns = s / 100;
    const nl = l / 100;
    const c = (1 - Math.abs(2 * nl - 1)) * ns;
    const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
    const m = nl - c / 2;
    let r = 0;
    let g = 0;
    let b = 0;
    if (h < 60) [r, g, b] = [c, x, 0];
    else if (h < 120) [r, g, b] = [x, c, 0];
    else if (h < 180) [r, g, b] = [0, c, x];
    else if (h < 240) [r, g, b] = [0, x, c];
    else if (h < 300) [r, g, b] = [x, 0, c];
    else [r, g, b] = [c, 0, x];
    return { r: Math.round((r + m) * 255), g: Math.round((g + m) * 255), b: Math.round((b + m) * 255) };
}

function unsupportedNetworkTool(name: string) {
    return `${name} needs live network access or an external API to be accurate.\n\nThis frontend tool reports that limitation explicitly instead of returning a fake audit result.`;
}

function getToolPreset(slug: string) {
    if (slug.includes('meta-tag-generator')) return { helper: 'Use key:value lines such as title, description, and keywords.', example: 'title: Example Page\ndescription: A concise summary for search results.\nkeywords: tools, browser, productivity' };
    if (slug.includes('open-graph-generator')) return { helper: 'Provide title, description, url, and type.', example: 'title: Product Launch\ndescription: Shareable preview for social links.\nurl: https://example.com/launch\ntype: website' };
    if (slug.includes('twitter-card-generator')) return { helper: 'Set card, title, and description values.', example: 'card: summary_large_image\ntitle: Product Launch\ndescription: Preview copy for Twitter/X.' };
    if (slug.includes('schema-markup-generator-json-ld')) return { helper: 'Provide type, title, description, and url.', example: 'type: WebPage\ntitle: Example Page\ndescription: Structured data example.\nurl: https://example.com/page' };
    if (slug.includes('robots-txt-generator')) return { helper: 'Enter one path per line to disallow.', example: '/admin\n/private' };
    if (slug.includes('sitemap-generator')) return { helper: 'Enter one absolute URL per line.', example: 'https://example.com/\nhttps://example.com/about' };
    if (slug.includes('title-tag-analyzer')) return { helper: 'Paste a candidate page title.', example: 'Fast local browser tools for PDF, image, and data tasks' };
    if (slug.includes('heading-structure-checker') || slug.includes('noindex-checker-basic')) return { helper: 'Paste raw HTML for analysis.', example: '<h1>Page Title</h1>\n<h2>Section</h2>' };
    if (slug.includes('utm-builder') || slug.includes('utm-campaign-link-generator')) return { helper: 'Set source, medium, campaign, and optional term/content.', example: 'url: https://example.com/pricing\nsource: newsletter\nmedium: email\ncampaign: spring-launch' };
    if (slug.includes('query-string-parser')) return { helper: 'Paste a query string or full URL.', example: 'https://example.com/?utm_source=newsletter&utm_medium=email' };
    if (slug.includes('curl-converter-basic')) return { helper: 'Paste a curl command.', example: "curl -X POST https://example.com/api -H 'Content-Type: application/json'" };
    if (slug.includes('json-mock-generator')) return { helper: 'Use one field:type pair per line.', example: 'id:number\nname:string\nactive:boolean' };
    if (slug.includes('color-picker') || slug.includes('hex-to-rgb-704')) return { helper: 'Paste a HEX color.', example: '#3B82F6' };
    if (slug.includes('rgb-to-hex-705')) return { helper: 'Paste RGB values.', example: '59, 130, 246' };
    if (slug.includes('hsl-to-rgb')) return { helper: 'Paste HSL values.', example: '217, 91, 60' };
    if (slug.includes('rgb-to-hsl')) return { helper: 'Paste RGB values.', example: '59, 130, 246' };
    if (slug.includes('cmyk-converter')) return { helper: 'Paste CMYK percentages.', example: '76, 47, 0, 4' };
    if (slug.includes('cron-expression-generator')) return { helper: 'Use key:value pairs for minute, hour, day, month, weekday.', example: 'minute: 0\nhour: 9\nweekday: 1-5' };
    return { helper: 'Paste relevant input and run the tool.', example: '' };
}

function buildOutput(slug: string, url: string, raw: string) {
    const data = parseKeyValueInput(raw);
    const lines = raw.split('\n').map((line) => line.trim()).filter(Boolean);

    if (slug.includes('meta-tag-generator')) {
        const title = data.title || 'Example Page';
        const description = data.description || 'Example description.';
        const keywords = data.keywords || 'example, seo';
        return [`<title>${title}</title>`, `<meta name="description" content="${description}">`, `<meta name="keywords" content="${keywords}">`].join('\n');
    }
    if (slug.includes('open-graph-generator')) return [`<meta property="og:title" content="${data.title || 'Example Page'}">`, `<meta property="og:description" content="${data.description || 'Example description.'}">`, `<meta property="og:url" content="${data.url || url}">`, `<meta property="og:type" content="${data.type || 'website'}">`].join('\n');
    if (slug.includes('twitter-card-generator')) return [`<meta name="twitter:card" content="${data.card || 'summary_large_image'}">`, `<meta name="twitter:title" content="${data.title || 'Example Page'}">`, `<meta name="twitter:description" content="${data.description || 'Example description.'}">`].join('\n');
    if (slug.includes('schema-markup-generator-json-ld')) return JSON.stringify({ '@context': 'https://schema.org', '@type': data.type || 'WebPage', name: data.title || 'Example Page', description: data.description || 'Example description.', url: data.url || url }, null, 2);
    if (slug.includes('canonical-tag-generator')) return `<link rel="canonical" href="${data.url || url}">`;
    if (slug.includes('hreflang-tag-generator')) return (lines.length ? lines : ['en:https://example.com', 'fr:https://example.com/fr']).map((line) => {
        const [lang, href] = line.split(':');
        return `<link rel="alternate" hreflang="${lang}" href="${href}">`;
    }).join('\n');
    if (slug.includes('robots-meta-tag-generator')) return `<meta name="robots" content="${data.robots || 'index,follow,max-snippet:-1,max-image-preview:large'}">`;
    if (slug.includes('robots-txt-generator')) return ['User-agent: *', ...(lines.length ? lines : ['/admin', '/private']).map((path) => `Disallow: ${path}`), `Sitemap: ${url.replace(/\/$/, '')}/sitemap.xml`].join('\n');
    if (slug.includes('sitemap-generator')) return ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">', ...(lines.length ? lines : [url]).map((entry) => `  <url><loc>${entry}</loc></url>`), '</urlset>'].join('\n');
    if (slug.includes('title-tag-analyzer')) {
        const text = raw.trim() || 'Example title';
        return `Length: ${text.length} characters\nRecommendation: ${text.length >= 30 && text.length <= 60 ? 'Good' : 'Adjust toward 30-60 characters'}\nPreview: ${text}`;
    }
    if (slug.includes('meta-description-analyzer')) {
        const text = raw.trim() || 'Example meta description';
        return `Length: ${text.length} characters\nRecommendation: ${text.length >= 120 && text.length <= 160 ? 'Good' : 'Adjust toward 120-160 characters'}\nPreview: ${text}`;
    }
    if (slug.includes('heading-structure-checker')) {
        const doc = new DOMParser().parseFromString(raw, 'text/html');
        const headings = Array.from(doc.querySelectorAll('h1,h2,h3,h4,h5,h6')).map((heading) => `${heading.tagName}: ${heading.textContent?.trim() || ''}`);
        return headings.length ? headings.join('\n') : 'No headings found.';
    }
    if (slug.includes('noindex-checker-basic')) return /<meta[^>]+name=["']robots["'][^>]+content=["'][^"']*noindex/i.test(raw) ? 'Noindex directive detected.' : 'No noindex directive detected.';
    if (slug.includes('markdown-link-checker')) {
        const matches = [...raw.matchAll(/\[([^\]]+)\]\(([^)]+)\)/g)];
        return matches.length ? matches.map((match, index) => `Link ${index + 1}: "${match[1]}" -> ${match[2]}`).join('\n') : 'No markdown links detected.';
    }
    if (slug.includes('utm-builder') || slug.includes('utm-campaign-link-generator')) {
        const base = data.url || url;
        const params = new URLSearchParams({ utm_source: data.source || 'newsletter', utm_medium: data.medium || 'email', utm_campaign: data.campaign || slugify(data.title || 'spring-launch') });
        if (data.term) params.set('utm_term', data.term);
        if (data.content) params.set('utm_content', data.content);
        return `${base}${base.includes('?') ? '&' : '?'}${params.toString()}`;
    }
    if (slug.includes('url-parser')) {
        const parsed = new URL(raw.trim() || url);
        return [`Protocol: ${parsed.protocol}`, `Host: ${parsed.host}`, `Pathname: ${parsed.pathname}`, `Query: ${parsed.search || '(none)'}`, `Hash: ${parsed.hash || '(none)'}`].join('\n');
    }
    if (slug.includes('query-string-parser')) {
        const query = raw.includes('?') ? raw.split('?')[1] : raw;
        return JSON.stringify(Object.fromEntries(new URLSearchParams(query).entries()), null, 2);
    }
    if (slug.includes('curl-converter-basic')) {
        const methodMatch = raw.match(/-X\s+([A-Z]+)/i);
        const urlMatch = raw.match(/https?:\/\/[^\s'"]+/i);
        const headerMatches = [...raw.matchAll(/-H\s+['"]([^'"]+)['"]/g)].map((match) => match[1]);
        return [`fetch('${urlMatch?.[0] || url}', {`, `  method: '${methodMatch?.[1] || 'GET'}',`, '  headers: {', ...headerMatches.map((header) => {
            const [key, value] = header.split(':');
            return `    '${key.trim()}': '${(value || '').trim()}',`;
        }), '  }', '});'].join('\n');
    }
    if (slug.includes('cidr-calculator')) {
        const [ip, prefix] = (raw.trim() || '192.168.1.10/24').split('/');
        return `CIDR input: ${ip}/${prefix}\nUse the subnet calculator tool for full host-range breakdowns.`;
    }
    if (slug.includes('json-mock-generator')) {
        const payload = (lines.length ? lines : ['id:number', 'name:string', 'active:boolean']).reduce<Record<string, unknown>>((acc, line, index) => {
            const [key, type] = line.split(':');
            if (type === 'number') acc[key] = index + 1;
            else if (type === 'boolean') acc[key] = true;
            else acc[key] = `${key}-value`;
            return acc;
        }, {});
        return JSON.stringify(payload, null, 2);
    }
    if (slug.includes('color-picker') || slug.includes('hex-to-rgb-704')) {
        const { r, g, b } = hexToRgb(raw.trim() || '#3B82F6');
        return `rgb(${r}, ${g}, ${b})`;
    }
    if (slug.includes('rgb-to-hex-705')) {
        const [r, g, b] = (raw.match(/\d+/g) || ['59', '130', '246']).slice(0, 3).map(Number);
        return rgbToHex(r, g, b);
    }
    if (slug.includes('hsl-to-rgb')) {
        const [h, sValue, lValue] = (raw.match(/\d+/g) || ['217', '91', '60']).slice(0, 3).map(Number);
        const { r, g, b } = hslToRgb(h, sValue, lValue);
        return `rgb(${r}, ${g}, ${b})`;
    }
    if (slug.includes('rgb-to-hsl')) {
        const [r, g, b] = (raw.match(/\d+/g) || ['59', '130', '246']).slice(0, 3).map(Number);
        const { h, s, l } = rgbToHsl(r, g, b);
        return `hsl(${h}, ${s}%, ${l}%)`;
    }
    if (slug.includes('cmyk-converter')) {
        const [c, m, y, k] = (raw.match(/\d+/g) || ['76', '47', '0', '4']).slice(0, 4).map((value) => Number(value) / 100);
        const r = Math.round(255 * (1 - c) * (1 - k));
        const g = Math.round(255 * (1 - m) * (1 - k));
        const b = Math.round(255 * (1 - y) * (1 - k));
        return `RGB: rgb(${r}, ${g}, ${b})\nHEX: ${rgbToHex(r, g, b)}`;
    }
    if (slug.includes('gradient-generator-709')) return `background: linear-gradient(135deg, ${data.from || '#1D4ED8'}, ${data.to || '#F97316'});`;
    if (slug.includes('border-radius-generator')) return `border-radius: ${lines[0] || '12px 24px 12px 24px'};`;
    if (slug.includes('flexbox-generator')) return ['display: flex;', `justify-content: ${data.justify || 'space-between'};`, `align-items: ${data.align || 'center'};`, `gap: ${data.gap || '1rem'};`].join('\n');
    if (slug.includes('grid-generator')) return ['display: grid;', `grid-template-columns: repeat(${data.columns || '3'}, minmax(0, 1fr));`, `gap: ${data.gap || '1rem'};`].join('\n');
    if (slug.includes('tailwind-class-converter-basic')) return [raw.includes('display: flex') ? 'flex' : '', raw.includes('justify-content: center') ? 'justify-center' : '', raw.includes('align-items: center') ? 'items-center' : '', raw.includes('border-radius') ? 'rounded-lg' : ''].filter(Boolean).join(' ') || 'No mapped utility classes found.';
    if (slug.includes('svg-path-editor-basic')) return `<svg viewBox="0 0 100 100" fill="none" stroke="currentColor"><path d="${raw.trim() || 'M10 10 L90 90'}" /></svg>`;
    if (slug.includes('cron-expression-generator')) return `${data.minute || '0'} ${data.hour || '9'} ${data.day || '*'} ${data.month || '*'} ${data.weekday || '1-5'}`;
    if (slug.includes('cron-expression-translator')) {
        const [minute = '*', hour = '*', day = '*', month = '*', weekday = '*'] = (raw.trim() || '* * * * *').split(/\s+/);
        return `Runs at minute ${minute}, hour ${hour}, day-of-month ${day}, month ${month}, day-of-week ${weekday}.`;
    }
    if (slug.includes('nano-id-generator')) return Array.from({ length: 21 }, () => '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz'[Math.floor(Math.random() * 62)]).join('');
    if (slug.includes('slug-generator-dev')) return slugify(raw || data.title || 'example slug');
    if (slug.includes('favicon-generator-dev')) return 'Use the image favicon tool for actual icon export. This developer helper does not fake binary favicon generation.';
    if (slug.includes('accessibility-checklist-generator')) return ['Add one <h1> per page.', 'Ensure every informative image has alt text.', 'Keep color contrast at WCAG AA or better.', 'Provide visible keyboard focus states.', 'Label form inputs and error states clearly.'].join('\n');
    if (slug.includes('csp-builder-basic')) return ["default-src 'self';", "img-src 'self' data: https:;", "script-src 'self';", "style-src 'self' 'unsafe-inline';"].join('\n');
    if (slug.includes('email-header-analyzer-basic')) return `From: ${raw.match(/^from:\s*(.+)$/im)?.[1] || '(missing)'}\nSubject: ${raw.match(/^subject:\s*(.+)$/im)?.[1] || '(missing)'}\nReceived-SPF: ${raw.match(/^received-spf:\s*(.+)$/im)?.[1] || '(missing)'}`;
    if (slug.includes('dmarc-record-checker-basic')) return /^v=DMARC1;/i.test(raw.trim()) ? 'Valid-looking DMARC record format' : 'DMARC record should start with v=DMARC1;';
    if (slug.includes('spf-record-checker-basic')) return /^v=spf1\s+/i.test(raw.trim()) ? 'Valid-looking SPF record format' : 'SPF record should start with v=spf1';
    if (slug.includes('dkim-record-checker-basic')) return /v=DKIM1/i.test(raw) ? 'Valid-looking DKIM record format' : 'DKIM record should include v=DKIM1';
    if (slug.includes('social-media-caption-generator-basic') || slug.includes('youtube-title-generator') || slug.includes('pinterest-description-generator') || slug.includes('tiktok-bio-generator') || slug.includes('instagram-bio-generator') || slug.includes('linkedin-headline-generator') || slug.includes('reddit-title-generator') || slug.includes('facebook-ad-copy-generator-basic')) {
        const topic = raw.trim() || 'your product';
        return `Hook for ${topic}\n\nWhy it matters: explain the main benefit.\nProof: give one concrete detail.\nCTA: tell the reader what to do next.`;
    }
    if (slug.includes('youtube-tag-generator')) {
        const topic = raw.trim() || 'example topic';
        return [topic, `${topic} tutorial`, `${topic} tips`, `${topic} guide`, `${topic} for beginners`].join(', ');
    }
    if (slug.includes('twitter-character-counter')) return `Characters: ${raw.length}\nRemaining: ${280 - raw.length}`;
    if (slug.includes('website-carbon-calculator-basic') || slug.includes('http-status-checker') || slug.includes('whois-lookup-basic') || slug.includes('port-checker-basic') || slug.includes('traceroute-tool-basic') || slug.includes('webhook-tester-basic') || slug.includes('redirect-checker') || slug.includes('broken-link-checker-basic') || slug.includes('backlink-checker-basic') || slug.includes('domain-authority-checker-basic') || slug.includes('ssl-checker-basic') || slug.includes('http-https-redirect-tool')) return unsupportedNetworkTool(slug);
    return `No browser-only implementation is available for ${slug}.`;
}

export default function SharedSEOEngine({ tool }: Props) {
    const slug = tool?.slug || 'meta-tag-generator';
    const [url, setUrl] = useState('https://example.com');
    const [input, setInput] = useState('');
    const [output, setOutput] = useState('');
    const preset = useMemo(() => getToolPreset(slug), [slug]);

    const isMarkupOutput = useMemo(() => slug.includes('generator') || slug.includes('tag') || slug.includes('schema') || slug.includes('markup') || slug.includes('svg-path'), [slug]);

    return (
        <div className={s.wrapper}>
            <div className={s.panel} style={{ padding: '1rem 1.25rem' }}>
                <strong style={{ display: 'block', marginBottom: '0.35rem' }}>Tool guidance</strong>
                <span style={{ color: 'var(--text-muted)', lineHeight: 1.6 }}>{preset.helper}</span>
                {preset.example && <pre style={{ margin: '0.85rem 0 0', padding: '0.85rem 1rem', borderRadius: '12px', background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', whiteSpace: 'pre-wrap', fontSize: '0.92rem' }}>{preset.example}</pre>}
            </div>

            <div className={`${s.grid} ${s.gridSplit}`}>
                <div className={s.panel}>
                    <div className={s.panelHeader}>
                        <h3 className={s.panelTitle}>Input</h3>
                    </div>
                    <div className={s.textContainer} style={{ padding: '1rem', gap: '1rem' }}>
                        <input
                            type="text"
                            value={url}
                            onChange={(event) => setUrl(event.target.value)}
                            placeholder="Base URL"
                            style={{ width: '100%', padding: '0.75rem', background: 'var(--bg-secondary)', color: 'inherit', border: '1px solid var(--border-color)', borderRadius: '8px' }}
                        />
                        <textarea
                            className={s.textarea}
                            value={input}
                            onChange={(event) => setInput(event.target.value)}
                            placeholder={preset.example || 'Paste text, HTML, config lines, or generation parameters here...'}
                            style={{ minHeight: '260px' }}
                        />
                        <button className={s.generateBtn} onClick={() => setOutput(buildOutput(slug, url, input))}>
                            Run Tool
                        </button>
                    </div>
                </div>

                <div className={s.panel}>
                    <div className={s.panelHeader}>
                        <h3 className={s.panelTitle}>Output</h3>
                        <button onClick={() => output && navigator.clipboard.writeText(output)} className={s.iconBtn} title="Copy Output" aria-label="Copy output">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                            </svg>
                        </button>
                    </div>
                    <div className={s.textContainer}>
                        <textarea className={`${s.textarea} ${s.readonly}`} value={output} readOnly />
                    </div>
                    {isMarkupOutput && output && (
                        <div className={s.panel} style={{ padding: '1rem', background: 'var(--bg-secondary)', border: '1px solid var(--border-color)' }}>
                            <strong style={{ display: 'block', marginBottom: '0.5rem' }}>Preview note</strong>
                            <span style={{ color: 'var(--text-muted)', lineHeight: 1.6 }}>
                                This output is intended for copy-paste into markup, stylesheets, or config files. Review the generated code before publishing.
                            </span>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
