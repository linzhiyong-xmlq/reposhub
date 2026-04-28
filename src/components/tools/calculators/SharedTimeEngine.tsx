'use client';

import React, { useState, useEffect } from 'react';
import { Tool } from '../../../lib/tools';
import s from './Calculator.module.css';

interface Props {
    tool?: Tool;
}

export default function SharedTimeEngine({ tool }: Props) {
    const slug = tool?.slug || 'age-calculator';
    const toolTitle = tool?.name || 'Time & Date Tool';

    // Current time default string YYYY-MM-DD
    const today = new Date().toISOString().split('T')[0];

    // Age / Date Difference States
    const [startDate, setStartDate] = useState<string>('1990-01-01');
    const [endDate, setEndDate] = useState<string>(today);

    // Timestamp States
    const [timestamp, setTimestamp] = useState<string>(Math.floor(Date.now() / 1000).toString());

    const [result, setResult] = useState<string | null>(null);
    const [resultLabel, setResultLabel] = useState<string>('Result');
    const [subResult, setSubResult] = useState<string | null>(null);

    const isAge = slug.includes('age');
    const isDateDiff = slug.includes('date-difference');
    const isTimestamp = slug.includes('timestamp');

    useEffect(() => {
        calculate();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [startDate, endDate, timestamp, slug]);

    const calculate = () => {
        try {
            if (isAge || isDateDiff) {
                const start = new Date(startDate);
                const end = new Date(endDate);

                if (isNaN(start.getTime()) || isNaN(end.getTime())) {
                    setResult('Invalid Date');
                    return;
                }

                // Calculate difference in milliseconds
                const diffMs = end.getTime() - start.getTime();
                const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

                // Calculate detailed age
                let years = end.getFullYear() - start.getFullYear();
                let months = end.getMonth() - start.getMonth();
                let days = end.getDate() - start.getDate();

                if (days < 0) {
                    months--;
                    // Days in previous month
                    const prevMonth = new Date(end.getFullYear(), end.getMonth(), 0);
                    days += prevMonth.getDate();
                }
                if (months < 0) {
                    years--;
                    months += 12;
                }

                if (isAge) {
                    setResult(`${years} years, ${months} months, ${days} days`);
                    setResultLabel('Age');
                    setSubResult(`Or total ${diffDays} days old.`);
                } else {
                    setResult(`${Math.abs(diffDays)} Days`);
                    setResultLabel('Difference');
                    setSubResult(diffDays < 0 ? 'End date is before Start date.' : `${years} years, ${months} months, ${days} days apart`);
                }
            }
            else if (isTimestamp) {
                const ts = parseInt(timestamp, 10);
                if (isNaN(ts)) {
                    setResult('Invalid Timestamp');
                    return;
                }
                // Check if it's likely seconds or milliseconds
                const isSeconds = ts < 10000000000;
                const date = new Date(isSeconds ? ts * 1000 : ts);

                setResult(date.toLocaleString());
                setResultLabel('Local Time');
                setSubResult(`UTC: ${date.toUTCString()}`);
            }
        } catch (e) {
            setResult('Calculation Error');
        }
    };

    return (
        <div className={s.container}>
            <div className={`${s.wrapper} ${s.wrapperCompact}`} style={{ padding: 0, margin: '0 auto', gap: '3rem' }}>
                <div className={s.inputPanel}>
                    <div className={s.formGrid}>
                        {(isAge || isDateDiff) && (
                            <>
                                <div className={s.formGroup}>
                                    <label className={s.label}>{isAge ? 'Date of Birth' : 'Start Date'}</label>
                                    <input
                                        type="date" className={s.input}
                                        value={startDate} onChange={(e) => setStartDate(e.target.value)}
                                    />
                                </div>
                                <div className={s.formGroup}>
                                    <label className={s.label}>{isAge ? 'Compare To Date' : 'End Date'}</label>
                                    <input
                                        type="date" className={s.input}
                                        value={endDate} onChange={(e) => setEndDate(e.target.value)}
                                    />
                                </div>
                            </>
                        )}

                        {isTimestamp && (
                            <>
                                <div className={s.formGroup}>
                                    <label className={s.label}>Unix Timestamp</label>
                                    <input
                                        type="number" className={s.input}
                                        value={timestamp} onChange={(e) => setTimestamp(e.target.value)}
                                    />
                                    <span className={s.labelHint}>Automatically detects seconds or milliseconds</span>
                                </div>
                            </>
                        )}
                    </div>
                </div>

                <div className={`${s.resultPanel} ${s.resultPanelCyan}`}>
                    <div className={s.resultPanelGlow}></div>
                    <div className={s.resultTitle}>{resultLabel}</div>

                    <div className={`${s.resultHighlight} ${s.resultHighlightGradient}`}>
                        {result || '...'}
                    </div>

                    {subResult && (
                        <div style={{ marginTop: '1rem', color: 'var(--text-muted)' }}>
                            {subResult}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
