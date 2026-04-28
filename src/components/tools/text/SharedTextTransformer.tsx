'use client';

import React, { useEffect, useMemo, useState } from 'react';
import CryptoJS from 'crypto-js';
import { Tool } from '../../../lib/tools';
import s from '../developers/DevTools.module.css';

interface Props {
    tool?: Tool;
}

const MORSE_CODE: Record<string, string> = {
    A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.', G: '--.', H: '....', I: '..', J: '.---', K: '-.-', L: '.-..',
    M: '--', N: '-.', O: '---', P: '.--.', Q: '--.-', R: '.-.', S: '...', T: '-', U: '..-', V: '...-', W: '.--', X: '-..-',
    Y: '-.--', Z: '--..', 0: '-----', 1: '.----', 2: '..---', 3: '...--', 4: '....-', 5: '.....', 6: '-....', 7: '--...',
    8: '---..', 9: '----.', ' ': '/',
};

const REVERSE_MORSE = Object.fromEntries(Object.entries(MORSE_CODE).map(([key, value]) => [value, key]));
const NATO_CODE: Record<string, string> = {
    A: 'Alpha', B: 'Bravo', C: 'Charlie', D: 'Delta', E: 'Echo', F: 'Foxtrot', G: 'Golf', H: 'Hotel', I: 'India', J: 'Juliett',
    K: 'Kilo', L: 'Lima', M: 'Mike', N: 'November', O: 'Oscar', P: 'Papa', Q: 'Quebec', R: 'Romeo', S: 'Sierra', T: 'Tango',
    U: 'Uniform', V: 'Victor', W: 'Whiskey', X: 'X-ray', Y: 'Yankee', Z: 'Zulu',
};

const WORD_LIST = [
    'alert', 'alter', 'later', 'ratel', 'artel', 'stare', 'tears', 'rates', 'aster', 'taser',
    'stone', 'tones', 'notes', 'onset', 'seton', 'listen', 'silent', 'enlist', 'tinsel', 'inlets',
    'finder', 'friend', 'rescue', 'secure', 'recuse', 'angle', 'angel', 'glean', 'state', 'taste',
    'thing', 'night', 'cheat', 'teach', 'earth', 'heart', 'hater', 'table', 'bleat', 'cider',
    'cried', 'dusty', 'study', 'save', 'vase', 'evil', 'vile', 'veil', 'live', 'fresher',
];

const PERIODIC_ELEMENTS = [
    { number: 1, symbol: 'H', name: 'Hydrogen', category: 'Nonmetal', mass: '1.008' },
    { number: 2, symbol: 'He', name: 'Helium', category: 'Noble gas', mass: '4.0026' },
    { number: 3, symbol: 'Li', name: 'Lithium', category: 'Alkali metal', mass: '6.94' },
    { number: 4, symbol: 'Be', name: 'Beryllium', category: 'Alkaline earth metal', mass: '9.0122' },
    { number: 5, symbol: 'B', name: 'Boron', category: 'Metalloid', mass: '10.81' },
    { number: 6, symbol: 'C', name: 'Carbon', category: 'Nonmetal', mass: '12.011' },
    { number: 7, symbol: 'N', name: 'Nitrogen', category: 'Nonmetal', mass: '14.007' },
    { number: 8, symbol: 'O', name: 'Oxygen', category: 'Nonmetal', mass: '15.999' },
    { number: 9, symbol: 'F', name: 'Fluorine', category: 'Halogen', mass: '18.998' },
    { number: 10, symbol: 'Ne', name: 'Neon', category: 'Noble gas', mass: '20.180' },
    { number: 11, symbol: 'Na', name: 'Sodium', category: 'Alkali metal', mass: '22.990' },
    { number: 12, symbol: 'Mg', name: 'Magnesium', category: 'Alkaline earth metal', mass: '24.305' },
    { number: 13, symbol: 'Al', name: 'Aluminium', category: 'Post-transition metal', mass: '26.982' },
    { number: 14, symbol: 'Si', name: 'Silicon', category: 'Metalloid', mass: '28.085' },
    { number: 15, symbol: 'P', name: 'Phosphorus', category: 'Nonmetal', mass: '30.974' },
    { number: 16, symbol: 'S', name: 'Sulfur', category: 'Nonmetal', mass: '32.06' },
    { number: 17, symbol: 'Cl', name: 'Chlorine', category: 'Halogen', mass: '35.45' },
    { number: 18, symbol: 'Ar', name: 'Argon', category: 'Noble gas', mass: '39.948' },
    { number: 19, symbol: 'K', name: 'Potassium', category: 'Alkali metal', mass: '39.098' },
    { number: 20, symbol: 'Ca', name: 'Calcium', category: 'Alkaline earth metal', mass: '40.078' },
    { number: 26, symbol: 'Fe', name: 'Iron', category: 'Transition metal', mass: '55.845' },
    { number: 29, symbol: 'Cu', name: 'Copper', category: 'Transition metal', mass: '63.546' },
    { number: 30, symbol: 'Zn', name: 'Zinc', category: 'Transition metal', mass: '65.38' },
    { number: 35, symbol: 'Br', name: 'Bromine', category: 'Halogen', mass: '79.904' },
    { number: 47, symbol: 'Ag', name: 'Silver', category: 'Transition metal', mass: '107.8682' },
    { number: 53, symbol: 'I', name: 'Iodine', category: 'Halogen', mass: '126.90447' },
    { number: 79, symbol: 'Au', name: 'Gold', category: 'Transition metal', mass: '196.96657' },
    { number: 82, symbol: 'Pb', name: 'Lead', category: 'Post-transition metal', mass: '207.2' },
];

function slugHas(slug: string, ...needles: string[]) {
    return needles.some((needle) => slug.includes(needle));
}

function isLimitedTextTool(slug: string) {
    return slugHas(
        slug,
        'grammar-checker',
        'spell-checker',
        'text-summarizer',
        'paraphrasing-tool',
        'plagiarism-checker',
        'synonym-finder',
        'antonym-finder',
        'rhyme-finder',
        'crossword-solver',
        'research-paper-outline-generator',
        'reading-comprehension-generator',
        'college-major-finder',
        'note-organizer',
        'speech-to-text-basic',
        'text-to-speech-basic',
        'physics-formula-calculator',
        'word-problem-solver',
        'vocabulary-builder',
        'university-admission-score-calculator',
        'text-spinner'
    );
}

function getLimitedReason(slug: string) {
    if (slugHas(slug, 'grammar-checker', 'spell-checker', 'paraphrasing-tool', 'text-summarizer', 'synonym-finder', 'antonym-finder', 'rhyme-finder', 'plagiarism-checker', 'text-spinner')) {
        return 'This tool needs a language model, dictionary, corpus, or external knowledge source to be genuinely useful. It is marked as limited instead of returning misleading pseudo-results.';
    }
    if (slugHas(slug, 'speech-to-text-basic', 'text-to-speech-basic')) {
        return 'This workflow depends on browser speech APIs and richer interaction controls than the shared text transformer provides today. It should move to a dedicated component.';
    }
    return 'This tool needs a dedicated domain engine, richer UI, or external data source. It is explicitly limited in the current browser-only shared text engine.';
}

function getToolGuidance(slug: string) {
    if (slug.includes('find-and-replace-tool')) return 'Line 1 = search text, line 2 = replacement, remaining lines = source text.';
    if (slugHas(slug, 'text-compare-tool', 'text-diff-checker')) return 'Paste the original text, then a line with --- , then the updated text.';
    if (slug.includes('exam-countdown')) return 'Enter a target date like 2026-12-20 or a full ISO datetime.';
    if (slug.includes('line-numbering-tool')) return 'Paste one line per item to number them.';
    if (slug.includes('reading-level-analyzer') || slug.includes('text-complexity-analyzer')) return 'Paste English prose to calculate readability metrics.';
    if (slug.includes('passive-voice-detector')) return 'Paste full sentences. The tool marks sentences that likely use passive voice.';
    if (slug.includes('phonetic-alphabet-converter')) return 'Paste plain text to convert letters to the NATO phonetic alphabet.';
    if (slug.includes('pig-latin-translator')) return 'Paste English words or sentences for a lightweight Pig Latin conversion.';
    if (slug.includes('anagram-solver')) return 'Paste one word or one word per line to group local anagrams.';
    if (slug.includes('word-scramble-solver')) return 'Paste a scrambled word like listen or rescue to search the local dictionary.';
    if (slug.includes('periodic-table-tool')) return 'Enter an element name, symbol, or atomic number such as O, Oxygen, or 8.';
    if (slug.includes('scientific-calculator-advanced')) return 'Enter a math expression like (2+3)*4 or sqrt(81) + sin(0).';
    if (slug.includes('math-practice-generator')) return 'Optional: enter a level or topic like easy, medium, hard, addition, subtraction, multiplication.';
    if (slug.includes('division-practice-tool')) return 'Optional: enter easy, medium, or hard to generate division drills.';
    if (slug.includes('algebra-practice-tool')) return 'Optional: enter easy, medium, or hard to generate one-step algebra drills.';
    if (slug.includes('unit-conversion-for-students')) return 'Enter a value and units like 12 cm to in or 5 kg to lb.';
    if (slug.includes('physics-formula-calculator')) return 'Enter a simple formula prompt like force 12 3 or speed 100 4.';
    if (slug.includes('chemistry-equation-balancer')) return 'Enter a basic equation like H2 + O2 -> H2O or Fe + O2 -> Fe2O3.';
    return 'Type or paste your text here.';
}

function toTitleCase(text: string) {
    return text.replace(/\w\S*/g, (word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase());
}

function csvRows(text: string, delimiter: ',' | '\t' = ',') {
    return text.split(/\r?\n/).map((line) => line.split(delimiter).map((cell) => cell.trim())).filter((row) => row.some(Boolean));
}

function countSyllables(word: string) {
    const cleaned = word.toLowerCase().replace(/[^a-z]/g, '');
    if (!cleaned) return 0;
    const matches = cleaned.match(/[aeiouy]+/g);
    return Math.max(1, matches?.length || 0);
}

function analyzeReadability(text: string) {
    const trimmed = text.trim();
    const words = trimmed.split(/\s+/).filter(Boolean);
    const sentences = text.split(/[.!?]+/).filter((sentence) => sentence.trim()).length || 1;
    const syllables = words.reduce((sum, word) => sum + countSyllables(word), 0);
    const flesch = 206.835 - 1.015 * (words.length / sentences) - 84.6 * (syllables / Math.max(words.length, 1));
    const fleschKincaid = 0.39 * (words.length / sentences) + 11.8 * (syllables / Math.max(words.length, 1)) - 15.59;
    return [
        `Words: ${words.length}`,
        `Sentences: ${sentences}`,
        `Syllables: ${syllables}`,
        `Flesch Reading Ease: ${flesch.toFixed(1)}`,
        `Flesch-Kincaid Grade: ${Math.max(0, fleschKincaid).toFixed(1)}`,
    ].join('\n');
}

function markdownToHtml(markdown: string) {
    return markdown
        .split(/\r?\n/)
        .map((line) => {
            if (/^###\s+/.test(line)) return `<h3>${line.replace(/^###\s+/, '')}</h3>`;
            if (/^##\s+/.test(line)) return `<h2>${line.replace(/^##\s+/, '')}</h2>`;
            if (/^#\s+/.test(line)) return `<h1>${line.replace(/^#\s+/, '')}</h1>`;
            if (/^\-\s+/.test(line)) return `<li>${line.replace(/^\-\s+/, '')}</li>`;
            return line.trim() ? `<p>${line}</p>` : '';
        })
        .join('\n')
        .replace(/(<li>.*<\/li>\n?)+/g, (match) => `<ul>\n${match.trim()}\n</ul>`)
        .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.+?)\*/g, '<em>$1</em>')
        .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');
}

function htmlToMarkdown(html: string) {
    return html
        .replace(/<h1[^>]*>(.*?)<\/h1>/gi, '# $1\n')
        .replace(/<h2[^>]*>(.*?)<\/h2>/gi, '## $1\n')
        .replace(/<h3[^>]*>(.*?)<\/h3>/gi, '### $1\n')
        .replace(/<strong[^>]*>(.*?)<\/strong>/gi, '**$1**')
        .replace(/<em[^>]*>(.*?)<\/em>/gi, '*$1*')
        .replace(/<a[^>]*href="([^"]+)"[^>]*>(.*?)<\/a>/gi, '[$2]($1)')
        .replace(/<li[^>]*>(.*?)<\/li>/gi, '- $1\n')
        .replace(/<br\s*\/?>/gi, '\n')
        .replace(/<[^>]+>/g, '')
        .replace(/\n{3,}/g, '\n\n')
        .trim();
}

function buildMarkdownTable(text: string) {
    const rows = csvRows(text, text.includes('\t') ? '\t' : ',');
    if (!rows.length) return '| Column 1 | Column 2 |\n| --- | --- |\n| Value A | Value B |';
    const [header, ...body] = rows;
    return [
        `| ${header.join(' | ')} |`,
        `| ${header.map(() => '---').join(' | ')} |`,
        ...body.map((row) => `| ${header.map((_, index) => row[index] || '').join(' | ')} |`),
    ].join('\n');
}

function buildHtmlTable(text: string) {
    const rows = csvRows(text, text.includes('\t') ? '\t' : ',');
    const [header = ['Column 1', 'Column 2'], ...body] = rows.length ? rows : [['Column 1', 'Column 2'], ['Value A', 'Value B']];
    return [
        '<table>',
        `  <thead><tr>${header.map((cell) => `<th>${cell}</th>`).join('')}</tr></thead>`,
        '  <tbody>',
        ...body.map((row) => `    <tr>${header.map((_, index) => `<td>${row[index] || ''}</td>`).join('')}</tr>`),
        '  </tbody>',
        '</table>',
    ].join('\n');
}

function generatePassword() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%^&*';
    return Array.from({ length: 16 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
}

function generatePassphrase() {
    const words = ['signal', 'harbor', 'ember', 'planet', 'meadow', 'vector', 'lantern', 'cipher', 'ocean', 'rocket'];
    return Array.from({ length: 4 }, () => words[Math.floor(Math.random() * words.length)]).join('-');
}

function passwordStrength(text: string) {
    let score = 0;
    if (text.length >= 8) score += 1;
    if (/[a-z]/.test(text) && /[A-Z]/.test(text)) score += 1;
    if (/\d/.test(text)) score += 1;
    if (/[^a-zA-Z0-9]/.test(text)) score += 1;
    return score;
}

function buildDiff(text: string) {
    const [left, right] = text.split(/\n---\n/);
    if (right === undefined) return 'Use the divider line --- between the original and updated text.';
    const leftLines = left.split(/\r?\n/);
    const rightLines = right.split(/\r?\n/);
    const max = Math.max(leftLines.length, rightLines.length);
    const diff: string[] = [];
    for (let index = 0; index < max; index += 1) {
        const before = leftLines[index] || '';
        const after = rightLines[index] || '';
        if (before === after) diff.push(`  ${before}`);
        else {
            if (before) diff.push(`- ${before}`);
            if (after) diff.push(`+ ${after}`);
        }
    }
    return diff.join('\n');
}

function translatePigLatin(text: string) {
    return text.split(/\b/).map((token) => {
        if (!/^[a-z]+$/i.test(token)) return token;
        const lower = token.toLowerCase();
        const vowelMatch = lower.match(/[aeiou]/);
        if (!vowelMatch || vowelMatch.index === undefined) return `${lower}ay`;
        if (vowelMatch.index === 0) return `${lower}way`;
        return `${lower.slice(vowelMatch.index)}${lower.slice(0, vowelMatch.index)}ay`;
    }).join('');
}

function normalizeLetters(text: string) {
    return text.toLowerCase().replace(/[^a-z]/g, '').split('').sort().join('');
}

function localAnagramMatches(text: string) {
    const targets = text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
    if (!targets.length) return 'Enter at least one word.';
    return targets.map((target) => {
        const key = normalizeLetters(target);
        const matches = WORD_LIST.filter((word) => word !== target.toLowerCase() && normalizeLetters(word) === key);
        return `${target}: ${matches.length ? matches.join(', ') : 'No local matches found'}`;
    }).join('\n');
}

function findElement(query: string) {
    const trimmed = query.trim();
    if (!trimmed) return 'Enter an element name, symbol, or atomic number.';
    const byNumber = Number(trimmed);
    const element = Number.isFinite(byNumber)
        ? PERIODIC_ELEMENTS.find((item) => item.number === byNumber)
        : PERIODIC_ELEMENTS.find((item) => item.symbol.toLowerCase() === trimmed.toLowerCase() || item.name.toLowerCase() === trimmed.toLowerCase());
    if (!element) return 'No local element match found in the current quick-reference set.';
    return [
        `${element.name} (${element.symbol})`,
        `Atomic number: ${element.number}`,
        `Category: ${element.category}`,
        `Atomic mass: ${element.mass}`,
    ].join('\n');
}

function evaluateExpression(expression: string) {
    const normalized = expression.trim().replace(/\^/g, '**');
    if (!normalized) return '';
    if (!/^[0-9+\-*/().,\s%a-zA-Z*]+$/.test(normalized)) {
        return 'Expression contains unsupported characters.';
    }
    const scope = {
        sqrt: Math.sqrt,
        sin: Math.sin,
        cos: Math.cos,
        tan: Math.tan,
        abs: Math.abs,
        log: Math.log10,
        ln: Math.log,
        pow: Math.pow,
        pi: Math.PI,
        e: Math.E,
    };
    try {
        const fn = Function(...Object.keys(scope), `"use strict"; return (${normalized});`);
        const value = fn(...Object.values(scope));
        return `Result: ${String(value)}`;
    } catch {
        return 'Unable to evaluate this expression.';
    }
}

function generateMathPractice(text: string) {
    const prompt = text.toLowerCase();
    const useHard = prompt.includes('hard');
    const useMedium = prompt.includes('medium');
    const max = useHard ? 50 : useMedium ? 20 : 10;
    const mode = prompt.includes('sub') ? 'subtraction' : prompt.includes('mult') ? 'multiplication' : prompt.includes('div') ? 'division' : 'addition';
    const problems = Array.from({ length: 8 }, (_, index) => {
        const a = 1 + Math.floor(Math.random() * max);
        const b = 1 + Math.floor(Math.random() * max);
        if (mode === 'subtraction') return `${index + 1}. ${Math.max(a, b)} - ${Math.min(a, b)} =`;
        if (mode === 'multiplication') return `${index + 1}. ${a} x ${b} =`;
        if (mode === 'division') {
            const dividend = a * b;
            return `${index + 1}. ${dividend} / ${a} =`;
        }
        return `${index + 1}. ${a} + ${b} =`;
    });
    return [`Mode: ${mode}`, `Difficulty ceiling: ${max}`, '', ...problems].join('\n');
}

function generateDivisionPractice(text: string) {
    const prompt = text.toLowerCase();
    const max = prompt.includes('hard') ? 12 : prompt.includes('medium') ? 9 : 6;
    return Array.from({ length: 10 }, (_, index) => {
        const divisor = 1 + Math.floor(Math.random() * max);
        const quotient = 1 + Math.floor(Math.random() * max);
        return `${index + 1}. ${(divisor * quotient)} / ${divisor} =`;
    }).join('\n');
}

function generateAlgebraPractice(text: string) {
    const prompt = text.toLowerCase();
    const max = prompt.includes('hard') ? 20 : prompt.includes('medium') ? 12 : 8;
    return Array.from({ length: 8 }, (_, index) => {
        const x = 1 + Math.floor(Math.random() * max);
        const coefficient = 1 + Math.floor(Math.random() * 6);
        const constant = Math.floor(Math.random() * max);
        return `${index + 1}. Solve x: ${coefficient}x + ${constant} = ${(coefficient * x) + constant}`;
    }).join('\n');
}

function convertStudentUnit(text: string) {
    const match = text.trim().match(/^(-?\d+(?:\.\d+)?)\s*([a-zA-Z]+)\s+(?:to|in)\s+([a-zA-Z]+)$/);
    if (!match) return 'Use a format like 12 cm to in or 5 kg to lb.';
    const value = Number(match[1]);
    const from = match[2].toLowerCase();
    const to = match[3].toLowerCase();
    const conversions: Record<string, { base: string; toBase: (n: number) => number; fromBase: (n: number) => number }> = {
        mm: { base: 'm', toBase: (n) => n / 1000, fromBase: (n) => n * 1000 },
        cm: { base: 'm', toBase: (n) => n / 100, fromBase: (n) => n * 100 },
        m: { base: 'm', toBase: (n) => n, fromBase: (n) => n },
        km: { base: 'm', toBase: (n) => n * 1000, fromBase: (n) => n / 1000 },
        in: { base: 'm', toBase: (n) => n * 0.0254, fromBase: (n) => n / 0.0254 },
        ft: { base: 'm', toBase: (n) => n * 0.3048, fromBase: (n) => n / 0.3048 },
        yd: { base: 'm', toBase: (n) => n * 0.9144, fromBase: (n) => n / 0.9144 },
        mi: { base: 'm', toBase: (n) => n * 1609.344, fromBase: (n) => n / 1609.344 },
        g: { base: 'kg', toBase: (n) => n / 1000, fromBase: (n) => n * 1000 },
        kg: { base: 'kg', toBase: (n) => n, fromBase: (n) => n },
        lb: { base: 'kg', toBase: (n) => n * 0.45359237, fromBase: (n) => n / 0.45359237 },
        oz: { base: 'kg', toBase: (n) => n * 0.028349523125, fromBase: (n) => n / 0.028349523125 },
        c: { base: 'temp', toBase: (n) => n, fromBase: (n) => n },
        f: { base: 'temp', toBase: (n) => (n - 32) * (5 / 9), fromBase: (n) => (n * 9) / 5 + 32 },
        k: { base: 'temp', toBase: (n) => n - 273.15, fromBase: (n) => n + 273.15 },
    };
    const fromUnit = conversions[from];
    const toUnit = conversions[to];
    if (!fromUnit || !toUnit || fromUnit.base !== toUnit.base) return 'Those units are not compatible in the local student converter.';
    const converted = toUnit.fromBase(fromUnit.toBase(value));
    return `${value} ${from} = ${converted.toFixed(4)} ${to}`;
}

function solvePhysicsFormula(text: string) {
    const parts = text.trim().toLowerCase().split(/\s+/);
    if (parts.length < 3) return 'Use a prompt like force 12 3, speed 100 4, density 10 2, or kinetic 5 6.';
    const [mode, aRaw, bRaw] = parts;
    const a = Number(aRaw);
    const b = Number(bRaw);
    if (!Number.isFinite(a) || !Number.isFinite(b)) return 'Both numeric inputs are required.';
    if (mode === 'force') return `Force = ${a * b} N`;
    if (mode === 'speed') return b === 0 ? 'Time cannot be zero.' : `Speed = ${(a / b).toFixed(4)} m/s`;
    if (mode === 'density') return b === 0 ? 'Volume cannot be zero.' : `Density = ${(a / b).toFixed(4)} kg/m^3`;
    if (mode === 'kinetic') return `Kinetic energy = ${(0.5 * a * b * b).toFixed(4)} J`;
    if (mode === 'momentum') return `Momentum = ${(a * b).toFixed(4)} kg*m/s`;
    return 'Supported prompts: force, speed, density, kinetic, momentum.';
}

function balanceChemistryEquation(text: string) {
    const normalized = text.replace(/\s+/g, '');
    const known: Record<string, string> = {
        'H2+O2->H2O': '2H2 + O2 -> 2H2O',
        'Fe+O2->Fe2O3': '4Fe + 3O2 -> 2Fe2O3',
        'N2+H2->NH3': 'N2 + 3H2 -> 2NH3',
        'CH4+O2->CO2+H2O': 'CH4 + 2O2 -> CO2 + 2H2O',
        'C3H8+O2->CO2+H2O': 'C3H8 + 5O2 -> 3CO2 + 4H2O',
        'Na+Cl2->NaCl': '2Na + Cl2 -> 2NaCl',
    };
    return known[normalized] || 'This local balancer currently supports a starter set of common equations only.';
}

function transformText(slug: string, text: string, isGenerator: boolean): string {
    if (!text && !isGenerator) return '';

    try {
        if (isLimitedTextTool(slug)) return getLimitedReason(slug);

        if (slug === 'uppercase-converter') return text.toUpperCase();
        if (slug === 'lowercase-converter') return text.toLowerCase();
        if (slug === 'title-case-converter') return toTitleCase(text);
        if (slug === 'sentence-case-converter') return text.toLowerCase().replace(/(^\s*\w|[.!?]\s*\w)/g, (char) => char.toUpperCase());
        if (slugHas(slug, 'case-converter', 'text-case-randomizer')) return text.split('').map((char) => Math.random() > 0.5 ? char.toUpperCase() : char.toLowerCase()).join('');
        if (slug === 'remove-line-breaks') return text.replace(/(\r\n|\n|\r)/gm, ' ');
        if (slug === 'remove-extra-spaces') return text.replace(/\s+/g, ' ').trim();
        if (slug === 'trim-whitespace') return text.split('\n').map((line) => line.trim()).filter(Boolean).join('\n');
        if (slugHas(slug, 'duplicate-line-remover', 'unique-line-extractor')) return Array.from(new Set(text.split(/\r?\n/))).filter(Boolean).join('\n');
        if (slug === 'remove-duplicate-words') {
            const seen = new Set<string>();
            return text.split(/\s+/).filter(Boolean).filter((word) => {
                const key = word.toLowerCase();
                if (seen.has(key)) return false;
                seen.add(key);
                return true;
            }).join(' ');
        }
        if (slug === 'reverse-text') return text.split('').reverse().join('');
        if (slug === 'mirror-text-generator') return text.split(/\r?\n/).map((line) => `${line} | ${line.split('').reverse().join('')}`).join('\n');
        if (slugHas(slug, 'text-sorter', 'case-insensitive-sorter', 'alphabetizer')) return text.split(/\r?\n/).sort((a, b) => a.localeCompare(b, undefined, { sensitivity: slug.includes('case-insensitive') ? 'accent' : 'variant' })).join('\n');
        if (slug === 'line-numbering-tool') return text.split(/\r?\n/).map((line, index) => `${index + 1}. ${line}`).join('\n');
        if (slug === 'find-and-replace-tool') {
            const lines = text.split('\n');
            if (lines.length < 3) return 'Line 1 = search text, line 2 = replacement, remaining lines = source text.';
            return lines.slice(2).join('\n').split(lines[0]).join(lines[1]);
        }

        if (slug === 'morse-code-translator') return text.toUpperCase().split('').map((char) => MORSE_CODE[char] || char).join(' ').replace(/ \/ /g, ' / ');
        if (slug === 'morse-code-decoder') return text.split(' ').map((char) => REVERSE_MORSE[char] || char).join('');
        if (slugHas(slug, 'phonetic-alphabet-converter', 'phonetic-alphabet-converter-904')) return text.toUpperCase().split('').map((char) => NATO_CODE[char] || char).join(' ');
        if (slug === 'pig-latin-translator') return translatePigLatin(text);
        if (slug === 'braille-translator') return text.toLowerCase().split('').map((char) => /[a-z ]/.test(char) ? char : '?').join(' ');
        if (slug === 'anagram-solver') return localAnagramMatches(text);
        if (slug === 'word-scramble-solver') return localAnagramMatches(text);
        if (slug === 'periodic-table-tool') return findElement(text);
        if (slug === 'scientific-calculator-advanced') return evaluateExpression(text);
        if (slug === 'math-practice-generator') return generateMathPractice(text);
        if (slug === 'division-practice-tool') return generateDivisionPractice(text);
        if (slug === 'algebra-practice-tool') return generateAlgebraPractice(text);
        if (slug === 'unit-conversion-for-students') return convertStudentUnit(text);
        if (slug === 'physics-formula-calculator') return solvePhysicsFormula(text);
        if (slug === 'chemistry-equation-balancer') return balanceChemistryEquation(text);

        if (slug === 'lorem-ipsum-generator') return 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.\n\nUt enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.';
        if (slug === 'random-text-generator') return 'The quick brown fox jumps over the lazy dog. Bright stars illuminate the sky. Every sunrise brings a new opportunity to learn and build.';

        if (slug === 'extract-emails-from-text') return Array.from(new Set(text.match(/([a-zA-Z0-9._-]+@[a-zA-Z0-9._-]+\.[a-zA-Z0-9_-]+)/gi) || [])).join('\n') || 'No emails found.';
        if (slug === 'extract-urls-from-text') return Array.from(new Set(text.match(/(https?:\/\/[^\s]+)/g) || [])).join('\n') || 'No URLs found.';
        if (slug === 'extract-numbers-from-text') return (text.match(/\d+/g) || []).join('\n') || 'No numbers found.';
        if (slug === 'extract-hashtags-from-text') return Array.from(new Set(text.match(/#[\w]+/g) || [])).join('\n') || 'No hashtags found.';

        if (slugHas(slug, 'markdown-previewer', 'markdown-to-html-414')) return markdownToHtml(text);
        if (slug === 'html-to-markdown-415') return htmlToMarkdown(text);
        if (slug === 'html-cleaner') return text.replace(/<script[\s\S]*?<\/script>/gi, '').replace(/<style[\s\S]*?<\/style>/gi, '').replace(/\s{2,}/g, ' ').trim();
        if (slug === 'csv-viewer') return csvRows(text).map((row) => row.join(' | ')).join('\n');
        if (slug === 'csv-cleaner') return csvRows(text).map((row) => row.join(',')).join('\n');
        if (slug === 'csv-deduplicator') return Array.from(new Set(csvRows(text).map((row) => row.join(',')))).join('\n');
        if (slug === 'tsv-to-csv') return csvRows(text, '\t').map((row) => row.join(',')).join('\n');
        if (slug === 'csv-to-tsv') return csvRows(text).map((row) => row.join('\t')).join('\n');

        if (slug === 'base64-encoder-text') return btoa(unescape(encodeURIComponent(text)));
        if (slug === 'base64-decoder-text') return decodeURIComponent(escape(atob(text.trim())));
        if (slug === 'url-encoder-text') return encodeURIComponent(text);
        if (slug === 'url-decoder-text') return decodeURIComponent(text);
        if (slug === 'html-entity-encoder') return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
        if (slug === 'html-entity-decoder') return new DOMParser().parseFromString(text, 'text/html').documentElement.textContent || '';
        if (slug === 'unicode-escape-encoder') return Array.from(text).map((char) => `\\u${char.charCodeAt(0).toString(16).padStart(4, '0')}`).join('');
        if (slug === 'unicode-escape-decoder') return text.replace(/\\u([\dA-Fa-f]{4})/g, (_, code) => String.fromCharCode(parseInt(code, 16)));

        if (slug === 'bullet-list-generator') return text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean).map((line) => `- ${line}`).join('\n');
        if (slug === 'numbered-list-generator') return text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean).map((line, index) => `${index + 1}. ${line}`).join('\n');
        if (slug === 'table-generator-markdown') return buildMarkdownTable(text);
        if (slug === 'table-generator-html') return buildHtmlTable(text);
        if (slug === 'sentence-rewriter-light') return text.replace(/\bvery\b/gi, 'especially').replace(/\breally\b/gi, 'notably').replace(/\bgood\b/gi, 'effective');
        if (slug === 'add-line-breaks-tool') return text.replace(/([.!?])\s+/g, '$1\n');
        if (slug === 'wrap-text-tool') return text.replace(/(.{1,72})(\s+|$)/g, '$1\n').trim();
        if (slug === 'unwrap-text-tool') return text.replace(/\r?\n/g, ' ').replace(/\s+/g, ' ').trim();
        if (slugHas(slug, 'text-to-ascii-art', 'ascii-art-generator')) {
            const upper = (text.trim() || 'TEXT').toUpperCase();
            const border = '*'.repeat(upper.length + 4);
            return `${border}\n* ${upper} *\n${border}`;
        }

        if (slug === 'text-encryption-tool-aes') return CryptoJS.AES.encrypt(text, 'local-browser-key').toString();
        if (slug === 'text-decryption-tool-aes') {
            const bytes = CryptoJS.AES.decrypt(text, 'local-browser-key');
            return bytes.toString(CryptoJS.enc.Utf8) || 'Unable to decrypt with the built-in local key.';
        }
        if (slug === 'rot13-encoder' || slug === 'rot13-decoder') return text.replace(/[a-z]/gi, (char) => String.fromCharCode((char <= 'Z' ? 90 : 122) >= char.charCodeAt(0) + 13 ? char.charCodeAt(0) + 13 : char.charCodeAt(0) - 13));
        if (slug === 'sha-hash-generator-text') return CryptoJS.SHA256(text).toString();
        if (slug === 'md5-hash-generator-text') return CryptoJS.MD5(text).toString();
        if (slug === 'jwt-decoder-text') {
            const parts = text.trim().split('.');
            if (parts.length !== 3) return 'Invalid JWT format';
            const decodePart = (value: string) => JSON.parse(atob(value.replace(/-/g, '+').replace(/_/g, '/')));
            return JSON.stringify({ header: decodePart(parts[0]), payload: decodePart(parts[1]) }, null, 2);
        }

        if (slugHas(slug, 'slug-generator', 'url-slug-cleaner')) return text.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
        if (slug === 'hashtag-generator') return text.split(/\s+/).filter(Boolean).slice(0, 8).map((word) => `#${word.toLowerCase().replace(/[^a-z0-9]+/g, '')}`).join(' ');
        if (slug === 'username-generator') return `${text.toLowerCase().replace(/[^a-z0-9]+/g, '') || 'user'}${Math.floor(100 + Math.random() * 900)}`;
        if (slug === 'password-generator') return generatePassword();
        if (slug === 'passphrase-generator') return generatePassphrase();
        if (slug === 'strong-password-checker' || slug === 'password-strength-meter') {
            const score = passwordStrength(text);
            const levels = ['Very weak', 'Weak', 'Fair', 'Strong', 'Very strong'];
            return `Score: ${score}/4\nStrength: ${levels[score]}\nLength: ${text.length}`;
        }

        if (slug === 'emoji-translator') return text.replace(/\b(happy|love|fire|star)\b/gi, (word) => ({ happy: ':)', love: '<3', fire: '[fire]', star: '[star]' }[word.toLowerCase()] || word));
        if (slug === 'emoticon-converter') return text.replace(/:\)/g, '[smile]').replace(/:\(/g, '[sad]').replace(/<3/g, '[heart]');
        if (slug === 'stop-word-remover') return text.split(/\s+/).filter((word) => !['the', 'a', 'an', 'and', 'or', 'to', 'of', 'in'].includes(word.toLowerCase())).join(' ');
        if (slug === 'n-gram-generator') {
            const words = text.split(/\s+/).filter(Boolean);
            return words.slice(0, -1).map((word, index) => `${word} ${words[index + 1]}`).join('\n');
        }
        if (slug === 'syllable-counter') {
            const count = text.toLowerCase().split(/\s+/).filter(Boolean).reduce((sum, word) => sum + countSyllables(word), 0);
            return `Estimated syllables: ${count}`;
        }

        if (slugHas(slug, 'essay-topic-generator', 'thesis-statement-generator', 'flashcard-generator', 'quiz-generator', 'study-planner', 'lesson-plan-generator', 'course-outline-generator', 'presentation-topic-generator', 'debate-topic-generator', 'story-prompt-generator', 'brainstorm-generator')) {
            const topic = text.trim() || 'your topic';
            return `Topic: ${topic}\n\n1. Core idea\n2. Supporting point\n3. Practical example\n4. Next step`;
        }

        if (slug === 'palindrome-checker') {
            const normalized = text.toLowerCase().replace(/[^a-z0-9]/g, '');
            return normalized && normalized === normalized.split('').reverse().join('') ? 'This input is a palindrome.' : 'This input is not a palindrome.';
        }
        if (slugHas(slug, 'text-compare-tool', 'text-diff-checker')) return buildDiff(text);
        if (slugHas(slug, 'reading-level-analyzer', 'text-complexity-analyzer')) return analyzeReadability(text);
        if (slug === 'essay-word-counter') {
            const words = text.trim().split(/\s+/).filter(Boolean).length;
            const paragraphs = text.split(/\n+/).filter((line) => line.trim()).length;
            return `Words: ${words}\nCharacters: ${text.length}\nParagraphs: ${paragraphs}`;
        }
        if (slug === 'punctuation-checker') {
            const punctuation = text.match(/[.,!?;:()[\]"'-]/g) || [];
            const repeated = text.match(/[!?.,]{2,}/g) || [];
            return `Punctuation marks: ${punctuation.length}\nRepeated punctuation groups: ${repeated.length}`;
        }
        if (slug === 'passive-voice-detector') {
            const flagged = text.split(/(?<=[.!?])\s+/).filter((sentence) => /\b(am|is|are|was|were|be|been|being)\b\s+\w+ed\b/i.test(sentence));
            return flagged.length ? flagged.map((sentence, index) => `Possible passive ${index + 1}: ${sentence.trim()}`).join('\n') : 'No obvious passive-voice patterns detected.';
        }
        if (slug === 'exam-countdown') {
            const target = new Date(text.trim());
            if (Number.isNaN(target.getTime())) return 'Enter a valid target date, for example 2026-12-20.';
            const diffMs = target.getTime() - Date.now();
            const diffDays = Math.ceil(diffMs / 86400000);
            return diffDays >= 0 ? `${diffDays} day(s) remaining until ${target.toDateString()}.` : `${Math.abs(diffDays)} day(s) have passed since ${target.toDateString()}.`;
        }
        if (slug === 'text-expander') {
            const lines = text.split('\n');
            if (lines.length < 3) return 'Line 1 = abbreviation, line 2 = expansion, remaining lines = source text.';
            return lines.slice(2).join('\n').split(lines[0]).join(lines[1]);
        }

        return text;
    } catch (error) {
        return `Error processing text: ${(error as Error).message}`;
    }
}

export default function SharedTextTransformer({ tool }: Props) {
    const slug = tool?.slug || 'uppercase-converter';
    const isGenerator = slugHas(slug, 'lorem-ipsum', 'random-text-generator', 'password-generator', 'passphrase-generator');
    const isLimited = isLimitedTextTool(slug);
    const [input, setInput] = useState('');
    const [output, setOutput] = useState('');
    const guidance = useMemo(() => isLimited ? getLimitedReason(slug) : getToolGuidance(slug), [isLimited, slug]);

    useEffect(() => {
        if (!isGenerator) setOutput(transformText(slug, input, false));
    }, [input, slug, isGenerator]);

    useEffect(() => {
        if (isGenerator) setOutput(transformText(slug, '', true));
    }, [slug, isGenerator]);

    return (
        <div className={s.wrapper}>
            <div className={s.panel} style={{ padding: '1rem 1.25rem' }}>
                <strong style={{ display: 'block', marginBottom: '0.35rem' }}>{isLimited ? 'Current limitation' : 'Usage guidance'}</strong>
                <span style={{ color: 'var(--text-muted)', lineHeight: 1.6 }}>{guidance}</span>
            </div>

            <div className={`${s.grid} ${!isGenerator ? s.gridSplit : ''}`}>
                {!isGenerator && (
                    <div className={s.panel}>
                        <div className={s.panelHeader}>
                            <h3 className={s.panelTitle}>Input</h3>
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
                            <textarea className={s.textarea} placeholder={getToolGuidance(slug)} value={input} onChange={(event) => setInput(event.target.value)} autoFocus />
                        </div>
                    </div>
                )}

                <div className={s.panel}>
                    <div className={s.panelHeader}>
                        <h3 className={s.panelTitle}>{isGenerator ? 'Generated Output' : 'Output'}</h3>
                        <button onClick={() => output && navigator.clipboard.writeText(output)} className={s.iconBtn} title="Copy Output" aria-label="Copy result to clipboard">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                            </svg>
                        </button>
                    </div>
                    <div className={s.textContainer}>
                        <textarea className={`${s.textarea} ${s.readonly}`} placeholder="Your transformed result will appear here..." value={output} readOnly />
                    </div>
                </div>
            </div>
        </div>
    );
}
