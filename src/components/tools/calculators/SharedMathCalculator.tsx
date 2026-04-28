'use client';

import React, { useState, useEffect } from 'react';
import { Tool } from '../../../lib/tools';
import s from './Calculator.module.css';

interface Props {
    tool?: Tool;
}

export default function SharedMathCalculator({ tool }: Props) {
    const slug = tool?.slug || 'percentage-calculator';
    const toolTitle = tool?.name || 'Math Calculator';

    // Percentage States
    const [numA, setNumA] = useState<number>(0);
    const [numB, setNumB] = useState<number>(0);

    // Margin States
    const [cost, setCost] = useState<number>(0);
    const [revenue, setRevenue] = useState<number>(0);

    const [result, setResult] = useState<string | null>(null);
    const [resultLabel, setResultLabel] = useState<string>('Result');

    const isPercentage = slug.includes('percentage');
    const isMargin = slug.includes('margin');
    const isFraction = slug.includes('fraction');

    useEffect(() => {
        calculate();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [numA, numB, cost, revenue, slug]);

    const calculate = () => {
        try {
            if (isPercentage) {
                // Determine what exactly we are calculating based on sub-types or just provide a few common tools:
                // Let's do common logic: "What is A% of B?"
                const res = (numA / 100) * numB;
                setResult(res.toString());
                setResultLabel(`What is ${numA}% of ${numB}?`);
            }
            else if (isMargin) {
                if (revenue === 0) {
                    setResult('0%');
                } else {
                    const margin = ((revenue - cost) / revenue) * 100;
                    setResult(margin.toFixed(2) + '%');
                    setResultLabel('Gross Margin');
                }
            }
            else if (isFraction) {
                // fraction simplification Example
                const gcd = (a: number, b: number): number => b === 0 ? a : gcd(b, a % b);
                const divisor = gcd(numA, numB);
                if (numB === 0) {
                    setResult('Div/0 Error');
                } else {
                    setResult(`${numA / divisor} / ${numB / divisor}`);
                    setResultLabel('Simplified Fraction');
                }
            }
            else {
                setResult('Calculator under development');
            }
        } catch (e) {
            setResult('Error');
        }
    };

    return (
        <div className={s.container}>
            <div className={`${s.wrapper} ${s.wrapperCompact}`} style={{ padding: 0, margin: '0 auto', gap: '3rem' }}>
                <div className={s.inputPanel}>
                    <div className={s.formGrid}>
                        {(isPercentage || isFraction) && (
                            <>
                                <div className={s.formGroup}>
                                    <label className={s.label}>{isPercentage ? 'Value A (Percentage %)' : 'Numerator'}</label>
                                    <input
                                        type="number"
                                        className={s.input}
                                        value={numA}
                                        onChange={(e) => setNumA(Number(e.target.value))}
                                    />
                                </div>
                                <div className={s.formGroup}>
                                    <label className={s.label}>{isPercentage ? 'Value B (Number)' : 'Denominator'}</label>
                                    <input
                                        type="number"
                                        className={s.input}
                                        value={numB}
                                        onChange={(e) => setNumB(Number(e.target.value))}
                                    />
                                </div>
                            </>
                        )}

                        {isMargin && (
                            <>
                                <div className={s.formGroup}>
                                    <label className={s.label}>Cost ($)</label>
                                    <input
                                        type="number"
                                        className={s.input}
                                        value={cost}
                                        onChange={(e) => setCost(Number(e.target.value))}
                                    />
                                </div>
                                <div className={s.formGroup}>
                                    <label className={s.label}>Revenue ($)</label>
                                    <input
                                        type="number"
                                        className={s.input}
                                        value={revenue}
                                        onChange={(e) => setRevenue(Number(e.target.value))}
                                    />
                                </div>
                            </>
                        )}
                    </div>
                </div>

                <div className={`${s.resultPanel} ${s.resultPanelEmerald}`}>
                    <div className={s.resultPanelGlow}></div>
                    <div className={s.resultTitle}>{resultLabel}</div>

                    <div className={`${s.resultHighlight} ${s.resultHighlightGradient}`}>
                        {result || '...'}
                    </div>
                </div>
            </div>
        </div>
    );
}
