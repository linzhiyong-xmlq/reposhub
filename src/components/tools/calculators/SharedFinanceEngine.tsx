'use client';

import React, { useState, useEffect } from 'react';
import { Tool } from '../../../lib/tools';
import s from './Calculator.module.css';

interface Props {
    tool?: Tool;
}

export default function SharedFinanceEngine({ tool }: Props) {
    const slug = tool?.slug || 'roi-marketing-calculator';
    const toolTitle = tool?.name || 'Financial Engine';

    // Core States
    const [revenue, setRevenue] = useState<number>(0);
    const [cost, setCost] = useState<number>(0);
    const [customers, setCustomers] = useState<number>(0);
    const [lostCustomers, setLostCustomers] = useState<number>(0);
    const [price, setPrice] = useState<number>(0);
    const [fixedCost, setFixedCost] = useState<number>(0);
    const [variableCost, setVariableCost] = useState<number>(0);
    const [rate, setRate] = useState<number>(0); // commission rate, churn rate etc.
    const [lifespan, setLifespan] = useState<number>(0); // in months or years

    // Outcome states
    const [result, setResult] = useState<string | null>(null);
    const [resultLabel, setResultLabel] = useState<string>('Result');
    const [subResult, setSubResult] = useState<string | null>(null);

    // Dynamic Detection
    const isRoi = slug.includes('roi');
    const isCac = slug.includes('cac');
    const isChurn = slug.includes('churn');
    const isClv = slug.includes('customer-lifetime-value');
    const isSaas = slug.includes('saas');
    const isPricing = slug.includes('pricing');
    const isBreakEven = slug.includes('break-even');
    const isCommission = slug.includes('commission');
    const isSubRev = slug.includes('subscription');

    useEffect(() => {
        calculate();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [revenue, cost, customers, lostCustomers, price, fixedCost, variableCost, rate, lifespan, slug]);

    const calculate = () => {
        try {
            if (isRoi) {
                // (Revenue - Cost) / Cost * 100
                if (cost <= 0) {
                    setResult('Invalid Amount');
                    setSubResult(null);
                    return;
                }
                const netProfit = revenue - cost;
                const roi = (netProfit / cost) * 100;
                setResult(roi.toFixed(2) + '%');
                setResultLabel('Return on Investment (ROI)');
                setSubResult(`Net Profit: $${netProfit.toLocaleString()}`);
            }
            else if (isCac) {
                // Cost / New Customers
                if (customers <= 0) {
                    setResult('No Customers');
                    setSubResult(null);
                    return;
                }
                const cac = cost / customers;
                setResult('$' + cac.toFixed(2));
                setResultLabel('Customer Acquisition Cost (CAC)');
                setSubResult('Average amount spent to acquire a single customer.');
            }
            else if (isChurn) {
                // Lost Customers / Total Customers at start * 100
                if (customers <= 0) {
                    setResult('0%');
                    setSubResult(null);
                    return;
                }
                const churn = (lostCustomers / customers) * 100;
                setResult(churn.toFixed(2) + '%');
                setResultLabel('Churn Rate');
                setSubResult(churn > 5 ? 'Warning: Churn rate is noticeably high. Action may be required to improve retention.' : 'Churn is within healthy bounds.');
            }
            else if (isClv) {
                // Avg Purchase Value * Frequency * Lifespan
                // revenue = avg value, rate = frequency, lifespan = duration
                const clv = revenue * rate * lifespan;
                setResult('$' + clv.toLocaleString());
                setResultLabel('Customer Lifetime Value (CLV)');
                setSubResult('Estimated total revenue a business can expect from a single customer over time.');
            }
            else if (isSaas) {
                // Combine simple metrics: MRR and ARR
                // revenue = ARPU (Average Revenue Per User), customers = Active Subs
                const mrr = revenue * customers;
                const arr = mrr * 12;
                setResult('$' + arr.toLocaleString());
                setResultLabel('Annual Recurring Revenue (ARR)');
                setSubResult(`Monthly (MRR): $${mrr.toLocaleString()}\nActive Users: ${customers.toLocaleString()}`);
            }
            else if (isSubRev) {
                const mrr = price * customers;
                const arr = mrr * 12;
                setResult('$' + arr.toLocaleString());
                setResultLabel('ARR (Annual Recurring Revenue)');
                setSubResult(`MRR (Monthly): $${mrr.toLocaleString()}`);
            }
            else if (isPricing) {
                // Desired Margin (rate). Price = Cost / (1 - Margin)
                if (rate >= 100) {
                    setResult('Error');
                    setSubResult('Margin cannot be 100% or greater');
                    return;
                }
                const marginDecimal = rate / 100;
                let sellingPrice = 0;

                if (marginDecimal < 1) {
                    sellingPrice = cost / (1 - marginDecimal);
                }
                const profit = sellingPrice - cost;

                setResult('$' + sellingPrice.toFixed(2));
                setResultLabel('Suggested Selling Price');
                setSubResult(`Gross Profit per unit: $${profit.toFixed(2)}`);
            }
            else if (isBreakEven) {
                // Break Even (Units) = Fixed Costs / (Price - Variable Cost)
                const margin = price - variableCost;
                if (margin <= 0) {
                    setResult('Never');
                    setSubResult('Price must be greater than variable cost to break even.');
                    return;
                }
                const breakEven = fixedCost / margin;
                setResult(Math.ceil(breakEven).toLocaleString());
                setResultLabel('Break-Even Point (Units)');
                setSubResult(`You need to sell exactly ${Math.ceil(breakEven)} units to cover your fixed costs.`);
            }
            else if (isCommission || slug.includes('affiliate')) {
                // revenue = Sales Amount, rate = Commission Rate (%)
                const commission = revenue * (rate / 100);
                setResult('$' + commission.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
                setResultLabel('Total Commission');
                setSubResult(`Based on a ${rate}% commission rate.`);
            }
            else if (slug.includes('sales')) {
                // revenue = Current Sales, rate = Growth Rate (%), lifespan = Years
                const forecast = revenue * Math.pow(1 + (rate / 100), lifespan);
                setResult('$' + Math.round(forecast).toLocaleString());
                setResultLabel('Sales Forecast');
                setSubResult(`Projected revenue after ${lifespan} years at ${rate}% growth.`);
            }
            else if (slug.includes('advertising') || slug.includes('budget')) {
                // cost = Target Revenue, rate = Marketing % of Revenue
                const budget = cost * (rate / 100);
                setResult('$' + budget.toLocaleString());
                setResultLabel('Recommended Ad Budget');
                setSubResult(`Based on ${rate}% allocation of target revenue ($${cost.toLocaleString()})`);
            }
            else if (slug.includes('break-time')) {
                // revenue = Shift Hours, rate = Active Work Hours
                const breakTime = revenue - rate;
                setResult(breakTime.toFixed(1) + ' hrs');
                setResultLabel('Total Break Time');
                setSubResult('Recommended break allocation during shift.');
            }
            else {
                setResult('Ready');
                setSubResult('Enter values to calculate');
            }
        } catch (e) {
            setResult('Error');
        }
    };

    return (
        <div className={s.container}>
            <div className={`${s.wrapper} ${s.wrapperCompact}`} style={{ padding: 0, margin: '0 auto', gap: '3rem' }}>
                <div className={s.inputPanel}>
                    <div className={s.formGrid}>
                        {isRoi && (
                            <>
                                <div className={s.formGroup}>
                                    <label className={s.label}>Total Investment Cost ($)</label>
                                    <input type="number" className={s.input} value={cost || ''} onChange={(e) => setCost(Number(e.target.value))} />
                                </div>
                                <div className={s.formGroup}>
                                    <label className={s.label}>Total Revenue / Return ($)</label>
                                    <input type="number" className={s.input} value={revenue || ''} onChange={(e) => setRevenue(Number(e.target.value))} />
                                </div>
                            </>
                        )}

                        {isCac && (
                            <>
                                <div className={s.formGroup}>
                                    <label className={s.label}>Total Marketing & Sales Cost ($)</label>
                                    <input type="number" className={s.input} value={cost || ''} onChange={(e) => setCost(Number(e.target.value))} />
                                </div>
                                <div className={s.formGroup}>
                                    <label className={s.label}>New Customers Acquired</label>
                                    <input type="number" className={s.input} value={customers || ''} onChange={(e) => setCustomers(Number(e.target.value))} />
                                </div>
                            </>
                        )}

                        {isChurn && (
                            <>
                                <div className={s.formGroup}>
                                    <label className={s.label}>Total Customers at Start of Period</label>
                                    <input type="number" className={s.input} value={customers || ''} onChange={(e) => setCustomers(Number(e.target.value))} />
                                </div>
                                <div className={s.formGroup}>
                                    <label className={s.label}>Customers Lost During Period</label>
                                    <input type="number" className={s.input} value={lostCustomers || ''} onChange={(e) => setLostCustomers(Number(e.target.value))} />
                                </div>
                            </>
                        )}

                        {isClv && (
                            <>
                                <div className={s.formGroup}>
                                    <label className={s.label}>Average Purchase Value ($)</label>
                                    <input type="number" className={s.input} value={revenue || ''} onChange={(e) => setRevenue(Number(e.target.value))} />
                                </div>
                                <div className={s.formGroup}>
                                    <label className={s.label}>Purchase Frequency (per year)</label>
                                    <input type="number" className={s.input} value={rate || ''} onChange={(e) => setRate(Number(e.target.value))} />
                                </div>
                                <div className={s.formGroup}>
                                    <label className={s.label}>Average Lifespan (years)</label>
                                    <input type="number" className={s.input} value={lifespan || ''} onChange={(e) => setLifespan(Number(e.target.value))} />
                                </div>
                            </>
                        )}

                        {(isSaas || isSubRev) && (
                            <>
                                <div className={s.formGroup}>
                                    <label className={s.label}>Average Revenue Per User (ARPU $ / mo)</label>
                                    <input type="number" className={s.input} value={isSubRev ? price : revenue || ''} onChange={(e) => isSubRev ? setPrice(Number(e.target.value)) : setRevenue(Number(e.target.value))} />
                                </div>
                                <div className={s.formGroup}>
                                    <label className={s.label}>Total Active Subscribers</label>
                                    <input type="number" className={s.input} value={customers || ''} onChange={(e) => setCustomers(Number(e.target.value))} />
                                </div>
                            </>
                        )}

                        {isPricing && (
                            <>
                                <div className={s.formGroup}>
                                    <label className={s.label}>Product Cost ($)</label>
                                    <input type="number" className={s.input} value={cost || ''} onChange={(e) => setCost(Number(e.target.value))} />
                                </div>
                                <div className={s.formGroup}>
                                    <label className={s.label}>Desired Gross Margin (%)</label>
                                    <input type="number" className={s.input} value={rate || ''} onChange={(e) => setRate(Number(e.target.value))} max="99" />
                                </div>
                            </>
                        )}

                        {isBreakEven && (
                            <>
                                <div className={s.formGroup}>
                                    <label className={s.label}>Total Fixed Costs ($)</label>
                                    <input type="number" className={s.input} value={fixedCost || ''} onChange={(e) => setFixedCost(Number(e.target.value))} />
                                </div>
                                <div className={s.formGroup}>
                                    <label className={s.label}>Variable Cost per Unit ($)</label>
                                    <input type="number" className={s.input} value={variableCost || ''} onChange={(e) => setVariableCost(Number(e.target.value))} />
                                </div>
                                <div className={s.formGroup}>
                                    <label className={s.label}>Selling Price per Unit ($)</label>
                                    <input type="number" className={s.input} value={price || ''} onChange={(e) => setPrice(Number(e.target.value))} />
                                </div>
                            </>
                        )}

                        {isCommission && (
                            <>
                                <div className={s.formGroup}>
                                    <label className={s.label}>Total Sales Amount ($)</label>
                                    <input type="number" className={s.input} value={revenue || ''} onChange={(e) => setRevenue(Number(e.target.value))} />
                                </div>
                                <div className={s.formGroup}>
                                    <label className={s.label}>Commission Rate (%)</label>
                                    <input type="number" className={s.input} value={rate || ''} onChange={(e) => setRate(Number(e.target.value))} />
                                </div>
                            </>
                        )}

                        {slug.includes('affiliate') && (
                            <>
                                <div className={s.formGroup}>
                                    <label className={s.label}>Referred Sales Amount ($)</label>
                                    <input type="number" className={s.input} value={revenue || ''} onChange={(e) => setRevenue(Number(e.target.value))} />
                                </div>
                                <div className={s.formGroup}>
                                    <label className={s.label}>Affiliate Rate (%)</label>
                                    <input type="number" className={s.input} value={rate || ''} onChange={(e) => setRate(Number(e.target.value))} />
                                </div>
                            </>
                        )}

                        {slug.includes('sales') && !isCommission && !slug.includes('affiliate') && (
                            <>
                                <div className={s.formGroup}>
                                    <label className={s.label}>Current Revenue ($)</label>
                                    <input type="number" className={s.input} value={revenue || ''} onChange={(e) => setRevenue(Number(e.target.value))} />
                                </div>
                                <div className={s.formGroup}>
                                    <label className={s.label}>Expected Growth Rate (%)</label>
                                    <input type="number" className={s.input} value={rate || ''} onChange={(e) => setRate(Number(e.target.value))} />
                                </div>
                                <div className={s.formGroup}>
                                    <label className={s.label}>Forecast Period (Years)</label>
                                    <input type="number" className={s.input} value={lifespan || ''} onChange={(e) => setLifespan(Number(e.target.value))} />
                                </div>
                            </>
                        )}

                        {(slug.includes('advertising') || slug.includes('budget')) && (
                            <>
                                <div className={s.formGroup}>
                                    <label className={s.label}>Target Revenue ($)</label>
                                    <input type="number" className={s.input} value={cost || ''} onChange={(e) => setCost(Number(e.target.value))} />
                                </div>
                                <div className={s.formGroup}>
                                    <label className={s.label}>Marketing Allocation (%)</label>
                                    <input type="number" className={s.input} value={rate || ''} onChange={(e) => setRate(Number(e.target.value))} />
                                </div>
                            </>
                        )}

                        {slug.includes('break-time') && (
                            <>
                                <div className={s.formGroup}>
                                    <label className={s.label}>Total Shift Hours</label>
                                    <input type="number" className={s.input} value={revenue || ''} onChange={(e) => setRevenue(Number(e.target.value))} />
                                </div>
                                <div className={s.formGroup}>
                                    <label className={s.label}>Required Active Hours</label>
                                    <input type="number" className={s.input} value={rate || ''} onChange={(e) => setRate(Number(e.target.value))} />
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
