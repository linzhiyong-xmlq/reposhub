'use client';

import React, { useState, useEffect } from 'react';
import { Tool } from '../../../lib/tools';
import s from './Calculator.module.css';

interface Props {
    tool?: Tool;
}

export default function SharedDateEngine({ tool }: Props) {
    const slug = tool?.slug || 'age-calculator';
    const toolTitle = tool?.name || 'Time & Date Engine';

    // Dates
    const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
    const [endDate, setEndDate] = useState(new Date(Date.now() + 86400000).toISOString().split('T')[0]); // Tomorrow

    // Addition / Subtraction
    const [amount, setAmount] = useState<number>(1);
    const [unit, setUnit] = useState<string>('days');
    const [operation, setOperation] = useState<string>('add');

    const [result, setResult] = useState<string>('');
    const [resultLabel, setResultLabel] = useState<string>('Result');
    const [subResult, setSubResult] = useState<string>('');

    // Feature Flags
    const isAge = slug.includes('age');
    const isDuration = slug.includes('duration') || slug.includes('between') || slug.includes('difference');
    const isAddSub = slug.includes('add') || slug.includes('subtract');
    const isLeapYear = slug.includes('leap-year');

    useEffect(() => {
        calculateSequence();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [startDate, endDate, amount, unit, operation, slug]);

    const calculateSequence = () => {
        try {
            if (isAge) {
                const birth = new Date(startDate);
                const compareDate = isDuration ? new Date(endDate) : new Date(); // If they want age at a specific date
                if (isNaN(birth.getTime())) return;

                let ageYears = compareDate.getFullYear() - birth.getFullYear();
                const m = compareDate.getMonth() - birth.getMonth();
                if (m < 0 || (m === 0 && compareDate.getDate() < birth.getDate())) {
                    ageYears--;
                }

                let multiplier = 1;
                let noun = 'Years';
                if (slug.includes('dog-age')) { multiplier = 7; noun = 'Dog Years'; }
                if (slug.includes('cat-age')) { multiplier = 6; noun = 'Cat Years'; }

                const finalAge = ageYears * multiplier;

                setResult(finalAge >= 0 ? finalAge.toString() : 'Invalid');
                setResultLabel(`${noun} Old`);

                // Detailed breakdown
                const diffTime = Math.abs(compareDate.getTime() - birth.getTime());
                const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                setSubResult(`Approximately ${diffDays.toLocaleString()} total days alive.\nBorn on ${birth.toLocaleDateString()}`);
            }
            else if (isAddSub) {
                const date = new Date(startDate);
                if (isNaN(date.getTime())) return;

                const factor = operation === 'add' ? 1 : -1;
                let newDate = new Date(date);

                if (unit === 'days') newDate.setDate(date.getDate() + (amount * factor));
                else if (unit === 'weeks') newDate.setDate(date.getDate() + (amount * 7 * factor));
                else if (unit === 'months') newDate.setMonth(date.getMonth() + (amount * factor));
                else if (unit === 'years') newDate.setFullYear(date.getFullYear() + (amount * factor));

                setResult(newDate.toISOString().split('T')[0]);
                setResultLabel('Calculated Date');

                const dayOfWeek = newDate.toLocaleDateString(undefined, { weekday: 'long' });
                setSubResult(`This date falls on a ${dayOfWeek}.`);
            }
            else if (isDuration) {
                const d1 = new Date(startDate);
                const d2 = new Date(endDate);
                if (isNaN(d1.getTime()) || isNaN(d2.getTime())) return;

                const diffTime = Math.abs(d2.getTime() - d1.getTime());
                const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                const diffWeeks = Math.floor(diffDays / 7);
                const remainingDays = diffDays % 7;

                setResult(`${diffDays} Days`);
                setResultLabel('Difference');
                setSubResult(`Or exactly ${diffWeeks} weeks and ${remainingDays} days.\n(Total hours: ${(diffDays * 24).toLocaleString()})`);
            }
            else if (isLeapYear) {
                const year = new Date(startDate).getFullYear();
                const isLeap = (year % 4 === 0 && year % 100 !== 0) || (year % 400 === 0);
                setResult(isLeap ? 'Yes' : 'No');
                setResultLabel(`Is ${year} a Leap Year?`);
                setSubResult(isLeap ? `${year} has 366 days.` : `${year} has 365 days.`);
            }
            else {
                // Generic Time Fallback
                setResult('Ready');
                setSubResult('Interact to calculate.');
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
                            <label className={s.label}>
                                {isAge ? 'Date of Birth' :
                                    isAddSub ? 'Start Date' :
                                        isLeapYear ? 'Select Date (Year)' : 'Start Date'}
                            </label>
                            <input type="date" className={s.input} value={startDate} onChange={e => setStartDate(e.target.value)} />
                        </div>

                        {(isDuration || (isAge && slug.includes('specific-date'))) && (
                            <div className={s.formGroup}>
                                <label className={s.label}>End Date</label>
                                <input type="date" className={s.input} value={endDate} onChange={e => setEndDate(e.target.value)} />
                            </div>
                        )}

                        {isAddSub && (
                            <>
                                <div className={s.formGroup}>
                                    <label className={s.label}>Operation</label>
                                    <select className={s.input} value={operation} onChange={e => setOperation(e.target.value)}>
                                        <option value="add">Add (+)</option>
                                        <option value="subtract">Subtract (-)</option>
                                    </select>
                                </div>
                                <div className={s.formGroup}>
                                    <label className={s.label}>Amount</label>
                                    <input type="number" className={s.input} value={amount} onChange={e => setAmount(Number(e.target.value))} min={1} />
                                </div>
                                <div className={s.formGroup}>
                                    <label className={s.label}>Unit</label>
                                    <select className={s.input} value={unit} onChange={e => setUnit(e.target.value)}>
                                        <option value="days">Days</option>
                                        <option value="weeks">Weeks</option>
                                        <option value="months">Months</option>
                                        <option value="years">Years</option>
                                    </select>
                                </div>
                            </>
                        )}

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
