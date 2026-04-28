'use client';

import React, { useState, useEffect } from 'react';
import { Tool } from '../../../lib/tools';
import s from './Calculator.module.css';

interface Props {
    tool?: Tool;
}

export default function APYCalculator({ tool }: Props) {
    const [interestRate, setInterestRate] = useState<number>(5.0);
    const [compoundFreq, setCompoundFreq] = useState<number>(12); // monthly
    const [depositAmount, setDepositAmount] = useState<number>(10000);

    const [apy, setApy] = useState<number>(0);
    const [earnedInterest, setEarnedInterest] = useState<number>(0);
    const [finalBalance, setFinalBalance] = useState<number>(0);

    useEffect(() => {
        if (interestRate < 0) {
            setApy(0);
            setEarnedInterest(0);
            setFinalBalance(0);
            return;
        }

        const r = interestRate / 100;
        const n = compoundFreq;

        // APY Formula: (1 + r/n)^n - 1
        let apyValue = 0;
        if (n > 0) {
            apyValue = (Math.pow(1 + r / n, n) - 1) * 100;
        }

        setApy(Number(apyValue.toFixed(3)));

        // If user provided a deposit amount, show 1-year earnings
        if (depositAmount > 0) {
            const earned = depositAmount * (apyValue / 100);
            setEarnedInterest(Number(earned.toFixed(2)));
            setFinalBalance(Number((depositAmount + earned).toFixed(2)));
        } else {
            setEarnedInterest(0);
            setFinalBalance(0);
        }

    }, [interestRate, compoundFreq, depositAmount]);

    const fmt = (val: number) =>
        new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val);

    return (
        <div className={`${s.wrapper} ${s.wrapperCompact}`}>
            {/* Input */}
            <div className={s.inputPanel}>

                <div className={s.formGrid}>
                    {/* Interest Rate */}
                    <div className={s.formGroup}>
                        <label className={s.label}>Stated Interest Rate</label>
                        <div className={s.inputWrapper}>
                            <input
                                type="number"
                                value={interestRate || ''}
                                onChange={(e) => setInterestRate(Number(e.target.value))}
                                className={`${s.input} ${s.inputLg} ${s.inputWithSuffix}`}
                                step="0.1"
                                min="0"
                            />
                            <span className={s.inputSuffix}>%</span>
                        </div>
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

                    <div className={s.fullWidth}>
                        <hr className={s.resultDivider} style={{ borderColor: 'var(--border-color)', margin: '0.5rem 0' }} />
                        <h4 style={{ fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-muted)', marginBottom: '1rem' }}>
                            Optional: Calculate Earnings
                        </h4>
                    </div>

                    {/* Deposit Amount */}
                    <div className={s.formGroup}>
                        <label className={s.label}>Deposit Amount</label>
                        <div className={s.inputWrapper}>
                            <span className={s.inputPrefix}>$</span>
                            <input
                                type="number"
                                value={depositAmount === 0 && depositAmount.toString() === "0" ? 0 : depositAmount || ''}
                                onChange={(e) => setDepositAmount(Number(e.target.value))}
                                className={`${s.input} ${s.inputWithPrefix}`}
                                min="0"
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* Result */}
            <div className={`${s.resultPanel} ${s.resultPanelCyan}`}>
                <div className={s.resultPanelGlow} />
                <h3 className={s.resultTitle}>True Yield Value</h3>

                <p className={`${s.resultHighlight} ${s.resultHighlightGradient}`}>
                    {apy}% APY
                </p>
                <p className={s.resultSubtitle}>Annual Percentage Yield</p>

                <hr className={s.resultDivider} />

                <div className={`${s.resultRow} ${s.resultRowBorder}`}>
                    <span className={s.resultLabel}>1-Year Interest Earned</span>
                    <span className={s.resultValueAccent}>+ {fmt(earnedInterest)}</span>
                </div>

                <div className={s.resultRow}>
                    <span className={s.resultTotalLabel}>1-Year Final Balance</span>
                    <span className={s.resultTotalValue} style={{ fontSize: '1.25rem', color: 'var(--foreground)' }}>
                        {fmt(finalBalance)}
                    </span>
                </div>

                <p className={s.disclaimer} style={{ marginTop: '1.5rem' }}>
                    APY factors in compound interest to show the actual rate of return earned in a year.
                </p>
            </div>
        </div>
    );
}
