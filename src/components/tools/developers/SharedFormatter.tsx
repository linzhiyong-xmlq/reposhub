'use client';

import React, { useMemo, useState } from 'react';
import { Tool } from '../../../lib/tools';
import s from './DevTools.module.css';

interface Props {
    tool?: Tool;
}

function slugHas(slug: string, ...needles: string[]) {
    return needles.some((needle) => slug.includes(needle));
}

function parseCsv(input: string) {
    return input
        .split(/\r?\n/)
        .map((line) => line.split(',').map((cell) => cell.trim().replace(/^"|"$/g, '')))
        .filter((row) => row.some(Boolean));
}

function jsonToXml(value: unknown, nodeName = 'item'): string {
    if (Array.isArray(value)) return value.map((item) => `<${nodeName}>${jsonToXml(item, nodeName)}</${nodeName}>`).join('');
    if (value && typeof value === 'object') {
        return Object.entries(value as Record<string, unknown>)
            .map(([key, nested]) => `<${key}>${jsonToXml(nested, key)}</${key}>`)
            .join('');
    }
    return String(value ?? '');
}

function xmlToJson(input: string) {
    const doc = new DOMParser().parseFromString(input, 'application/xml');
    if (doc.querySelector('parsererror')) throw new Error('Invalid XML');
    const walk = (node: Element): unknown => {
        const children = Array.from(node.children);
        if (!children.length) return node.textContent?.trim() || '';
        return children.reduce<Record<string, unknown>>((acc, child) => {
            const value = walk(child);
            if (acc[child.tagName]) {
                const existing = acc[child.tagName];
                acc[child.tagName] = Array.isArray(existing) ? [...existing, value] : [existing, value];
            } else {
                acc[child.tagName] = value;
            }
            return acc;
        }, {});
    };
    return JSON.stringify({ [doc.documentElement.tagName]: walk(doc.documentElement) }, null, 2);
}

function jsonToCsv(input: string) {
    const parsed = JSON.parse(input);
    const rows = Array.isArray(parsed) ? parsed : [parsed];
    if (!rows.length) return '';
    const headers = Array.from(new Set(rows.flatMap((row) => Object.keys(row))));
    return [headers.join(','), ...rows.map((row) => headers.map((header) => JSON.stringify(row[header] ?? '')).join(','))].join('\n');
}

function csvToJson(input: string) {
    const rows = parseCsv(input);
    if (rows.length < 2) return '[]';
    const [headers, ...body] = rows;
    return JSON.stringify(body.map((row) => headers.reduce<Record<string, string>>((acc, header, index) => {
        acc[header] = row[index] || '';
        return acc;
    }, {})), null, 2);
}

function yamlToJson(input: string) {
    const result = input
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean)
        .reduce<Record<string, string | string[]>>((acc, line) => {
            if (line.startsWith('- ')) {
                const bucket = acc.items;
                acc.items = Array.isArray(bucket) ? [...bucket, line.slice(2).trim()] : [line.slice(2).trim()];
                return acc;
            }
            const [key, ...rest] = line.split(':');
            acc[key.trim()] = rest.join(':').trim();
            return acc;
        }, {});
    return JSON.stringify(result, null, 2);
}

function jsonToYaml(input: string) {
    const parsed = JSON.parse(input);
    const walk = (value: unknown, depth = 0): string[] => {
        const indent = '  '.repeat(depth);
        if (Array.isArray(value)) {
            return value.flatMap((item) => typeof item === 'object' && item !== null ? [`${indent}-`, ...walk(item, depth + 1)] : [`${indent}- ${String(item)}`]);
        }
        if (value && typeof value === 'object') {
            return Object.entries(value as Record<string, unknown>).flatMap(([key, nested]) =>
                typeof nested === 'object' && nested !== null ? [`${indent}${key}:`, ...walk(nested, depth + 1)] : [`${indent}${key}: ${String(nested)}`],
            );
        }
        return [`${indent}${String(value ?? '')}`];
    };
    return walk(parsed).join('\n');
}

function formatCss(input: string, minify: boolean) {
    if (minify) return input.replace(/\s+/g, ' ').replace(/\s*([{}:;,])\s*/g, '$1').trim();
    return input.replace(/\s+/g, ' ').replace(/\s*{\s*/g, ' {\n  ').replace(/;\s*/g, ';\n  ').replace(/\s*}\s*/g, '\n}\n\n').trim();
}

function formatSql(input: string, minify: boolean) {
    const compact = input.replace(/\s+/g, ' ').trim();
    if (minify) return compact;
    return compact.replace(/\b(SELECT|FROM|WHERE|GROUP BY|ORDER BY|HAVING|LIMIT|INSERT INTO|VALUES|UPDATE|SET|DELETE|INNER JOIN|LEFT JOIN|RIGHT JOIN|AND|OR)\b/gi, '\n$1');
}

function formatHtmlLike(input: string, minify: boolean) {
    if (minify) return input.replace(/>\s+</g, '><').replace(/\s{2,}/g, ' ').trim();
    let indent = 0;
    return input.replace(/>\s+</g, '>\n<').split('\n').map((line) => line.trim()).filter(Boolean).map((line) => {
        if (/^<\//.test(line)) indent = Math.max(0, indent - 1);
        const formatted = `${'  '.repeat(indent)}${line}`;
        if (/^<[^/!][^>]*[^/]>$/.test(line)) indent += 1;
        return formatted;
    }).join('\n');
}

function formatJs(input: string, minify: boolean) {
    if (minify) return input.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '').replace(/\s+/g, ' ').replace(/\s*([{}();,:=+*/<>-])\s*/g, '$1').trim();
    return input.replace(/;\s*/g, ';\n').replace(/{\s*/g, '{\n').replace(/}\s*/g, '}\n').trim();
}

function formatBySlug(slug: string, input: string) {
    const isMinifier = slugHas(slug, 'minifier', 'minify');
    if (slug.includes('json-to-xml')) return `<root>${jsonToXml(JSON.parse(input), 'item')}</root>`;
    if (slug.includes('xml-to-json')) return xmlToJson(input);
    if (slug.includes('json-to-csv')) return jsonToCsv(input);
    if (slug.includes('csv-to-json')) return csvToJson(input);
    if (slug.includes('json-to-yaml')) return jsonToYaml(input);
    if (slug.includes('yaml-to-json')) return yamlToJson(input);

    if (slug.includes('json')) return JSON.stringify(JSON.parse(input), null, isMinifier ? 0 : 2);
    if (slug.includes('css')) return formatCss(input, isMinifier);
    if (slug.includes('sql')) return formatSql(input, isMinifier);
    if (slugHas(slug, 'html', 'xml')) return formatHtmlLike(input, isMinifier);
    if (slugHas(slug, 'javascript', 'js')) return formatJs(input, isMinifier);
    if (slug.includes('yaml')) return input.split(/\r?\n/).map((line) => line.trimEnd()).filter((line) => line.trim()).join('\n');
    if (slug.includes('csv')) return parseCsv(input).map((row) => row.join(',')).join('\n');

    throw new Error('This formatter is not configured yet.');
}

export default function SharedFormatter({ tool }: Props) {
    const slug = tool?.slug || 'json-formatter';
    const [input, setInput] = useState('');
    const [output, setOutput] = useState('');
    const [error, setError] = useState<string | null>(null);

    const languageLabel = useMemo(() => {
        if (slug.includes('json')) return 'JSON';
        if (slug.includes('sql')) return 'SQL';
        if (slug.includes('css')) return 'CSS';
        if (slug.includes('html')) return 'HTML';
        if (slug.includes('xml')) return 'XML';
        if (slug.includes('yaml')) return 'YAML';
        if (slug.includes('csv')) return 'CSV';
        if (slugHas(slug, 'javascript', 'js')) return 'JavaScript';
        return 'Code';
    }, [slug]);

    const handleFormat = () => {
        setError(null);
        if (!input.trim()) {
            setOutput('');
            return;
        }
        try {
            setOutput(formatBySlug(slug, input));
        } catch (e) {
            setError((e as Error).message || 'Syntax error');
            setOutput('');
        }
    };

    return (
        <div className={s.wrapper}>
            <div className={`${s.grid} ${s.gridSplit}`}>
                <div className={s.panel}>
                    <div className={s.panelHeader}>
                        <h3 className={s.panelTitle}>Input ({languageLabel})</h3>
                        <button onClick={() => setInput('')} className={s.iconBtn} title="Clear Input" aria-label="Clear all text">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <polyline points="3 6 5 6 21 6"></polyline>
                                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                                <line x1="10" y1="11" x2="10" y2="17"></line>
                                <line x1="14" y1="11" x2="14" y2="17"></line>
                            </svg>
                        </button>
                    </div>
                    <div className={s.textContainer}>
                        <textarea className={s.textarea} value={input} onChange={(event) => setInput(event.target.value)} placeholder="Paste your source text here..." spellCheck={false} />
                    </div>
                </div>

                <div className={s.panel}>
                    <div className={s.panelHeader}>
                        <h3 className={s.panelTitle}>Output</h3>
                        <button onClick={() => output && navigator.clipboard.writeText(output)} className={s.iconBtn} title="Copy Output" aria-label="Copy result to clipboard" disabled={!output && !error}>
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                            </svg>
                        </button>
                    </div>

                    {error ? (
                        <div className={s.textContainer} style={{ borderColor: '#ef4444' }}>
                            <div style={{ padding: '1.25rem', color: '#ef4444' }}>
                                <strong>Unable to process input</strong>
                                <div style={{ marginTop: '0.5rem' }}>{error}</div>
                            </div>
                        </div>
                    ) : (
                        <div className={s.textContainer}>
                            <textarea className={`${s.textarea} ${s.readonly}`} value={output} readOnly placeholder="Formatted output will appear here..." spellCheck={false} />
                        </div>
                    )}

                    <button className={s.generateBtn} onClick={handleFormat}>
                        {slugHas(slug, 'minifier', 'minify') ? 'Minify' : 'Format / Convert'}
                    </button>
                </div>
            </div>
        </div>
    );
}
