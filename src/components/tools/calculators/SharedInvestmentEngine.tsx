'use client';

import React, { useState, useEffect } from 'react';
import { Tool } from '../../../lib/tools';
import s from './Calculator.module.css';

interface Props {
    tool?: Tool;
}

export default function SharedInvestmentEngine({ tool }: Props) {
    const slug = tool?.slug || 'amortization-calculator';
    const toolTitle = tool?.name || 'Investment Matrix Engine';

    // Form states
    const [principal, setPrincipal] = useState<number>(10000);
    const [rate, setRate] = useState<number>(5.0); // %
    const [term, setTerm] = useState<number>(5); // years
    const [salvage, setSalvage] = useState<number>(2000); // depreciation
    const [inflation, setInflation] = useState<number>(2.0); // %
    const [taxRate, setTaxRate] = useState<number>(0);
    const [couponRate, setCouponRate] = useState<number>(4.0); // bond

    // Output states
    const [result, setResult] = useState<string>('');
    const [resultLabel, setResultLabel] = useState<string>('Result');
    const [subResult, setSubResult] = useState<string>('');

    // Feature Flags
    const isAmortization = slug.includes('amortization') || slug.includes('mortgage') || slug.includes('loan');
    const isDepreciation = slug.includes('depreciation');
    const isBond = slug.includes('bond') || slug.includes('yield');
    const isRetirement = slug.includes('retirement') || slug.includes('pension');
    const isIrrNpv = slug.includes('irr') || slug.includes('npv') || slug.includes('cagr');

    useEffect(() => {
        calculateMatrix();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [principal, rate, term, salvage, inflation, taxRate, couponRate, slug]);

    const calculateMatrix = () => {
        try {
            if (isAmortization) {
                // Monthly payment formula
                const r = rate / 100 / 12;
                const n = term * 12;
                if (r === 0) {
                    setResult('$' + (principal / n).toFixed(2));
                    setResultLabel('Monthly Installment');
                    setSubResult(`Total Paid: $${principal}\nTotal Interest: $0.00`);
                    return;
                }
                const pmt = (principal * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
                const totalPaid = pmt * n;
                const totalInterest = totalPaid - principal;

                setResult('$' + pmt.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
                setResultLabel('Monthly Payment');
                setSubResult(`Total Paid Over ${term} Years: $${totalPaid.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}\nTotal Interest: $${totalInterest.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`);
            }
            else if (isDepreciation) {
                // Straight Line vs Double Declining
                const dable = principal - salvage;
                if (term <= 0) return;
                const sl = dable / term; // per year
                const ddbRate = 2 / term;
                const firstYrDDB = principal * ddbRate;

                setResult('$' + sl.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
                setResultLabel('Straight-Line Depreciation (per yr)');
                setSubResult(`Total Depreciable Base: $${dable.toLocaleString()}\nDouble-Declining 1st Yr: $${firstYrDDB.toLocaleString()}`);
            }
            else if (isBond) {
                if (slug.includes('yield')) {
                    // Current Yield = Annual Coupon / Current Price
                    // 'principal' as current price, 'salvage' as par value
                    const annualCoupon = salvage * (couponRate / 100);
                    const currentYield = (annualCoupon / principal) * 100;
                    setResult(`${currentYield.toFixed(2)}%`);
                    setResultLabel('Current Yield');
                    setSubResult(`Annual Coupon Payment: $${annualCoupon.toFixed(2)}`);
                } else {
                    // Bond Price pricing
                    // PV of coupons + PV of par val
                    const n = term;
                    const r = rate / 100; // YTM
                    const c = principal * (couponRate / 100); // coupon payment
                    if (r === 0) return;

                    const pvCoupons = c * ((1 - Math.pow(1 + r, -n)) / r);
                    const pvPar = principal / Math.pow(1 + r, n);
                    const bondPrice = pvCoupons + pvPar;

                    setResult('$' + bondPrice.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
                    setResultLabel('Estimated Bond Price');
                    setSubResult(`Present Value of Coupons: $${pvCoupons.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}\nPresent Value of Par: $${pvPar.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`);
                }
            }
            else if (isRetirement) {
                // PV / FV with inflation adjusted
                // 'principal' = Current Savings
                // 'salvage' = Annual Contribution
                // FV = P(1+r)^n + PMT [ ((1+r)^n - 1) / r ]
                const r = (rate / 100) / 12; // monthly rate
                const n = term * 12;
                const pmt = salvage / 12; // monthly contribution
                let fv = 0;

                if (r > 0) {
                    fv = principal * Math.pow(1 + r, n) + pmt * ((Math.pow(1 + r, n) - 1) / r);
                } else {
                    fv = principal + (salvage * term);
                }

                // Adjust for inflation rough estimate
                const infRate = inflation / 100;
                const purchasingPower = fv / Math.pow(1 + infRate, term);

                setResult('$' + fv.toLocaleString(undefined, { maximumFractionDigits: 0 }));
                setResultLabel('Future Value of Savings');
                setSubResult(`Inflation-adjusted purchasing power (today's $):\n$${purchasingPower.toLocaleString(undefined, { maximumFractionDigits: 0 })}`);
            }
            else if (isIrrNpv) {
                if (slug.includes('cagr')) {
                    // CAGR = (FV/PV)^(1/n) - 1
                    // principal = initial, salvage = final
                    if (principal <= 0) return;
                    const cagr = (Math.pow(salvage / principal, 1 / term) - 1) * 100;
                    setResult(`${cagr.toFixed(2)}%`);
                    setResultLabel('CAGR');
                    setSubResult('Compound Annual Growth Rate.');
                }
                else {
                    // Simple NPV heuristic: 'principal' initial investment, 'salvage' uniform cash flows Series
                    const r = rate / 100;
                    const pvCfs = salvage * ((1 - Math.pow(1 + r, -term)) / r);
                    const npv = pvCfs - principal;
                    setResult('$' + npv.toLocaleString(undefined, { maximumFractionDigits: 2 }));
                    setResultLabel('Net Present Value (NPV)');
                    setSubResult(npv >= 0 ? 'Positive NPV indicates a potentially viable investment.' : 'Negative NPV indicates value destruction.');
                }
            } else {
                setResult('Ready');
                setSubResult('Adjust inputs to calculate.');
            }
        } catch (e) {
            setResult('Error');
            setSubResult('Check your matrix parameters.');
        }
    };

    return (
        <div className={s.container}>
            <div className={`${s.wrapper} ${s.wrapperCompact}`} style={{ padding: 0, margin: '0 auto', gap: '3rem' }}>
                <div className={s.inputPanel}>
                    <div className={s.formGrid}>
                        <div className={s.formGroup}>
                            <label className={s.label}>
                                {isAmortization ? 'Loan Amount ($)' :
                                    isDepreciation ? 'Asset Cost ($)' :
                                        isBond ? (slug.includes('yield') ? 'Current Market Price ($)' : 'Par Value ($)') :
                                            isRetirement ? 'Current Initial Savings ($)' :
                                                isIrrNpv ? 'Initial Investment ($)' : 'Principal / Cost'}
                            </label>
                            <input type="number" className={s.input} value={principal} onChange={e => setPrincipal(Number(e.target.value))} />
                        </div>

                        {!isIrrNpv || slug.includes('npv') ? (
                            <div className={s.formGroup}>
                                <label className={s.label}>
                                    {isAmortization ? 'Interest Rate (%)' :
                                        isDepreciation ? 'Discount / Tax Rate (%) (Optional)' :
                                            isBond ? 'Yield to Maturity / Market Rate (%)' :
                                                isRetirement ? 'Expected Annual Return (%)' :
                                                    'Discount Rate (%)'}
                                </label>
                                <input type="number" className={s.input} value={rate} onChange={e => setRate(Number(e.target.value))} />
                            </div>
                        ) : null}

                        <div className={s.formGroup}>
                            <label className={s.label}>
                                {isAmortization ? 'Loan Term (Years)' :
                                    isDepreciation ? 'Useful Life (Years)' :
                                        isBond ? 'Years to Maturity' :
                                            isRetirement ? 'Years until Retirement' : 'Duration (Years)'}
                            </label>
                            <input type="number" className={s.input} value={term} onChange={e => setTerm(Number(e.target.value))} />
                        </div>

                        {(isDepreciation || isRetirement || isIrrNpv || isBond) && (
                            <div className={s.formGroup}>
                                <label className={s.label}>
                                    {isDepreciation ? 'Salvage / Residual Value ($)' :
                                        isBond && slug.includes('yield') ? 'Par Value ($)' :
                                            isRetirement ? 'Annual Contribution ($)' :
                                                slug.includes('cagr') ? 'Final Value ($)' : 'Uniform Annual Cash Flow ($)'}
                                </label>
                                <input type="number" className={s.input} value={salvage} onChange={e => setSalvage(Number(e.target.value))} />
                            </div>
                        )}

                        {isBond && (
                            <div className={s.formGroup}>
                                <label className={s.label}>Coupon Rate (%)</label>
                                <input type="number" className={s.input} value={couponRate} onChange={e => setCouponRate(Number(e.target.value))} />
                            </div>
                        )}

                        {isRetirement && (
                            <div className={s.formGroup}>
                                <label className={s.label}>Expected Inflation Rate (%)</label>
                                <input type="number" className={s.input} value={inflation} onChange={e => setInflation(Number(e.target.value))} />
                            </div>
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
