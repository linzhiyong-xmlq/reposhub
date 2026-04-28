'use client';

import React, { useState, useEffect } from 'react';
import { Tool } from '../../../lib/tools';
import s from './Calculator.module.css';

interface Props {
    tool?: Tool;
}

export default function MortgageCalculator({ tool }: Props) {
    const [homePrice, setHomePrice] = useState<number>(350000);
    const [downPayment, setDownPayment] = useState<number>(70000);
    const [downPaymentPercent, setDownPaymentPercent] = useState<number>(20);
    const [loanTerm, setLoanTerm] = useState<number>(30);
    const [interestRate, setInterestRate] = useState<number>(6.5);
    const [propertyTax, setPropertyTax] = useState<number>(1.2);
    const [homeInsurance, setHomeInsurance] = useState<number>(1200);

    const [monthlyPI, setMonthlyPI] = useState<number>(0);
    const [monthlyTax, setMonthlyTax] = useState<number>(0);
    const [monthlyInsurance, setMonthlyInsurance] = useState<number>(0);
    const [totalMonthly, setTotalMonthly] = useState<number>(0);

    // Sync down payment
    useEffect(() => {
        setDownPayment(Math.round(homePrice * (downPaymentPercent / 100)));
    }, [homePrice, downPaymentPercent]);

    useEffect(() => {
        const principal = homePrice - downPayment;
        const monthlyRate = interestRate / 100 / 12;
        const numPayments = loanTerm * 12;

        let payment = 0;
        if (principal > 0 && numPayments > 0) {
            if (monthlyRate === 0) {
                payment = principal / numPayments;
            } else {
                const x = Math.pow(1 + monthlyRate, numPayments);
                payment = (principal * x * monthlyRate) / (x - 1);
            }
        }

        const tax = (homePrice * (propertyTax / 100)) / 12;
        const insurance = homeInsurance / 12;

        setMonthlyPI(Number(payment.toFixed(2)));
        setMonthlyTax(Number(tax.toFixed(2)));
        setMonthlyInsurance(Number(insurance.toFixed(2)));
        setTotalMonthly(Number((payment + tax + insurance).toFixed(2)));
    }, [homePrice, downPayment, loanTerm, interestRate, propertyTax, homeInsurance]);

    const fmt = (val: number) =>
        new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val);

    const piPercent = totalMonthly > 0 ? ((monthlyPI / totalMonthly) * 100).toFixed(0) : '0';
    const taxPercent = totalMonthly > 0 ? ((monthlyTax / totalMonthly) * 100).toFixed(0) : '0';
    const insPercent = totalMonthly > 0 ? ((monthlyInsurance / totalMonthly) * 100).toFixed(0) : '0';

    return (
        <div className={s.wrapper}>
            {/* Input */}
            <div className={s.inputPanel}>
                {/* Home Price */}
                <div className={s.formGroup}>
                    <label className={s.label}>Home Price</label>
                    <div className={s.inputWrapper}>
                        <span className={s.inputPrefix}>$</span>
                        <input
                            type="number"
                            value={homePrice || ''}
                            onChange={(e) => setHomePrice(Number(e.target.value))}
                            className={`${s.input} ${s.inputLg} ${s.inputWithPrefix}`}
                            min="0"
                        />
                    </div>
                    <input
                        type="range"
                        min="50000"
                        max="2000000"
                        step="10000"
                        value={homePrice}
                        onChange={(e) => setHomePrice(Number(e.target.value))}
                        className={s.rangeSlider}
                    />
                </div>

                <div className={s.formGrid}>
                    {/* Down Payment */}
                    <div className={s.formGroup}>
                        <label className={s.label}>Down Payment ($)</label>
                        <div className={s.inputWrapper}>
                            <span className={s.inputPrefix}>$</span>
                            <input
                                type="number"
                                value={downPayment || ''}
                                onChange={(e) => {
                                    const v = Number(e.target.value);
                                    setDownPayment(v);
                                    setDownPaymentPercent(homePrice > 0 ? Number(((v / homePrice) * 100).toFixed(1)) : 0);
                                }}
                                className={`${s.input} ${s.inputWithPrefix}`}
                                min="0"
                            />
                        </div>
                    </div>

                    {/* Down Payment % */}
                    <div className={s.formGroup}>
                        <label className={s.label}>Down Payment (%)</label>
                        <div className={s.inputWrapper}>
                            <input
                                type="number"
                                value={downPaymentPercent || ''}
                                onChange={(e) => setDownPaymentPercent(Number(e.target.value))}
                                className={`${s.input} ${s.inputWithSuffix}`}
                                step="0.5"
                                min="0"
                                max="100"
                            />
                            <span className={s.inputSuffix}>%</span>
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
                            <option value={30}>30 Years</option>
                            <option value={20}>20 Years</option>
                            <option value={15}>15 Years</option>
                            <option value={10}>10 Years</option>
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

                    {/* Property Tax */}
                    <div className={s.formGroup}>
                        <label className={s.label}>Property Tax (%/year)</label>
                        <div className={s.inputWrapper}>
                            <input
                                type="number"
                                value={propertyTax || ''}
                                onChange={(e) => setPropertyTax(Number(e.target.value))}
                                className={`${s.input} ${s.inputWithSuffix}`}
                                step="0.1"
                                min="0"
                            />
                            <span className={s.inputSuffix}>%</span>
                        </div>
                    </div>

                    {/* Home Insurance */}
                    <div className={s.formGroup}>
                        <label className={s.label}>Home Insurance ($/year)</label>
                        <div className={s.inputWrapper}>
                            <span className={s.inputPrefix}>$</span>
                            <input
                                type="number"
                                value={homeInsurance || ''}
                                onChange={(e) => setHomeInsurance(Number(e.target.value))}
                                className={`${s.input} ${s.inputWithPrefix}`}
                                min="0"
                                step="100"
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* Result */}
            <div className={s.resultPanel}>
                <div className={s.resultPanelGlow} />
                <h3 className={s.resultTitle}>Est. Monthly Payment</h3>

                <p className={`${s.resultHighlight} ${s.resultHighlightGradient}`}>
                    {fmt(totalMonthly)}
                </p>
                <p className={s.resultSubtitle}>{loanTerm}-year fixed rate</p>

                <hr className={s.resultDivider} />

                {/* Breakdown bar */}
                <div style={{ display: 'flex', height: 8, borderRadius: 4, overflow: 'hidden', marginBottom: '1rem' }}>
                    <div style={{ width: `${piPercent}%`, background: 'var(--primary)', transition: 'width 0.4s ease' }} />
                    <div style={{ width: `${taxPercent}%`, background: 'var(--secondary)', transition: 'width 0.4s ease' }} />
                    <div style={{ width: `${insPercent}%`, background: 'var(--accent)', transition: 'width 0.4s ease' }} />
                </div>

                <div className={`${s.resultRow} ${s.resultRowBorder}`}>
                    <span className={s.resultLabel}>
                        <span style={{ display: 'inline-block', width: 8, height: 8, borderRadius: '50%', background: 'var(--primary)', marginRight: 8 }} />
                        Principal & Interest
                    </span>
                    <span className={s.resultValue}>{fmt(monthlyPI)}</span>
                </div>

                <div className={`${s.resultRow} ${s.resultRowBorder}`}>
                    <span className={s.resultLabel}>
                        <span style={{ display: 'inline-block', width: 8, height: 8, borderRadius: '50%', background: 'var(--secondary)', marginRight: 8 }} />
                        Property Tax
                    </span>
                    <span className={s.resultValue}>{fmt(monthlyTax)}</span>
                </div>

                <div className={s.resultRow}>
                    <span className={s.resultLabel}>
                        <span style={{ display: 'inline-block', width: 8, height: 8, borderRadius: '50%', background: 'var(--accent)', marginRight: 8 }} />
                        Home Insurance
                    </span>
                    <span className={s.resultValue}>{fmt(monthlyInsurance)}</span>
                </div>

                <p className={s.disclaimer}>
                    Estimates only. Actual payments depend on lender terms, PMI, HOA, and other factors.
                </p>
            </div>
        </div>
    );
}
