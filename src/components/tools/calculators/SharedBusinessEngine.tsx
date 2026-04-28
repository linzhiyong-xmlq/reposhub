'use client';

import React, { useState, useEffect } from 'react';
import { Tool } from '../../../lib/tools';
import s from './Calculator.module.css';

interface Props {
    tool?: Tool;
}

export default function SharedBusinessEngine({ tool }: Props) {
    const slug = tool?.slug || 'discount-calculator';
    const toolTitle = tool?.name || 'Business Calculator';

    // States for Discount
    const [originalPrice, setOriginalPrice] = useState<number>(100);
    const [discountPercent, setDiscountPercent] = useState<number>(20);

    // States for Salary
    const [salaryRate, setSalaryRate] = useState<number>(50000);
    const [salaryType, setSalaryType] = useState<string>('year'); // hour, week, month, year

    // States for Net Present Value (NPV)
    const [initialInvestment, setInitialInvestment] = useState<number>(10000);
    const [discountRate, setNPVDiscountRate] = useState<number>(10);
    const [cashFlows, setCashFlows] = useState<string>('3000, 4200, 5000, 6000'); // comma separated

    // States for CAGR
    const [beginningValue, setBeginningValue] = useState<number>(10000);
    const [endingValue, setEndingValue] = useState<number>(15000);
    const [years, setYears] = useState<number>(3);

    const [result, setResult] = useState<string | null>(null);
    const [resultLabel, setResultLabel] = useState<string>('Result');
    const [subResult, setSubResult] = useState<string | null>(null);

    const isDiscount = slug.includes('discount');
    const isSalary = slug.includes('salary');
    const isNpv = slug.includes('net-present-value') || slug.includes('npv');
    const isCagr = slug.includes('cagr');

    useEffect(() => {
        calculate();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [originalPrice, discountPercent, salaryRate, salaryType, initialInvestment, discountRate, cashFlows, beginningValue, endingValue, years, slug]);

    const calculate = () => {
        try {
            if (isDiscount) {
                const saved = originalPrice * (discountPercent / 100);
                const finalPrice = originalPrice - saved;
                setResult('$' + finalPrice.toFixed(2));
                setResultLabel('Final Price');
                setSubResult(`You saved: $${saved.toFixed(2)}`);
            }
            else if (isSalary) {
                let hourly = 0, weekly = 0, monthly = 0, yearly = 0;
                // Assuming 40 hrs/week, 52 weeks/year
                if (salaryType === 'hour') {
                    hourly = salaryRate;
                    weekly = hourly * 40;
                    yearly = weekly * 52;
                    monthly = yearly / 12;
                } else if (salaryType === 'week') {
                    weekly = salaryRate;
                    hourly = weekly / 40;
                    yearly = weekly * 52;
                    monthly = yearly / 12;
                } else if (salaryType === 'month') {
                    monthly = salaryRate;
                    yearly = monthly * 12;
                    weekly = yearly / 52;
                    hourly = weekly / 40;
                } else {
                    yearly = salaryRate;
                    monthly = yearly / 12;
                    weekly = yearly / 52;
                    hourly = weekly / 40;
                }

                setResult('$' + yearly.toLocaleString(undefined, { maximumFractionDigits: 0 }));
                setResultLabel('Yearly Salary');
                setSubResult(`Monthly: $${monthly.toLocaleString(undefined, { maximumFractionDigits: 0 })}\nHourly: $${hourly.toFixed(2)}`);
            }
            else if (isNpv) {
                const rate = discountRate / 100;
                const flows = cashFlows.split(',').map(v => parseFloat(v.trim())).filter(v => !isNaN(v));

                let npv = -initialInvestment;
                for (let i = 0; i < flows.length; i++) {
                    npv += flows[i] / Math.pow(1 + rate, i + 1);
                }

                setResult('$' + npv.toFixed(2));
                setResultLabel('Net Present Value (NPV)');

                if (npv > 0) setSubResult('Positive NPV generally indicates a good investment.');
                else setSubResult('Negative NPV generally indicates a poor investment.');
            }
            else if (isCagr) {
                if (beginningValue <= 0 || years <= 0) {
                    setResult('Invalid Input');
                    setSubResult(null);
                    return;
                }
                const cagr = (Math.pow((endingValue / beginningValue), (1 / years)) - 1) * 100;
                setResult(cagr.toFixed(2) + '%');
                setResultLabel('CAGR');
                setSubResult(`Compound Annual Growth Rate over ${years} years.`);
            }
        } catch (e) {
            setResult('Calculation Error');
        }
    };

    return (
        <div className={s.container}>
            <div className={`${s.wrapper} ${s.wrapperCompact}`} style={{ padding: 0, margin: '0 auto', gap: '3rem' }}>
                <div className={s.inputPanel}>
                    <div className={s.formGrid}>
                        {isDiscount && (
                            <>
                                <div className={s.formGroup}>
                                    <label className={s.label}>Original Price ($)</label>
                                    <input
                                        type="number" className={s.input}
                                        value={originalPrice} onChange={(e) => setOriginalPrice(Number(e.target.value))}
                                        min="0"
                                    />
                                </div>
                                <div className={s.formGroup}>
                                    <label className={s.label}>Discount (%)</label>
                                    <input
                                        type="number" className={s.input}
                                        value={discountPercent} onChange={(e) => setDiscountPercent(Number(e.target.value))}
                                        min="0" max="100"
                                    />
                                </div>
                            </>
                        )}

                        {isSalary && (
                            <>
                                <div className={s.formGroup}>
                                    <label className={s.label}>Salary Amount ($)</label>
                                    <input
                                        type="number" className={s.input}
                                        value={salaryRate} onChange={(e) => setSalaryRate(Number(e.target.value))}
                                        min="0"
                                    />
                                </div>
                                <div className={s.formGroup}>
                                    <label className={s.label}>Per</label>
                                    <select className={s.select} value={salaryType} onChange={(e) => setSalaryType(e.target.value)}>
                                        <option value="hour">Hour</option>
                                        <option value="week">Week</option>
                                        <option value="month">Month</option>
                                        <option value="year">Year</option>
                                    </select>
                                </div>
                            </>
                        )}

                        {isNpv && (
                            <>
                                <div className={s.formGroup}>
                                    <label className={s.label}>Initial Investment ($)</label>
                                    <input
                                        type="number" className={s.input}
                                        value={initialInvestment} onChange={(e) => setInitialInvestment(Number(e.target.value))}
                                    />
                                </div>
                                <div className={s.formGroup}>
                                    <label className={s.label}>Discount Rate (%)</label>
                                    <input
                                        type="number" className={s.input}
                                        value={discountRate} onChange={(e) => setNPVDiscountRate(Number(e.target.value))}
                                    />
                                </div>
                                <div className={s.formGroup}>
                                    <label className={s.label}>Cash Flows (comma separated $)</label>
                                    <input
                                        type="text" className={s.input}
                                        value={cashFlows} onChange={(e) => setCashFlows(e.target.value)}
                                    />
                                </div>
                            </>
                        )}

                        {isCagr && (
                            <>
                                <div className={s.formGroup}>
                                    <label className={s.label}>Beginning Value ($)</label>
                                    <input
                                        type="number" className={s.input}
                                        value={beginningValue} onChange={(e) => setBeginningValue(Number(e.target.value))}
                                    />
                                </div>
                                <div className={s.formGroup}>
                                    <label className={s.label}>Ending Value ($)</label>
                                    <input
                                        type="number" className={s.input}
                                        value={endingValue} onChange={(e) => setEndingValue(Number(e.target.value))}
                                    />
                                </div>
                                <div className={s.formGroup}>
                                    <label className={s.label}>Number of Years</label>
                                    <input
                                        type="number" className={s.input}
                                        value={years} onChange={(e) => setYears(Number(e.target.value))}
                                    />
                                </div>
                            </>
                        )}
                    </div>
                </div>

                <div className={`${s.resultPanel} ${s.resultPanelGold}`}>
                    <div className={s.resultPanelGlow}></div>
                    <div className={s.resultTitle}>{resultLabel}</div>

                    <div className={`${s.resultHighlight} ${s.resultHighlightGradient}`}>
                        {result || '...'}
                    </div>

                    {subResult && (
                        <div style={{ marginTop: '1rem', whiteSpace: 'pre-line', color: 'var(--text-muted)' }}>
                            {subResult}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
