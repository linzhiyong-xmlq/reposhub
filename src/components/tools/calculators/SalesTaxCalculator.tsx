'use client';

import React, { useState, useEffect } from 'react';
import { Tool } from '../../../lib/tools';
import s from './Calculator.module.css';

interface Props {
    tool?: Tool;
}

export default function SalesTaxCalculator({ tool }: Props) {
    const [price, setPrice] = useState<number>(100);
    const [taxRate, setTaxRate] = useState<number>(7.25);
    const [calculationType, setCalculationType] = useState<'add' | 'extract'>('add');

    const [taxAmount, setTaxAmount] = useState<number>(0);
    const [netPrice, setNetPrice] = useState<number>(0);
    const [grossPrice, setGrossPrice] = useState<number>(0);

    useEffect(() => {
        if (price <= 0 || taxRate < 0) {
            setTaxAmount(0);
            setNetPrice(0);
            setGrossPrice(0);
            return;
        }
        if (calculationType === 'add') {
            const tax = price * (taxRate / 100);
            setNetPrice(price);
            setTaxAmount(Number(tax.toFixed(2)));
            setGrossPrice(Number((price + tax).toFixed(2)));
        } else {
            const net = price / (1 + taxRate / 100);
            const tax = price - net;
            setNetPrice(Number(net.toFixed(2)));
            setTaxAmount(Number(tax.toFixed(2)));
            setGrossPrice(price);
        }
    }, [price, taxRate, calculationType]);

    const fmt = (val: number) =>
        new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val);

    return (
        <div className={`${s.wrapper} ${s.wrapperCompact}`}>
            {/* Input */}
            <div className={s.inputPanel}>
                {/* Toggle */}
                <div className={s.formGroup}>
                    <label className={s.label}>Calculation Type</label>
                    <div className={s.toggleContainer}>
                        <button
                            className={`${s.toggleOption} ${calculationType === 'add' ? s.toggleOptionActive : ''}`}
                            onClick={() => setCalculationType('add')}
                        >
                            Add Tax
                            <span className={s.toggleSubtext}>Find Total Price</span>
                        </button>
                        <button
                            className={`${s.toggleOption} ${calculationType === 'extract' ? s.toggleOptionActive : ''}`}
                            onClick={() => setCalculationType('extract')}
                        >
                            Extract Tax
                            <span className={s.toggleSubtext}>Find Pre-Tax Price</span>
                        </button>
                    </div>
                </div>

                {/* Price */}
                <div className={s.formGroup}>
                    <label className={s.label}>
                        {calculationType === 'add' ? 'Price Before Tax' : 'Total Price (Incl. Tax)'}
                    </label>
                    <div className={s.inputWrapper}>
                        <span className={s.inputPrefix}>$</span>
                        <input
                            type="number"
                            value={price || ''}
                            onChange={(e) => setPrice(Number(e.target.value))}
                            className={`${s.input} ${s.inputLg} ${s.inputWithPrefix}`}
                            placeholder="100.00"
                            min="0"
                        />
                    </div>
                </div>

                {/* Tax Rate */}
                <div className={s.formGroup}>
                    <label className={s.label}>Sales Tax Rate</label>
                    <div className={s.inputWrapper}>
                        <input
                            type="number"
                            value={taxRate || ''}
                            onChange={(e) => setTaxRate(Number(e.target.value))}
                            className={`${s.input} ${s.inputWithSuffix}`}
                            placeholder="7.25"
                            step="0.01"
                            min="0"
                        />
                        <span className={s.inputSuffix}>%</span>
                    </div>
                    <div className={s.quickSelectRow}>
                        {[5, 6, 7.25, 8, 8.875, 10].map((r) => (
                            <button
                                key={r}
                                onClick={() => setTaxRate(r)}
                                className={`${s.quickSelectBtn} ${taxRate === r ? s.quickSelectBtnActive : ''}`}
                            >
                                {r}%
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Result */}
            <div className={`${s.resultPanel} ${s.resultPanelViolet}`}>
                <div className={s.resultPanelGlow} />
                <h3 className={s.resultTitle}>Transaction Breakdown</h3>

                <div className={`${s.resultRow} ${s.resultRowBorder}`}>
                    <span className={s.resultLabel}>Pre-Tax Amount</span>
                    <span className={s.resultValue}>{fmt(netPrice)}</span>
                </div>
                {calculationType === 'extract' && (
                    <div style={{ textAlign: 'right', marginTop: -4, marginBottom: 8 }}>
                        <span className={s.calculatedBadge}>Calculated</span>
                    </div>
                )}

                <div className={`${s.resultRow} ${s.resultRowBorder}`}>
                    <span className={s.resultLabel}>Sales Tax ({taxRate}%)</span>
                    <span className={s.resultValueAccent}>+ {fmt(taxAmount)}</span>
                </div>

                <hr className={s.resultDivider} />

                <div className={s.resultRow}>
                    <span className={s.resultTotalLabel}>Total (Incl. Tax)</span>
                    <span className={s.resultHighlight} style={{ fontSize: '1.75rem' }}>{fmt(grossPrice)}</span>
                </div>
                {calculationType === 'add' && (
                    <div style={{ textAlign: 'right', marginTop: 4 }}>
                        <span className={s.calculatedBadge}>Calculated</span>
                    </div>
                )}

                <button className={s.actionBtn}>Copy Values</button>
            </div>
        </div>
    );
}
