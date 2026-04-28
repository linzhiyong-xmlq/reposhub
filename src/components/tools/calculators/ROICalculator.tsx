'use client';

import React, { useState, useEffect } from 'react';
import { Tool } from '../../../lib/tools';
import s from './Calculator.module.css';

interface Props {
    tool?: Tool;
}

export default function ROICalculator({ tool }: Props) {
    const [amountInvested, setAmountInvested] = useState<number>(10000);
    const [amountReturned, setAmountReturned] = useState<number>(12500);
    const [investmentTime, setInvestmentTime] = useState<number>(1);
    const [timeUnit, setTimeUnit] = useState<'years' | 'months' | 'days'>('years');

    const [roi, setRoi] = useState<number>(0);
    const [annualizedRoi, setAnnualizedRoi] = useState<number>(0);
    const [netProfit, setNetProfit] = useState<number>(0);

    useEffect(() => {
        if (amountInvested <= 0) {
            setRoi(0);
            setAnnualizedRoi(0);
            setNetProfit(0);
            return;
        }

        const profit = amountReturned - amountInvested;
        const roiVal = (profit / amountInvested) * 100;

        let timeInYears = investmentTime;
        if (timeUnit === 'months') {
            timeInYears = investmentTime / 12;
        } else if (timeUnit === 'days') {
            timeInYears = investmentTime / 365;
        }

        // Annualized ROI: ((AmountReturned / AmountInvested) ^ (1 / Years)) - 1
        let aRoi = 0;
        if (timeInYears > 0) {
            aRoi = (Math.pow(amountReturned / amountInvested, 1 / timeInYears) - 1) * 100;
        }

        setNetProfit(Number(profit.toFixed(2)));
        setRoi(Number(roiVal.toFixed(2)));
        setAnnualizedRoi(Number(aRoi.toFixed(2)));

    }, [amountInvested, amountReturned, investmentTime, timeUnit]);

    const fmt = (val: number) =>
        new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val);

    return (
        <div className={`${s.wrapper} ${s.wrapperCompact}`}>
            {/* Input */}
            <div className={s.inputPanel}>

                <div className={s.formGrid}>
                    {/* Amount Invested */}
                    <div className={s.formGroup}>
                        <label className={s.label}>Amount Invested</label>
                        <div className={s.inputWrapper}>
                            <span className={s.inputPrefix}>$</span>
                            <input
                                type="number"
                                value={amountInvested === 0 && amountInvested.toString() === "0" ? 0 : amountInvested || ''}
                                onChange={(e) => setAmountInvested(Number(e.target.value))}
                                className={`${s.input} ${s.inputLg} ${s.inputWithPrefix}`}
                                min="0"
                            />
                        </div>
                    </div>

                    {/* Amount Returned */}
                    <div className={s.formGroup}>
                        <label className={s.label}>Amount Returned</label>
                        <div className={s.inputWrapper}>
                            <span className={s.inputPrefix}>$</span>
                            <input
                                type="number"
                                value={amountReturned === 0 && amountReturned.toString() === "0" ? 0 : amountReturned || ''}
                                onChange={(e) => setAmountReturned(Number(e.target.value))}
                                className={`${s.input} ${s.inputLg} ${s.inputWithPrefix}`}
                                min="0"
                            />
                        </div>
                    </div>

                    <div className={s.fullWidth}>
                        <hr className={s.resultDivider} style={{ borderColor: 'var(--border-color)', margin: '0.5rem 0' }} />
                    </div>

                    {/* Investment Time */}
                    <div className={s.formGroup}>
                        <label className={s.label}>Investment Length</label>
                        <input
                            type="number"
                            value={investmentTime || ''}
                            onChange={(e) => setInvestmentTime(Number(e.target.value))}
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
                            <option value="days">Days</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* Result */}
            <div className={`${s.resultPanel} ${s.resultPanelEmerald}`}>
                <div className={s.resultPanelGlow} />
                <h3 className={s.resultTitle}>Return on Investment (ROI)</h3>

                <p className={`${s.resultHighlight} ${s.resultHighlightGradient}`}>
                    {roi}%
                </p>
                <p className={s.resultSubtitle}>Total Return</p>

                <hr className={s.resultDivider} />

                <div className={`${s.resultRow} ${s.resultRowBorder}`}>
                    <span className={s.resultLabel}>Net Profit / Loss</span>
                    <span className={`${s.resultValue} ${netProfit >= 0 ? s.resultValueAccent : ''}`} style={netProfit < 0 ? { color: 'var(--accent)' } : {}}>
                        {netProfit >= 0 ? '+' : ''} {fmt(netProfit)}
                    </span>
                </div>

                <div className={s.resultRow}>
                    <span className={s.resultTotalLabel}>Annualized ROI</span>
                    <span className={s.resultTotalValue} style={{ fontSize: '1.25rem' }}>
                        {annualizedRoi}% / yr
                    </span>
                </div>

                <p className={s.disclaimer} style={{ marginTop: '1.5rem' }}>
                    Annualized ROI is the geometric mean representing the return rate per year.
                </p>
            </div>
        </div>
    );
}
