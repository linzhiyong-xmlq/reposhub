'use client';

import React, { useEffect, useMemo, useState } from 'react';
import CryptoJS from 'crypto-js';
import { Tool } from '../../../lib/tools';
import s from './DevTools.module.css';

interface Props {
    tool?: Tool;
}

function isValidIpv4(value: string) {
    return /^(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}$/.test(value);
}

function xmlLooksValid(value: string) {
    const parser = new DOMParser();
    const doc = parser.parseFromString(value, 'application/xml');
    return !doc.querySelector('parsererror');
}

function yamlLooksValid(value: string) {
    return value.split('\n').filter((line) => line.trim()).every((line) => /^(\s*[-\w"'][^:]*:\s*.*|\s*-\s+.+)$/.test(line));
}

function csvLooksValid(value: string) {
    const rows = value.trim().split('\n').map((line) => line.split(',').length);
    return rows.length > 0 && rows.every((count) => count === rows[0]);
}

function luhnCheck(value: string) {
    const digits = value.replace(/\D/g, '');
    let sum = 0;
    let shouldDouble = false;
    for (let i = digits.length - 1; i >= 0; i -= 1) {
        let digit = Number(digits[i]);
        if (shouldDouble) {
            digit *= 2;
            if (digit > 9) digit -= 9;
        }
        sum += digit;
        shouldDouble = !shouldDouble;
    }
    return digits.length >= 12 && sum % 10 === 0;
}

function parseRegexInput(value: string) {
    const [firstLine, ...rest] = value.split('\n');
    const parsed = firstLine.match(/^\/(.*)\/([gimsuy]*)$/);
    if (!parsed) throw new Error('Regex must be in /pattern/flags format on the first line.');
    return { regex: new RegExp(parsed[1], parsed[2] || ''), text: rest.join('\n') };
}

function cidrReport(value: string) {
    const [ip, prefixRaw] = value.trim().split('/');
    const prefix = Number(prefixRaw);
    if (!isValidIpv4(ip) || Number.isNaN(prefix) || prefix < 0 || prefix > 32) throw new Error('Expected IPv4 CIDR, e.g. 192.168.1.10/24');
    const parts = ip.split('.').map(Number);
    const ipNum = ((parts[0] << 24) >>> 0) + ((parts[1] << 16) >>> 0) + ((parts[2] << 8) >>> 0) + parts[3];
    const mask = prefix === 0 ? 0 : ((0xffffffff << (32 - prefix)) >>> 0);
    const network = ipNum & mask;
    const broadcast = network | (~mask >>> 0);
    const toIp = (num: number) => [(num >>> 24) & 255, (num >>> 16) & 255, (num >>> 8) & 255, num & 255].join('.');
    const hosts = prefix >= 31 ? 0 : 2 ** (32 - prefix) - 2;
    return [`Network: ${toIp(network)}/${prefix}`, `Broadcast: ${toIp(broadcast)}`, `Subnet mask: ${toIp(mask >>> 0)}`, `Host range: ${hosts > 0 ? `${toIp(network + 1)} - ${toIp(broadcast - 1)}` : 'N/A'}`, `Usable hosts: ${hosts}`].join('\n');
}

function localIpLookup(value: string) {
    if (!isValidIpv4(value.trim())) throw new Error('Enter a valid IPv4 address.');
    const [a, b] = value.trim().split('.').map(Number);
    let category = 'Public IPv4 address';
    if (a === 10 || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168)) category = 'Private IPv4 address';
    if (a === 127) category = 'Loopback IPv4 address';
    if (a === 169 && b === 254) category = 'Link-local IPv4 address';
    return `${category}\nBrowser note: true geolocation or ASN lookup needs an external IP intelligence service.`;
}

function regexSuggestion(value: string) {
    const text = value.toLowerCase();
    if (text.includes('email')) return '/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/';
    if (text.includes('url')) return '/https?:\\/\\/[^\\s]+/g';
    if (text.includes('phone')) return '/\\+?[0-9()\\-\\s]{7,}/g';
    if (text.includes('hex')) return '/#(?:[0-9a-fA-F]{3}){1,2}\\b/g';
    return '/.*/';
}

function getPreset(slug: string) {
    if (slug.includes('regex-tester')) return { helper: 'Put /pattern/flags on line 1 and the source text below it.', example: '/error/gi\nFirst error\nSecond ERROR' };
    if (slug.includes('regex-replace')) return { helper: 'Line 1 = regex, line 2 = replacement, remaining lines = source.', example: '/cat/gi\ndog\ncat catalog Cat' };
    if (slug.includes('ip-subnet-calculator')) return { helper: 'Enter an IPv4 CIDR range.', example: '192.168.1.10/24' };
    if (slug.includes('ip-lookup')) return { helper: 'Enter an IPv4 address to classify it locally.', example: '192.168.1.10' };
    if (slug.includes('json-validator')) return { helper: 'Paste raw JSON.', example: '{\n  "name": "Example"\n}' };
    if (slug.includes('xml-validator')) return { helper: 'Paste raw XML.', example: '<root><item>Example</item></root>' };
    if (slug.includes('yaml-validator')) return { helper: 'Paste YAML-like content.', example: 'name: Example\nactive: true' };
    if (slug.includes('csv-validator')) return { helper: 'Paste CSV content.', example: 'name,email\nAda,ada@example.com' };
    if (slug.includes('dns-lookup')) return { helper: 'Enter a domain name. This tool validates syntax only in the browser.', example: 'example.com' };
    if (slug.includes('ping-tool')) return { helper: 'Enter a hostname or URL. This tool explains browser limitations.', example: 'https://example.com' };
    return { helper: 'Enter input for the selected tool.', example: '' };
}

function processValue(slug: string, value: string) {
    if (!value.trim() && !slug.includes('coin-flip')) return '';
    if (slug.includes('regex-tester')) {
        const { regex, text } = parseRegexInput(value);
        const matches = [...text.matchAll(new RegExp(regex.source, regex.flags.includes('g') ? regex.flags : `${regex.flags}g`))];
        return matches.length ? matches.map((match, index) => `Match ${index + 1}: ${match[0]}`).join('\n') : 'No matches found.';
    }
    if (slug.includes('regex-replace')) {
        const lines = value.split('\n');
        if (lines.length < 3) return 'Use /pattern/flags on line 1, replacement on line 2, and source text below.';
        const parsed = lines[0].match(/^\/(.*)\/([gimsuy]*)$/);
        if (!parsed) return 'Regex must be in /pattern/flags format on the first line.';
        return lines.slice(2).join('\n').replace(new RegExp(parsed[1], parsed[2] || ''), lines[1]);
    }
    if (slug.includes('regex-generator') || slug.includes('ai-regex-generator')) return regexSuggestion(value);
    if (slug.includes('regex-cheat-sheet')) return ['. matches any character', '\\d digit, \\w word, \\s whitespace', '^ start of string, $ end of string', '[abc] character class', '(...) capture group', '? optional, * zero or more, + one or more'].join('\n');
    if (slug.includes('ip-to-decimal')) {
        const parts = value.trim().split('.').map(Number);
        if (parts.length !== 4 || parts.some((part) => Number.isNaN(part))) throw new Error('Invalid IPv4 format');
        return String(((parts[0] << 24) >>> 0) + ((parts[1] << 16) >>> 0) + ((parts[2] << 8) >>> 0) + parts[3]);
    }
    if (slug.includes('decimal-to-ip')) {
        const num = Number(value.trim());
        if (!Number.isFinite(num)) throw new Error('Invalid integer');
        return [(num >>> 24) & 255, (num >>> 16) & 255, (num >>> 8) & 255, num & 255].join('.');
    }
    if (slug.includes('checksum')) return [`MD5: ${CryptoJS.MD5(value).toString()}`, `SHA1: ${CryptoJS.SHA1(value).toString()}`, `SHA256: ${CryptoJS.SHA256(value).toString()}`].join('\n');
    if (slug.includes('json-validator')) {
        JSON.parse(value);
        return 'Valid JSON';
    }
    if (slug.includes('xml-validator')) return xmlLooksValid(value) ? 'Valid XML' : 'Invalid XML';
    if (slug.includes('yaml-validator')) return yamlLooksValid(value) ? 'Likely valid YAML' : 'Invalid YAML structure';
    if (slug.includes('csv-validator')) return csvLooksValid(value) ? 'Consistent CSV column counts detected' : 'CSV rows have inconsistent column counts';
    if (slug.includes('email-validator')) return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()) ? 'Valid Email' : 'Invalid Email';
    if (slug.includes('phone-number-validator')) return /^\+?[0-9()\-.\s]{7,}$/.test(value.trim()) ? 'Likely valid phone number' : 'Invalid phone number';
    if (slug.includes('credit-card-validator')) return luhnCheck(value) ? 'Valid credit card number by Luhn check' : 'Invalid credit card number';
    if (slug.includes('iban-validator')) return /^[A-Z]{2}\d{2}[A-Z0-9]{10,30}$/i.test(value.replace(/\s+/g, '')) ? 'Likely valid IBAN format' : 'Invalid IBAN format';
    if (slug.includes('vat-number-validator')) return /^[A-Z]{2}[A-Z0-9]{6,14}$/i.test(value.replace(/\s+/g, '')) ? 'Likely valid VAT number format' : 'Invalid VAT number format';
    if (slug.includes('us-zip-code-validator')) return /^\d{5}(-\d{4})?$/.test(value.trim()) ? 'Valid US ZIP code' : 'Invalid US ZIP code';
    if (slug.includes('ipv4-validator')) return isValidIpv4(value.trim()) ? 'Valid IPv4 Address' : 'Invalid IPv4 Address';
    if (slug.includes('ipv6-validator')) return /^[0-9a-f:]+$/i.test(value.trim()) && value.includes(':') ? 'Likely valid IPv6 Address' : 'Invalid IPv6 Address';
    if (slug.includes('mac-address-validator')) return /^([0-9a-f]{2}[:-]){5}[0-9a-f]{2}$/i.test(value.trim()) ? 'Valid MAC Address' : 'Invalid MAC Address';
    if (slug.includes('jwt-validator')) {
        const parts = value.trim().split('.');
        if (parts.length !== 3) return 'Invalid JWT structure';
        const decode = (part: string) => JSON.parse(atob(part.replace(/-/g, '+').replace(/_/g, '/')));
        return JSON.stringify({ header: decode(parts[0]), payload: decode(parts[1]) }, null, 2);
    }
    if (slug.includes('sql-validator')) return /\b(select|insert|update|delete|create|alter)\b/i.test(value) ? 'SQL syntax looks plausible' : 'No common SQL keywords detected';
    if (slug.includes('iso-8601-validator')) {
        const parsed = new Date(value.trim());
        return Number.isNaN(parsed.getTime()) ? 'Invalid ISO-8601 date/time' : `Valid ISO-8601 date/time\nUTC: ${parsed.toISOString()}`;
    }
    if (slug.includes('ip-lookup')) return localIpLookup(value);
    if (slug.includes('ip-subnet-calculator')) return cidrReport(value);
    if (slug.includes('dns-lookup')) return `Domain syntax: ${/^[a-z0-9.-]+\.[a-z]{2,}$/i.test(value.trim()) ? 'valid' : 'invalid'}\nBrowser note: true DNS resolution requires a server or DNS-over-HTTPS endpoint.`;
    if (slug.includes('ping-tool')) return 'ICMP ping is not available from the browser. Use an HTTP latency check on a server-backed endpoint for a real result.';
    if (slug.includes('sitemap-validator')) return !xmlLooksValid(value) ? 'Invalid sitemap XML' : value.includes('<urlset') ? 'Sitemap XML structure detected' : 'XML is valid, but <urlset> root was not found';
    if (slug.includes('hmac-generator')) {
        const [secret, ...rest] = value.split('\n');
        return CryptoJS.HmacSHA256(rest.join('\n') || secret, secret || 'secret').toString();
    }
    if (slug.includes('coin-flip')) return Math.random() > 0.5 ? 'Heads' : 'Tails';
    return `No reliable browser-only implementation is available for ${slug}.`;
}

export default function SharedNetworkEngine({ tool }: Props) {
    const slug = tool?.slug || 'ipv4-validator';
    const [input, setInput] = useState('');
    const [output, setOutput] = useState('');
    const preset = useMemo(() => getPreset(slug), [slug]);

    useEffect(() => {
        try {
            setOutput(processValue(slug, input));
        } catch (error) {
            setOutput(`Evaluation error: ${(error as Error).message}`);
        }
    }, [input, slug]);

    return (
        <div className={s.wrapper}>
            <div className={s.panel} style={{ padding: '1rem 1.25rem' }}>
                <strong style={{ display: 'block', marginBottom: '0.35rem' }}>Usage guidance</strong>
                <span style={{ color: 'var(--text-muted)', lineHeight: 1.6 }}>{preset.helper}</span>
                {preset.example && <pre style={{ margin: '0.85rem 0 0', padding: '0.85rem 1rem', borderRadius: '12px', background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', whiteSpace: 'pre-wrap', fontSize: '0.92rem' }}>{preset.example}</pre>}
            </div>

            <div className={`${s.grid} ${s.gridSplit}`}>
                <div className={s.panel}>
                    <div className={s.panelHeader}>
                        <h3 className={s.panelTitle}>Input</h3>
                    </div>
                    <div className={s.textContainer}>
                        <textarea className={s.textarea} placeholder={preset.example || 'Enter input for this tool...'} value={input} onChange={(event) => setInput(event.target.value)} autoFocus />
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
                </div>
            </div>
        </div>
    );
}
