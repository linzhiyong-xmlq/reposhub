'use client';

import React, { useState, useEffect } from 'react';
import { Tool } from '../../../lib/tools';
import s from './Calculator.module.css';

interface Props {
    tool?: Tool;
}

export default function SimpleInterestCalculator({ tool }: Props) {
    const [principal, setPrincipal] = useState<number>(10000);
    const [rate, setRate] = useState<number>(5.0);
    const [time, setTime] = useState<number>(5);
    const [timeUnit, setTimeUnit] = useState<'years' | 'months' | 'days'>('years');

    const [totalInterest, setTotalInterest] = useState<number>(0);
    const [totalAmount, setTotalAmount] = useState<number>(0);

    useEffect(() => {
        if (principal < 0 || rate < 0 || time < 0) {
            setTotalInterest(0);
            setTotalAmount(0);
            return;
        }

        let timeInYears = time;
        if (timeUnit === 'months') {
            timeInYears = time / 12;
        } else if (timeUnit === 'days') {
            timeInYears = time / 365;
        }

        // Simple Interest Formula: I = P * R * T
        const interest = principal * (rate / 100) * timeInYears;
        const amount = principal + interest;

        setTotalInterest(Number(interest.toFixed(2)));
        setTotalAmount(Number(amount.toFixed(2)));
    }, [principal, rate, time, timeUnit]);

    const fmt = (val: number) =>
        new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val);

    return (
        <div className={`${s.wrapper} ${s.wrapperCompact}`}>
            {/* Input */}
            <div className={s.inputPanel}>

                {/* Principal Amount */}
                <div className={s.formGroup}>
                    <label className={s.label}>Principal Amount (P)</label>
                    <div className={s.inputWrapper}>
                        <span className={s.inputPrefix}>$</span>
                        <input
                            type="number"
                            value={principal === 0 && principal.toString() === "0" ? 0 : principal || ''}
                            onChange={(e) => setPrincipal(Number(e.target.value))}
                            className={`${s.input} ${s.inputLg} ${s.inputWithPrefix}`}
                            min="0"
                        />
                    </div>
                </div>

                <div className={s.formGrid}>
                    {/* Interest Rate */}
                    <div className={s.formGroup}>
                        <label className={s.label}>Annual Interest Rate (R)</label>
                        <div className={s.inputWrapper}>
                            <input
                                type="number"
                                value={rate || ''}
                                onChange={(e) => setRate(Number(e.target.value))}
                                className={`${s.input} ${s.inputWithSuffix}`}
                                step="0.1"
                                min="0"
                            />
                            <span className={s.inputSuffix}>%</span>
                        </div>
                    </div>

                    {/* Time Value */}
                    <div className={s.formGroup}>
                        <label className={s.label}>Time (T)</label>
                        <input
                            type="number"
                            value={time || ''}
                            onChange={(e) => setTime(Number(e.target.value))}
                            className={s.input}
                            min="0"
                            step={timeUnit === 'years' ? "0.5" : "1"}
                        />
                    </div>

                    {/* Time Unit */}
                    <div className={s.formGroup}>
                        <label className={s.label}>Time Unit</label>
                        <select
                            value={timeUnit}
                            onChange={(e) => setTimeUnit(e.target.value as any)}
                            className={s.select}
                        >
                            <option value="years">Years</option>
                            <option value="months">Months</option>
                            <option value="days">Days (365/yr)</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* Result */}
            <div className={`${s.resultPanel} ${s.resultPanelViolet}`}>
                <div className={s.resultPanelGlow} />
                <h3 className={s.resultTitle}>Simple Interest Earned</h3>

                <p className={`${s.resultHighlight} ${s.resultHighlightGradient}`}>
                    {fmt(totalInterest)}
                </p>
                <p className={s.resultSubtitle}>
                    over {time} {timeUnit}
                </p>

                <hr className={s.resultDivider} />

                <div className={`${s.resultRow} ${s.resultRowBorder}`}>
                    <span className={s.resultLabel}>Principal Amount</span>
                    <span className={s.resultValue}>{fmt(principal)}</span>
                </div>

                <div className={s.resultTotalRow}>
                    <span className={s.resultTotalLabel}>Total Payback / Value</span>
                    <span className={s.resultTotalValue}>{fmt(totalAmount)}</span>
                </div>

                <p className={s.disclaimer}>
                    Simple interest is calculated only on the principal amount, unlike compound interest which accumulates.
                </p>
            </div>
        </div>
    );
}
