'use client';

import React, { useState, useEffect } from 'react';
import { Tool } from '../../../lib/tools';
import s from './Calculator.module.css';

interface Props {
    tool?: Tool;
}

export default function PersonalLoanCalculator({ tool }: Props) {
    const [amount, setAmount] = useState<number>(15000);
    const [rate, setRate] = useState<number>(8.5);
    const [months, setMonths] = useState<number>(36);
    const [originationFeePercent, setOriginationFeePercent] = useState<number>(2.0);

    const [monthlyPayment, setMonthlyPayment] = useState<number>(0);
    const [totalInterest, setTotalInterest] = useState<number>(0);
    const [originationFee, setOriginationFee] = useState<number>(0);
    const [totalPayment, setTotalPayment] = useState<number>(0);
    const [apr, setApr] = useState<number>(0);

    useEffect(() => {
        const principal = amount;
        const monthlyRate = rate / 100 / 12;
        const fee = principal * (originationFeePercent / 100);
        setOriginationFee(Number(fee.toFixed(2)));

        if (principal <= 0 || months <= 0) {
            setMonthlyPayment(0);
            setTotalInterest(0);
            setTotalPayment(0);
            setApr(0);
            return;
        }

        let monthly = 0;
        if (monthlyRate === 0) {
            monthly = principal / months;
        } else {
            const x = Math.pow(1 + monthlyRate, months);
            monthly = (principal * x * monthlyRate) / (x - 1);
        }

        const total = monthly * months;
        const interest = total - principal;
        const aprEstimate = rate + (fee / principal) * (12 / months) * 100;

        setMonthlyPayment(Number(monthly.toFixed(2)));
        setTotalPayment(Number(total.toFixed(2)));
        setTotalInterest(Number(interest.toFixed(2)));
        setApr(Number(aprEstimate.toFixed(2)));
    }, [amount, rate, months, originationFeePercent]);

    const fmt = (val: number) =>
        new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val);

    return (
        <div className={`${s.wrapper} ${s.wrapperCompact}`}>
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
                        max="100000"
                        step="1000"
                        value={amount}
                        onChange={(e) => setAmount(Number(e.target.value))}
                        className={s.rangeSlider}
                    />
                </div>

                <div className={s.formGrid}>
                    {/* Term */}
                    <div className={s.formGroup}>
                        <label className={s.label}>Term</label>
                        <select
                            value={months}
                            onChange={(e) => setMonths(Number(e.target.value))}
                            className={s.select}
                        >
                            <option value={12}>12 Mo. (1 Yr)</option>
                            <option value={24}>24 Mo. (2 Yrs)</option>
                            <option value={36}>36 Mo. (3 Yrs)</option>
                            <option value={48}>48 Mo. (4 Yrs)</option>
                            <option value={60}>60 Mo. (5 Yrs)</option>
                            <option value={72}>72 Mo. (6 Yrs)</option>
                        </select>
                    </div>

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
                </div>

                {/* Origination Fee */}
                <div className={s.formGroup}>
                    <label className={s.label}>
                        Origination Fee
                        <span className={s.labelHint}>(usually deducted from funds)</span>
                    </label>
                    <div className={s.inputWrapper}>
                        <input
                            type="number"
                            value={originationFeePercent || ''}
                            onChange={(e) => setOriginationFeePercent(Number(e.target.value))}
                            className={`${s.input} ${s.inputWithSuffix}`}
                            step="0.1"
                            min="0"
                        />
                        <span className={s.inputSuffix}>%</span>
                    </div>
                </div>
            </div>

            {/* Result */}
            <div className={`${s.resultPanel} ${s.resultPanelEmerald}`}>
                <div className={s.resultPanelGlow} />
                <h3 className={s.resultTitle}>Monthly Payment</h3>

                <p className={`${s.resultHighlight} ${s.resultHighlightGradient}`}>
                    {fmt(monthlyPayment)}
                </p>
                <span className={s.resultTag}>Estimated APR: {apr}%</span>

                <hr className={s.resultDivider} />

                <div className={`${s.resultRow} ${s.resultRowBorder}`}>
                    <span className={s.resultLabel}>Actual Funds Received</span>
                    <span className={s.resultValue}>{fmt(amount - originationFee)}</span>
                </div>

                <div className={`${s.resultRow} ${s.resultRowBorder}`}>
                    <span className={s.resultLabel}>Origination Fee</span>
                    <span className={s.resultValue}>{fmt(originationFee)}</span>
                </div>

                <div className={`${s.resultRow} ${s.resultRowBorder}`}>
                    <span className={s.resultLabel}>Total Interest Paid</span>
                    <span className={s.resultValue}>{fmt(totalInterest)}</span>
                </div>

                <div className={s.resultTotalRow}>
                    <span className={s.resultTotalLabel}>Total over {months} mo.</span>
                    <span className={s.resultTotalValue}>{fmt(totalPayment)}</span>
                </div>

                <button className={s.actionBtn}>Check Rates</button>
                <p className={s.disclaimer}>
                    Personal loans often charge origination fees deducted from loan proceeds. Your final rate and terms depend on credit quality.
                </p>
            </div>
        </div>
    );
}
