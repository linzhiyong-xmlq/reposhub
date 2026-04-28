'use client';

import React, { useState, useEffect } from 'react';
import { Tool } from '../../../lib/tools';
import s from './Calculator.module.css';

interface Props {
    tool?: Tool;
}

export default function APRCalculator({ tool }: Props) {
    const [loanAmount, setLoanAmount] = useState<number>(100000);
    const [interestRate, setInterestRate] = useState<number>(6.0);
    const [loanTerm, setLoanTerm] = useState<number>(30); // years
    const [fees, setFees] = useState<number>(2500);

    const [apr, setApr] = useState<number>(0);
    const [monthlyPayment, setMonthlyPayment] = useState<number>(0);
    const [totalInterest, setTotalInterest] = useState<number>(0);

    // Root finding function for Annual Percentage Rate (Iterative calculation)
    const calculateAPR = (principal: number, pmt: number, months: number): number => {
        if (principal <= 0 || pmt <= 0 || months <= 0) return 0;

        let guess = 0.05 / 12; // Start guess at 5% annual
        let iterations = 0;
        let diff = Number.MAX_VALUE;
        const maxIterations = 100;

        while (Math.abs(diff) > 0.00001 && iterations < maxIterations) {
            let presentValue = 0;
            // derivative of PV
            let derivative = 0;

            if (guess === 0) {
                presentValue = pmt * months;
                derivative = -pmt * months * (months + 1) / 2;
            } else {
                const x = Math.pow(1 + guess, -months);
                presentValue = pmt * ((1 - x) / guess);
                derivative = pmt * ((-months * Math.pow(1 + guess, -months - 1) * guess - (1 - x)) / (guess * guess));
            }

            diff = presentValue - principal;
            if (derivative !== 0) {
                guess = guess - diff / derivative;
            } else {
                break;
            }
            iterations++;
        }

        return guess * 12 * 100;
    };

    useEffect(() => {
        if (loanAmount <= 0) {
            setApr(0);
            setMonthlyPayment(0);
            setTotalInterest(0);
            return;
        }

        const months = loanTerm * 12;
        const monthlyRate = interestRate / 100 / 12;

        let pmt = 0;
        if (months > 0) {
            if (monthlyRate === 0) {
                pmt = loanAmount / months;
            } else {
                const x = Math.pow(1 + monthlyRate, months);
                pmt = (loanAmount * x * monthlyRate) / (x - 1);
            }
        }

        // True principal received is the loan amount minus the prepaid fees
        const actualPrincipal = loanAmount - fees;

        const calculatedAPR = calculateAPR(actualPrincipal, pmt, months);

        setMonthlyPayment(Number(pmt.toFixed(2)));
        setApr(Number(calculatedAPR.toFixed(3)));
        setTotalInterest(Number(((pmt * months) - loanAmount).toFixed(2)));

    }, [loanAmount, interestRate, loanTerm, fees]);

    const fmt = (val: number) =>
        new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val);

    return (
        <div className={`${s.wrapper} ${s.wrapperCompact}`}>
            {/* Input */}
            <div className={s.inputPanel}>

                <div className={s.formGrid}>
                    {/* Loan Amount */}
                    <div className={s.formGroup}>
                        <label className={s.label}>Initial Loan Amount</label>
                        <div className={s.inputWrapper}>
                            <span className={s.inputPrefix}>$</span>
                            <input
                                type="number"
                                value={loanAmount === 0 && loanAmount.toString() === "0" ? 0 : loanAmount || ''}
                                onChange={(e) => setLoanAmount(Number(e.target.value))}
                                className={`${s.input} ${s.inputLg} ${s.inputWithPrefix}`}
                                min="0"
                            />
                        </div>
                    </div>

                    {/* Fees */}
                    <div className={s.formGroup}>
                        <label className={s.label}>Upfront Fees / Costs</label>
                        <div className={s.inputWrapper}>
                            <span className={s.inputPrefix}>$</span>
                            <input
                                type="number"
                                value={fees === 0 && fees.toString() === "0" ? 0 : fees || ''}
                                onChange={(e) => setFees(Number(e.target.value))}
                                className={`${s.input} ${s.inputLg} ${s.inputWithPrefix}`}
                                min="0"
                            />
                        </div>
                    </div>

                    <div className={s.fullWidth}>
                        <hr className={s.resultDivider} style={{ borderColor: 'var(--border-color)', margin: '0.5rem 0' }} />
                    </div>

                    {/* Interest Rate */}
                    <div className={s.formGroup}>
                        <label className={s.label}>Stated Interest Rate</label>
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

                    {/* Term */}
                    <div className={s.formGroup}>
                        <label className={s.label}>Loan Term</label>
                        <select
                            value={loanTerm}
                            onChange={(e) => setLoanTerm(Number(e.target.value))}
                            className={s.select}
                        >
                            <option value={5}>5 Years (60 mo)</option>
                            <option value={10}>10 Years (120 mo)</option>
                            <option value={15}>15 Years (180 mo)</option>
                            <option value={20}>20 Years (240 mo)</option>
                            <option value={30}>30 Years (360 mo)</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* Result */}
            <div className={`${s.resultPanel} ${s.resultPanelViolet}`}>
                <div className={s.resultPanelGlow} />
                <h3 className={s.resultTitle}>True Cost of Borrowing</h3>

                <p className={`${s.resultHighlight} ${s.resultHighlightGradient}`}>
                    {apr}% APR
                </p>
                <p className={s.resultSubtitle}>Annual Percentage Rate</p>

                <hr className={s.resultDivider} />

                <div className={`${s.resultRow} ${s.resultRowBorder}`}>
                    <span className={s.resultLabel}>Actual Monthly Payment</span>
                    <span className={s.resultValue}>{fmt(monthlyPayment)}</span>
                </div>

                <div className={s.resultRow}>
                    <span className={s.resultTotalLabel}>Stated Interest Rate</span>
                    <span className={s.resultTotalValue} style={{ fontSize: '1.25rem', color: 'var(--text-muted)' }}>
                        {interestRate}%
                    </span>
                </div>

                <p className={s.disclaimer} style={{ marginTop: '1.5rem' }}>
                    APR combines your interest rate with added fees to show the true yearly cost of borrowing.
                </p>
            </div>
        </div>
    );
}
