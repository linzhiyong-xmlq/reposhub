'use client';

import React, { useState, useEffect } from 'react';
import { Tool } from '../../../lib/tools';
import s from './Calculator.module.css';

interface Props {
    tool?: Tool;
}

export default function AutoLoanCalculator({ tool }: Props) {
    const [carPrice, setCarPrice] = useState<number>(35000);
    const [downPayment, setDownPayment] = useState<number>(5000);
    const [tradeInValue, setTradeInValue] = useState<number>(0);
    const [loanTerm, setLoanTerm] = useState<number>(60);
    const [interestRate, setInterestRate] = useState<number>(5.5);
    const [salesTaxRate, setSalesTaxRate] = useState<number>(8.0);
    const [fees, setFees] = useState<number>(1000);

    const [totalLoanAmount, setTotalLoanAmount] = useState<number>(0);
    const [monthlyPayment, setMonthlyPayment] = useState<number>(0);
    const [totalInterest, setTotalInterest] = useState<number>(0);
    const [salesTaxAmount, setSalesTaxAmount] = useState<number>(0);
    const [totalCost, setTotalCost] = useState<number>(0);

    useEffect(() => {
        const taxableAmount = Math.max(0, carPrice - tradeInValue);
        const tax = taxableAmount * (salesTaxRate / 100);
        const principal = carPrice + tax + fees - downPayment - tradeInValue;
        const monthlyRate = interestRate / 100 / 12;

        let monthly = 0;
        if (principal > 0 && loanTerm > 0) {
            if (monthlyRate === 0) {
                monthly = principal / loanTerm;
            } else {
                const x = Math.pow(1 + monthlyRate, loanTerm);
                monthly = (principal * x * monthlyRate) / (x - 1);
            }
        }

        const totalPaid = monthly * loanTerm;
        const interest = totalPaid > principal ? totalPaid - principal : 0;

        setSalesTaxAmount(Number(tax.toFixed(2)));
        setTotalLoanAmount(Math.max(0, Number(principal.toFixed(2))));
        setMonthlyPayment(Number(monthly.toFixed(2)));
        setTotalInterest(Number(interest.toFixed(2)));
        setTotalCost(Number((carPrice + tax + fees + interest).toFixed(2)));
    }, [carPrice, downPayment, tradeInValue, loanTerm, interestRate, salesTaxRate, fees]);

    const fmt = (val: number) =>
        new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val);

    return (
        <div className={s.wrapper}>
            {/* Input */}
            <div className={s.inputPanel}>
                {/* Car Price */}
                <div className={s.formGroup}>
                    <label className={s.label}>Car Price</label>
                    <div className={s.inputWrapper}>
                        <span className={s.inputPrefix}>$</span>
                        <input
                            type="number"
                            value={carPrice || ''}
                            onChange={(e) => setCarPrice(Number(e.target.value))}
                            className={`${s.input} ${s.inputLg} ${s.inputWithPrefix}`}
                            min="0"
                        />
                    </div>
                    <input
                        type="range"
                        min="5000"
                        max="200000"
                        step="1000"
                        value={carPrice}
                        onChange={(e) => setCarPrice(Number(e.target.value))}
                        className={s.rangeSlider}
                    />
                </div>

                <div className={s.formGrid}>
                    {/* Down Payment */}
                    <div className={s.formGroup}>
                        <label className={s.label}>Cash Down Payment</label>
                        <div className={s.inputWrapper}>
                            <span className={s.inputPrefix}>$</span>
                            <input
                                type="number"
                                value={downPayment || ''}
                                onChange={(e) => setDownPayment(Number(e.target.value))}
                                className={`${s.input} ${s.inputWithPrefix}`}
                                min="0"
                            />
                        </div>
                    </div>

                    {/* Trade-in */}
                    <div className={s.formGroup}>
                        <label className={s.label}>Trade-in Value</label>
                        <div className={s.inputWrapper}>
                            <span className={s.inputPrefix}>$</span>
                            <input
                                type="number"
                                value={tradeInValue || ''}
                                onChange={(e) => setTradeInValue(Number(e.target.value))}
                                className={`${s.input} ${s.inputWithPrefix}`}
                                min="0"
                            />
                        </div>
                    </div>

                    {/* Loan Term */}
                    <div className={s.formGroup}>
                        <label className={s.label}>Loan Term</label>
                        <select
                            value={loanTerm}
                            onChange={(e) => setLoanTerm(Number(e.target.value))}
                            className={s.select}
                        >
                            <option value={24}>24 Mo. (2 Yrs)</option>
                            <option value={36}>36 Mo. (3 Yrs)</option>
                            <option value={48}>48 Mo. (4 Yrs)</option>
                            <option value={60}>60 Mo. (5 Yrs)</option>
                            <option value={72}>72 Mo. (6 Yrs)</option>
                            <option value={84}>84 Mo. (7 Yrs)</option>
                        </select>
                    </div>

                    {/* Interest Rate */}
                    <div className={s.formGroup}>
                        <label className={s.label}>Interest Rate</label>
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

                    {/* Sales Tax */}
                    <div className={s.formGroup}>
                        <label className={s.label}>Sales Tax Rate</label>
                        <div className={s.inputWrapper}>
                            <input
                                type="number"
                                value={salesTaxRate || ''}
                                onChange={(e) => setSalesTaxRate(Number(e.target.value))}
                                className={`${s.input} ${s.inputWithSuffix}`}
                                step="0.1"
                                min="0"
                            />
                            <span className={s.inputSuffix}>%</span>
                        </div>
                    </div>

                    {/* Fees */}
                    <div className={s.formGroup}>
                        <label className={s.label}>Dealer / Title Fees</label>
                        <div className={s.inputWrapper}>
                            <span className={s.inputPrefix}>$</span>
                            <input
                                type="number"
                                value={fees || ''}
                                onChange={(e) => setFees(Number(e.target.value))}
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
                <h3 className={s.resultTitle}>Est. Monthly Payment</h3>

                <p className={`${s.resultHighlight} ${s.resultHighlightGradient}`}>
                    {fmt(monthlyPayment)}
                </p>
                <p className={s.resultSubtitle}>for {loanTerm} months</p>

                <hr className={s.resultDivider} />

                <div className={`${s.resultRow} ${s.resultRowBorder}`}>
                    <span className={s.resultLabel}>Total Loan Amount</span>
                    <span className={s.resultValue}>{fmt(totalLoanAmount)}</span>
                </div>

                <div className={`${s.resultRow} ${s.resultRowBorder}`}>
                    <span className={s.resultLabel}>Total Interest</span>
                    <span className={s.resultValue}>{fmt(totalInterest)}</span>
                </div>

                <div className={`${s.resultRow} ${s.resultRowBorder}`}>
                    <span className={s.resultLabel}>Estimated Sales Tax</span>
                    <span className={s.resultValue}>{fmt(salesTaxAmount)}</span>
                </div>

                <div className={s.resultTotalRow}>
                    <span className={s.resultTotalLabel}>Total Out-of-Pocket</span>
                    <span className={s.resultTotalValue}>{fmt(totalCost)}</span>
                </div>

                <p className={s.disclaimer}>
                    This calculator provides general estimates. Final rates and taxes may vary by state and lender.
                </p>
            </div>
        </div>
    );
}
