'use client';

import React, { useState } from 'react';
import { Tool } from '../../../lib/tools';
import s from './DevTools.module.css'; // Let's reuse DevTools styling

interface Props {
    tool?: Tool;
}

export default function SharedSEOAnalyzer({ tool }: Props) {
    const slug = tool?.slug || 'keyword-density-checker';
    const toolTitle = tool?.name || 'SEO Analyzer';

    const [input, setInput] = useState<string>('');
    const [resultData, setResultData] = useState<any[]>([]);

    const isKeyword = slug.includes('keyword');
    const isMeta = slug.includes('meta');

    const handleAnalyze = () => {
        setResultData([]);
        if (!input.trim()) return;

        if (isKeyword) {
            // Very simple tokenization
            const words = input.toLowerCase().replace(/[^\w\s-]/g, '').split(/\s+/).filter(w => w.length > 2);
            const total = words.length;
            const map: Record<string, number> = {};
            words.forEach(w => map[w] = (map[w] || 0) + 1);

            const sorted = Object.entries(map)
                .map(([word, count]) => ({ word, count, density: ((count / total) * 100).toFixed(2) }))
                .sort((a, b) => b.count - a.count)
                .slice(0, 20); // Top 20

            setResultData(sorted);
        } else if (isMeta) {
            // Very hacky parse of meta tags from HTML string
            const metaRegex = /<meta\s+([^>]+)>/ig;
            let match;
            const metaTags = [];
            while ((match = metaRegex.exec(input)) !== null) {
                const tagStr = match[1];
                let name = tagStr.match(/name=["']([^"']+)["']/i)?.[1] || tagStr.match(/property=["']([^"']+)["']/i)?.[1] || 'Unknown';
                let content = tagStr.match(/content=["']([^"']+)["']/i)?.[1] || 'None';
                metaTags.push({ word: name, density: content, count: 1 });
            }

            // Also grab title
            const titleMatch = /<title[^>]*>([^<]+)<\/title>/ig.exec(input);
            if (titleMatch) {
                metaTags.unshift({ word: 'Title', density: titleMatch[1], count: 1 });
            }

            setResultData(metaTags);
        }
    };

    return (
        <div className={s.wrapper}>
            <div className={s.panel}>
                <div className={s.splitLayout}>

                    <div className={s.inputColumn}>
                        <div className={s.headerRow}>
                            <span className={s.label}>Input {isMeta ? '(HTML Source)' : '(Text Content)'}</span>
                            <button className={s.textBtn} onClick={() => setInput('')}>Clear</button>
                        </div>
                        <textarea
                            className={s.textarea}
                            style={{ minHeight: '300px' }}
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder={isMeta ? "Paste raw HTML here..." : "Paste your article text here..."}
                        />
                    </div>

                    <div className={s.outputColumn}>
                        <div className={s.headerRow}>
                            <span className={s.label}>Analysis Results</span>
                        </div>

                        <div className={`${s.textarea} ${s.readOnly}`} style={{ overflowY: 'auto' }}>
                            {resultData.length === 0 ? (
                                <div style={{ color: 'var(--text-muted)' }}>Run analysis to see results...</div>
                            ) : (
                                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                                    <thead>
                                        <tr style={{ borderBottom: '1px solid var(--border-color)' }}>
                                            <th style={{ paddingBottom: '0.5rem' }}>{isKeyword ? 'Keyword' : 'Tag'}</th>
                                            {isKeyword && <th style={{ paddingBottom: '0.5rem' }}>Count</th>}
                                            <th style={{ paddingBottom: '0.5rem' }}>{isKeyword ? 'Density' : 'Content'}</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {resultData.map((item, i) => (
                                            <tr key={i} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                                <td style={{ padding: '0.5rem 0', color: 'var(--primary)', fontWeight: 500 }}>{item.word}</td>
                                                {isKeyword && <td style={{ padding: '0.5rem 0' }}>{item.count}</td>}
                                                <td style={{ padding: '0.5rem 0' }}>{item.density}{isKeyword && '%'}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}
                        </div>
                    </div>
                </div>

                <div className={s.actionRow}>
                    <button className={s.primaryBtn} onClick={handleAnalyze}>
                        {isKeyword ? 'Analyze Density' : 'Extract Meta Tags'}
                    </button>
                </div>
            </div>
        </div>
    );
}
