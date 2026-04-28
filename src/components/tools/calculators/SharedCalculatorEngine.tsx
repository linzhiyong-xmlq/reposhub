'use client';

import React, { useState, useEffect } from 'react';
import { Tool } from '../../../lib/tools';
import s from './Calculator.module.css';

interface Props {
    tool?: Tool;
}

export default function SharedCalculatorEngine({ tool }: Props) {
    const slug = tool?.slug || 'generic-calculator';
    const toolTitle = tool?.name || 'Advanced Calculator Engine';

    const [val1, setVal1] = useState<number>(100);
    const [val2, setVal2] = useState<number>(50);
    const [val3, setVal3] = useState<number>(10);
    const [category, setCategory] = useState<string>('Standard');

    const [result, setResult] = useState<string>('');
    const [resultLabel, setResultLabel] = useState<string>('Result');
    const [subResult, setSubResult] = useState<string>('');

    useEffect(() => {
        calculateGeneric();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [val1, val2, val3, category, slug]);

    const calculateGeneric = () => {
        try {
            // A fallback for any miscellaneous "calculator" that we didn't specifically model
            if (slug.includes('margin') || slug.includes('markup') || slug.includes('profit')) {
                // val1 = cost, val2 = revenue
                const profit = val2 - val1;
                const margin = (profit / val2) * 100;
                const markup = (profit / val1) * 100;
                setResult(margin.toFixed(2) + '%');
                setResultLabel('Profit Margin');
                setSubResult(`Gross Profit: $${profit.toFixed(2)}\nMarkup: ${markup.toFixed(2)}%`);
            } else if (slug.includes('discount')) {
                // val1 = original price, val2 = discount %
                const d = val1 * (val2 / 100);
                const final = val1 - d;
                setResult('$' + final.toFixed(2));
                setResultLabel('Final Price');
                setSubResult(`You Saved: $${d.toFixed(2)} (${val2}%)`);
            } else if (slug.includes('salary') || slug.includes('wage')) {
                // val1 = hourly rate, val2 = hours/week
                const weekly = val1 * val2;
                const yearly = weekly * 52;
                setResult('$' + yearly.toLocaleString());
                setResultLabel('Annual Salary');
                setSubResult(`Weekly: $${weekly.toLocaleString()}\nMonthly: $${(yearly / 12).toLocaleString()}`);
            } else {
                // Ultimate Fallback: Average, Sum, Ratio, etc.
                const sum = val1 + val2 + val3;
                setResult(sum.toLocaleString());
                setResultLabel('Calculated Value (Sum)');
                setSubResult(`Average: ${(sum / 3).toFixed(2)}\nProduct: ${(val1 * val2 * val3).toLocaleString()}`);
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
                        <div className={s.formGroup}>
                            <label className={s.label}>Base Parameter 1 (Cost/Rate/Amount)</label>
                            <input type="number" className={s.input} value={val1} onChange={e => setVal1(Number(e.target.value))} />
                        </div>
                        <div className={s.formGroup}>
                            <label className={s.label}>Base Parameter 2 (Revenue/Hours/%/Value)</label>
                            <input type="number" className={s.input} value={val2} onChange={e => setVal2(Number(e.target.value))} />
                        </div>
                        <div className={s.formGroup}>
                            <label className={s.label}>Optional Parameter 3 (Tax/Fees/Length)</label>
                            <input type="number" className={s.input} value={val3} onChange={e => setVal3(Number(e.target.value))} />
                        </div>
                    </div>
                </div>

                <div className={`${s.resultPanel}`}>
                    <div className={s.resultPanelGlow}></div>
                    <div className={s.resultTitle}>{resultLabel}</div>
                    <div className={`${s.resultHighlight} ${s.resultHighlightGradient}`}>
                        {result || '...'}
                    </div>
                    {subResult && (
                        <div style={{ marginTop: '1rem', whiteSpace: 'pre-line', color: 'var(--text-muted)' }}>
                            {subResult}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
