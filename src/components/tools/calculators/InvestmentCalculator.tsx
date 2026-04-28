'use client';

import React, { useState, useEffect } from 'react';
import { Tool } from '../../../lib/tools';
import s from './Calculator.module.css';

interface Props {
    tool?: Tool;
}

export default function InvestmentCalculator({ tool }: Props) {
    const [startingAmount, setStartingAmount] = useState<number>(5000);
    const [additionalContribution, setAdditionalContribution] = useState<number>(250);
    const [contributionFreq, setContributionFreq] = useState<number>(12); // standard monthly
    const [returnRate, setReturnRate] = useState<number>(7.0);
    const [years, setYears] = useState<number>(5);

    const [endBalance, setEndBalance] = useState<number>(0);
    const [totalInvested, setTotalInvested] = useState<number>(0);
    const [totalGrowth, setTotalGrowth] = useState<number>(0);

    useEffect(() => {
        if (startingAmount < 0 || returnRate < 0 || years < 0) {
            setEndBalance(0);
            setTotalInvested(0);
            setTotalGrowth(0);
            return;
        }

        // Basic investment calculation factoring in compound growth.
        // Simplified approach: assume annual compounding is standard for generic "investment return", 
        // with contributions made according to the selected frequency.
        // More precise standard: match return rate compounding with contribution freq for simplicity.

        const r = returnRate / 100;
        const n = contributionFreq;
        const t = years;

        // Principal growth
        let balance = startingAmount * Math.pow(1 + r / n, n * t);

        // Contribution growth (Future Value of a Series)
        if (additionalContribution > 0) {
            const periodRate = r / n;
            const totalPeriods = n * t;
            if (periodRate > 0) {
                // Assuming end of period contributions
                balance += additionalContribution * ((Math.pow(1 + periodRate, totalPeriods) - 1) / periodRate);
            } else {
                balance += additionalContribution * totalPeriods;
            }
        }

        const totalContributions = startingAmount + (additionalContribution * n * t);
        const earned = balance - totalContributions;

        setEndBalance(Number(balance.toFixed(2)));
        setTotalInvested(Number(totalContributions.toFixed(2)));
        setTotalGrowth(Number(Math.max(0, earned).toFixed(2)));
    }, [startingAmount, additionalContribution, contributionFreq, returnRate, years]);

    const fmt = (val: number) =>
        new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val);

    return (
        <div className={`${s.wrapper} ${s.wrapperCompact}`}>
            {/* Input */}
            <div className={s.inputPanel}>

                {/* Starting Amount */}
                <div className={s.formGroup}>
                    <label className={s.label}>Starting Amount</label>
                    <div className={s.inputWrapper}>
                        <span className={s.inputPrefix}>$</span>
                        <input
                            type="number"
                            value={startingAmount === 0 && startingAmount.toString() === "0" ? 0 : startingAmount || ''}
                            onChange={(e) => setStartingAmount(Number(e.target.value))}
                            className={`${s.input} ${s.inputLg} ${s.inputWithPrefix}`}
                            min="0"
                        />
                    </div>
                </div>

                <div className={s.formGrid}>
                    {/* Return Rate */}
                    <div className={s.formGroup}>
                        <label className={s.label}>Expected Return Rate</label>
                        <div className={s.inputWrapper}>
                            <input
                                type="number"
                                value={returnRate || ''}
                                onChange={(e) => setReturnRate(Number(e.target.value))}
                                className={`${s.input} ${s.inputWithSuffix}`}
                                step="0.1"
                                min="0"
                            />
                            <span className={s.inputSuffix}>%</span>
                        </div>
                    </div>

                    {/* Years */}
                    <div className={s.formGroup}>
                        <label className={s.label}>Investment Length</label>
                        <select
                            value={years}
                            onChange={(e) => setYears(Number(e.target.value))}
                            className={s.select}
                        >
                            <option value={1}>1 Year</option>
                            <option value={3}>3 Years</option>
                            <option value={5}>5 Years</option>
                            <option value={10}>10 Years</option>
                            <option value={20}>20 Years</option>
                            <option value={30}>30 Years</option>
                            <option value={40}>40 Years</option>
                        </select>
                    </div>

                    <div className={s.fullWidth}>
                        <hr className={s.resultDivider} style={{ borderColor: 'var(--border-color)' }} />
                    </div>

                    {/* Additional Contribution */}
                    <div className={s.formGroup}>
                        <label className={s.label}>Additional Contribution</label>
                        <div className={s.inputWrapper}>
                            <span className={s.inputPrefix}>$</span>
                            <input
                                type="number"
                                value={additionalContribution === 0 && additionalContribution.toString() === "0" ? 0 : additionalContribution || ''}
                                onChange={(e) => setAdditionalContribution(Number(e.target.value))}
                                className={`${s.input} ${s.inputWithPrefix}`}
                                min="0"
                            />
                        </div>
                    </div>

                    {/* Frequency */}
                    <div className={s.formGroup}>
                        <label className={s.label}>Contribution Frequency</label>
                        <select
                            value={contributionFreq}
                            onChange={(e) => setContributionFreq(Number(e.target.value))}
                            className={s.select}
                        >
                            <option value={1}>Annually</option>
                            <option value={2}>Semi-Annually</option>
                            <option value={4}>Quarterly</option>
                            <option value={12}>Monthly</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* Result */}
            <div className={`${s.resultPanel}`}>
                <div className={s.resultPanelGlow} />
                <h3 className={s.resultTitle}>End Balance</h3>

                <p className={`${s.resultHighlight} ${s.resultHighlightGradient}`}>
                    {fmt(endBalance)}
                </p>
                <p className={s.resultSubtitle}>
                    in {years} years at {returnRate}%
                </p>

                <hr className={s.resultDivider} />

                <div className={`${s.resultRow} ${s.resultRowBorder}`}>
                    <span className={s.resultLabel}>Total Invested</span>
                    <span className={s.resultValue}>{fmt(totalInvested)}</span>
                </div>

                <div className={s.resultRow}>
                    <span className={s.resultLabel}>Total Growth (Interest)</span>
                    <span className={s.resultValueAccent}>+ {fmt(totalGrowth)}</span>
                </div>

                <p className={s.disclaimer} style={{ marginTop: '1.5rem' }}>
                    Assumes compound growth matching contribution frequency. Investment returns are never guaranteed.
                </p>
            </div>
        </div>
    );
}
