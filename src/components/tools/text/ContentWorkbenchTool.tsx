'use client';

import React, { useMemo, useState } from 'react';
import { Tool } from '../../../lib/tools';
import s from '../developers/DevTools.module.css';

interface Props {
    tool?: Tool;
}

function splitSentences(text: string) {
    return text
        .split(/(?<=[.!?])\s+/)
        .map((sentence) => sentence.trim())
        .filter(Boolean);
}

function countSyllables(word: string) {
    const normalized = word.toLowerCase().replace(/[^a-z]/g, '');
    if (!normalized) return 0;
    const groups = normalized.match(/[aeiouy]+/g);
    return Math.max(1, groups ? groups.length : 1);
}

function readabilityReport(text: string) {
    const sentences = splitSentences(text);
    const words = text.match(/\b[\w'-]+\b/g) || [];
    const syllables = words.reduce((sum, word) => sum + countSyllables(word), 0);
    if (!sentences.length || !words.length) return 'Paste at least one sentence.';
    const sentenceCount = sentences.length;
    const wordCount = words.length;
    const flesch = 206.835 - 1.015 * (wordCount / sentenceCount) - 84.6 * (syllables / wordCount);
    const grade = 0.39 * (wordCount / sentenceCount) + 11.8 * (syllables / wordCount) - 15.59;
    return [
        `Sentences: ${sentenceCount}`,
        `Words: ${wordCount}`,
        `Syllables: ${syllables}`,
        `Flesch Reading Ease: ${flesch.toFixed(1)}`,
        `Flesch-Kincaid Grade: ${grade.toFixed(1)}`,
        `Average sentence length: ${(wordCount / sentenceCount).toFixed(1)} words`,
    ].join('\n');
}

export default function ContentWorkbenchTool({ tool }: Props) {
    const slug = tool?.slug || 'markdown-table-generator';
    const [input, setInput] = useState('');
    const [secondaryInput, setSecondaryInput] = useState('');

    const output = useMemo(() => {
        if (slug === 'markdown-table-generator') {
            const rows = input.trim().split('\n').filter(Boolean).map((line) => line.split(/[,\t|]/).map((cell) => cell.trim()));
            if (!rows.length) return '';
            const header = rows[0];
            const body = rows.slice(1);
            return [
                `| ${header.join(' | ')} |`,
                `| ${header.map(() => '---').join(' | ')} |`,
                ...body.map((row) => `| ${header.map((_, index) => row[index] || '').join(' | ')} |`),
            ].join('\n');
        }

        if (slug === 'text-deduplicator-by-sentence') {
            const seen = new Set<string>();
            return splitSentences(input)
                .filter((sentence) => {
                    const key = sentence.toLowerCase();
                    if (seen.has(key)) return false;
                    seen.add(key);
                    return true;
                })
                .join('\n');
        }

        if (slug === 'keyword-cluster-grouper') {
            const keywords = input.split('\n').map((line) => line.trim()).filter(Boolean);
            const clusters = new Map<string, string[]>();
            keywords.forEach((keyword) => {
                const token = keyword.toLowerCase().split(/\s+/)[0];
                const key = token || 'misc';
                clusters.set(key, [...(clusters.get(key) || []), keyword]);
            });
            return [...clusters.entries()]
                .map(([cluster, items]) => `${cluster.toUpperCase()}\n${items.map((item) => `- ${item}`).join('\n')}`)
                .join('\n\n');
        }

        if (slug === 'readability-score-checker') {
            return readabilityReport(input);
        }

        if (slug === 'resume-bullet-rewriter-template-tool') {
            const bullets = input.split('\n').map((line) => line.trim()).filter(Boolean);
            return bullets
                .map((bullet) => {
                    const action = bullet.split(' ')[0] || 'Improved';
                    return `- ${action} [what you changed], resulting in [measurable outcome] for [team/customer].\n  Original: ${bullet}`;
                })
                .join('\n\n');
        }

        if (slug === 'html-email-preview-helper') {
            return input;
        }

        return '';
    }, [input, slug]);

    const emailPreview = slug === 'html-email-preview-helper' ? input || '<p>Paste HTML email markup to preview it here.</p>' : '';

    return (
        <div className={s.wrapper}>
            <div className={`${s.grid} ${s.gridSplit}`}>
                <div className={s.panel}>
                    <div className={s.panelHeader}>
                        <h3 className={s.panelTitle}>Input</h3>
                    </div>
                    <div className={s.textContainer}>
                        <textarea
                            className={s.textarea}
                            value={input}
                            onChange={(event) => setInput(event.target.value)}
                            placeholder={
                                slug === 'markdown-table-generator'
                                    ? 'Paste CSV/TSV rows here'
                                    : slug === 'keyword-cluster-grouper'
                                        ? 'One keyword per line'
                                        : slug === 'resume-bullet-rewriter-template-tool'
                                            ? 'Paste resume bullets, one per line'
                                            : slug === 'html-email-preview-helper'
                                                ? 'Paste HTML email markup here'
                                                : 'Paste text here'
                            }
                        />
                    </div>
                    {slug === 'html-email-preview-helper' && (
                        <input
                            value={secondaryInput}
                            onChange={(event) => setSecondaryInput(event.target.value)}
                            placeholder="Optional subject line"
                            style={{ width: '100%', padding: '0.75rem', background: 'var(--bg-secondary)', color: 'inherit', border: '1px solid var(--border-color)', borderRadius: '8px' }}
                        />
                    )}
                </div>

                <div className={s.panel}>
                    <div className={s.panelHeader}>
                        <h3 className={s.panelTitle}>{slug === 'html-email-preview-helper' ? 'Output / Preview' : 'Output'}</h3>
                    </div>
                    <div className={s.textContainer}>
                        <textarea className={`${s.textarea} ${s.readonly}`} value={output} readOnly />
                    </div>
                    {slug === 'html-email-preview-helper' && (
                        <div style={{ border: '1px solid var(--border-color)', borderRadius: '12px', overflow: 'hidden', background: '#fff' }}>
                            <div style={{ padding: '0.75rem 1rem', borderBottom: '1px solid #e5e7eb', color: '#111827', fontWeight: 600 }}>
                                {secondaryInput || 'Email Preview'}
                            </div>
                            <iframe title="HTML email preview" srcDoc={emailPreview} style={{ width: '100%', minHeight: '320px', border: 'none', background: '#fff' }} />
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
