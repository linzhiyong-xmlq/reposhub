'use client';

import React, { useState, useEffect } from 'react';
import { Tool } from '../../../lib/tools';
import s from './Calculator.module.css';

interface Props {
    tool?: Tool;
}

export default function CompoundInterestCalculator({ tool }: Props) {
    const [initialDeposit, setInitialDeposit] = useState<number>(10000);
    const [monthlyContribution, setMonthlyContribution] = useState<number>(500);
    const [interestRate, setInterestRate] = useState<number>(8.0);
    const [years, setYears] = useState<number>(10);
    const [compoundFreq, setCompoundFreq] = useState<number>(12); // monthly

    const [finalBalance, setFinalBalance] = useState<number>(0);
    const [totalContributions, setTotalContributions] = useState<number>(0);
    const [totalInterest, setTotalInterest] = useState<number>(0);

    useEffect(() => {
        if (initialDeposit < 0 || years < 0 || interestRate < 0) {
            setFinalBalance(0);
            setTotalContributions(0);
            setTotalInterest(0);
            return;
        }

        const r = interestRate / 100;
        const n = compoundFreq;
        const t = years;

        // Compound interest for principal: P(1 + r/n)^(nt)
        let balance = initialDeposit * Math.pow(1 + r / n, n * t);

        // Compound interest for future value of a series (if contributions > 0)
        // PMT × {[(1 + r/n)^(nt) - 1] / (r/n)}
        if (monthlyContribution > 0) {
            // Number of contributions per year is typically 12
            // For simplicity and common practice, assume contributions align with compounding
            // Strict formula when contrib is monthly and compounding is different is complex,
            // we will approximate or use standard PMT formula assuming monthly contributions

            // Standard approach: if we contribute monthly (12/yr), we need effective monthly rate
            // But let's use the standard formula assuming compound frequency applies to contributions too if needed,
            // or just use standard monthly PMT formula for the contributions part.
            // Simplified: Assume contributions are made at the same frequency as compounding.

            // Let's standardise: if they contribute monthly, we convert that to a frequency-matched PMT
            const pmtPerPeriod = (monthlyContribution * 12) / n;
            const ratePerPeriod = r / n;
            const totalPeriods = n * t;

            if (ratePerPeriod > 0) {
                const seriesBalance = pmtPerPeriod * ((Math.pow(1 + ratePerPeriod, totalPeriods) - 1) / ratePerPeriod);
                balance += seriesBalance;
            } else {
                balance += (pmtPerPeriod * totalPeriods);
            }
        }

        const exactContributions = initialDeposit + (monthlyContribution * 12 * years);
        const earnedInterest = balance - exactContributions;

        setFinalBalance(Number(balance.toFixed(2)));
        setTotalContributions(Number(exactContributions.toFixed(2)));
        setTotalInterest(Number(Math.max(0, earnedInterest).toFixed(2)));

    }, [initialDeposit, monthlyContribution, interestRate, years, compoundFreq]);

    const fmt = (val: number) =>
        new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val);

    return (
        <div className={`${s.wrapper} ${s.wrapperCompact}`}>
            {/* Input */}
            <div className={s.inputPanel}>

                {/* Initial Deposit */}
                <div className={s.formGroup}>
                    <label className={s.label}>Initial Deposit</label>
                    <div className={s.inputWrapper}>
                        <span className={s.inputPrefix}>$</span>
                        <input
                            type="number"
                            value={initialDeposit === 0 && initialDeposit.toString() === "0" ? 0 : initialDeposit || ''}
                            onChange={(e) => setInitialDeposit(Number(e.target.value))}
                            className={`${s.input} ${s.inputLg} ${s.inputWithPrefix}`}
                            min="0"
                        />
                    </div>
                </div>

                <div className={s.formGrid}>
                    {/* Monthly Contribution */}
                    <div className={s.formGroup}>
                        <label className={s.label}>Monthly Contribution</label>
                        <div className={s.inputWrapper}>
                            <span className={s.inputPrefix}>$</span>
                            <input
                                type="number"
                                value={monthlyContribution === 0 && monthlyContribution.toString() === "0" ? 0 : monthlyContribution || ''}
                                onChange={(e) => setMonthlyContribution(Number(e.target.value))}
                                className={`${s.input} ${s.inputWithPrefix}`}
                                min="0"
                            />
                        </div>
                    </div>

                    {/* Interest Rate */}
                    <div className={s.formGroup}>
                        <label className={s.label}>Estimated Interest Rate</label>
                        <div className={s.inputWrapper}>
                            <input
                                type="number"
                                value={interestRate || ''}
                                onChange={(e) => setInterestRate(Number(e.target.value))}
                                className={`${s.input} ${s.inputWithSuffix}`}
                                step="0.1"
                                min="0"
                            />
                            <span className={s.inputSuffix}>%</span>
                        </div>
                    </div>

                    {/* Years to Grow */}
                    <div className={s.formGroup}>
                        <label className={s.label}>Years to Grow</label>
                        <select
                            value={years}
                            onChange={(e) => setYears(Number(e.target.value))}
                            className={s.select}
                        >
                            <option value={5}>5 Years</option>
                            <option value={10}>10 Years</option>
                            <option value={15}>15 Years</option>
                            <option value={20}>20 Years</option>
                            <option value={25}>25 Years</option>
                            <option value={30}>30 Years</option>
                            <option value={40}>40 Years</option>
                        </select>
                    </div>

                    {/* Compound Frequency */}
                    <div className={s.formGroup}>
                        <label className={s.label}>Compound Frequency</label>
                        <select
                            value={compoundFreq}
                            onChange={(e) => setCompoundFreq(Number(e.target.value))}
                            className={s.select}
                        >
                            <option value={1}>Annually (1/yr)</option>
                            <option value={2}>Semi-Annually (2/yr)</option>
                            <option value={4}>Quarterly (4/yr)</option>
                            <option value={12}>Monthly (12/yr)</option>
                            <option value={365}>Daily (365/yr)</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* Result */}
            <div className={`${s.resultPanel} ${s.resultPanelCyan}`}>
                <div className={s.resultPanelGlow} />
                <h3 className={s.resultTitle}>Estimated Final Balance</h3>

                <p className={`${s.resultHighlight} ${s.resultHighlightGradient}`}>
                    {fmt(finalBalance)}
                </p>
                <p className={s.resultSubtitle}>in {years} years</p>

                <hr className={s.resultDivider} />

                <div className={`${s.resultRow} ${s.resultRowBorder}`}>
                    <span className={s.resultLabel}>Total Principal</span>
                    <span className={s.resultValue}>{fmt(totalContributions)}</span>
                </div>

                <div className={s.resultRow}>
                    <span className={s.resultLabel}>Total Interest Earned</span>
                    <span className={s.resultValueAccent}>+ {fmt(totalInterest)}</span>
                </div>

                <button className={s.actionBtn}>Copy Calculator Results</button>
            </div>
        </div>
    );
}
