'use client';

import React, { useState, useEffect } from 'react';
import { Tool } from '../../../lib/tools';
import s from './Calculator.module.css';

interface Props {
    tool?: Tool;
}

export default function LoanCalculator({ tool }: Props) {
    const [amount, setAmount] = useState<number>(50000);
    const [rate, setRate] = useState<number>(6.5);
    const [years, setYears] = useState<number>(5);

    const [monthlyPayment, setMonthlyPayment] = useState<number>(0);
    const [totalInterest, setTotalInterest] = useState<number>(0);
    const [totalPayment, setTotalPayment] = useState<number>(0);

    useEffect(() => {
        const principal = amount;
        const monthlyRate = rate / 100 / 12;
        const numPayments = years * 12;

        if (principal <= 0 || numPayments <= 0) {
            setMonthlyPayment(0);
            setTotalInterest(0);
            setTotalPayment(0);
            return;
        }

        let monthly = 0;
        if (monthlyRate === 0) {
            monthly = principal / numPayments;
        } else {
            const x = Math.pow(1 + monthlyRate, numPayments);
            monthly = (principal * x * monthlyRate) / (x - 1);
        }

        const total = monthly * numPayments;
        setMonthlyPayment(Number(monthly.toFixed(2)));
        setTotalPayment(Number(total.toFixed(2)));
        setTotalInterest(Number((total - principal).toFixed(2)));
    }, [amount, rate, years]);

    const fmt = (val: number) =>
        new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val);

    return (
        <div className={s.wrapper}>
            {/* Input */}
            <div className={s.inputPanel}>
                {/* Loan Amount */}
                <div className={s.formGroup}>
                    <label className={s.label}>Loan Amount</label>
                    <div className={s.inputWrapper}>
                        <span className={s.inputPrefix}>$</span>
                        <input
                            type="number"
                            value={amount || ''}
                            onChange={(e) => setAmount(Number(e.target.value))}
                            className={`${s.input} ${s.inputLg} ${s.inputWithPrefix}`}
                            min="0"
                        />
                    </div>
                    <input
                        type="range"
                        min="1000"
                        max="500000"
                        step="1000"
                        value={amount}
                        onChange={(e) => setAmount(Number(e.target.value))}
                        className={s.rangeSlider}
                    />
                </div>

                <div className={s.formGrid}>
                    {/* Interest Rate */}
                    <div className={s.formGroup}>
                        <label className={s.label}>Interest Rate</label>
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

                    {/* Loan Term */}
                    <div className={s.formGroup}>
                        <label className={s.label}>Loan Term</label>
                        <select
                            value={years}
                            onChange={(e) => setYears(Number(e.target.value))}
                            className={s.select}
                        >
                            <option value={1}>1 Year</option>
                            <option value={2}>2 Years</option>
                            <option value={3}>3 Years</option>
                            <option value={5}>5 Years</option>
                            <option value={7}>7 Years</option>
                            <option value={10}>10 Years</option>
                            <option value={15}>15 Years</option>
                            <option value={20}>20 Years</option>
                            <option value={30}>30 Years</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* Result */}
            <div className={s.resultPanel}>
                <div className={s.resultPanelGlow} />
                <h3 className={s.resultTitle}>Monthly Payment</h3>

                <p className={`${s.resultHighlight} ${s.resultHighlightGradient}`}>
                    {fmt(monthlyPayment)}
                </p>
                <p className={s.resultSubtitle}>for {years * 12} months</p>

                <hr className={s.resultDivider} />

                <div className={`${s.resultRow} ${s.resultRowBorder}`}>
                    <span className={s.resultLabel}>Loan Amount</span>
                    <span className={s.resultValue}>{fmt(amount)}</span>
                </div>

                <div className={`${s.resultRow} ${s.resultRowBorder}`}>
                    <span className={s.resultLabel}>Total Interest</span>
                    <span className={s.resultValue}>{fmt(totalInterest)}</span>
                </div>

                <div className={s.resultTotalRow}>
                    <span className={s.resultTotalLabel}>Total Payment</span>
                    <span className={s.resultTotalValue}>{fmt(totalPayment)}</span>
                </div>

                <p className={s.disclaimer}>
                    This calculator provides general estimates. Actual rates may vary by lender.
                </p>
            </div>
        </div>
    );
}
