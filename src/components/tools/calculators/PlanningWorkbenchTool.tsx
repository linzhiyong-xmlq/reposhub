'use client';

import React, { useMemo, useState } from 'react';
import { Tool } from '../../../lib/tools';
import s from '../developers/DevTools.module.css';

interface Props {
    tool?: Tool;
}

const UTC_OFFSETS = [
    { label: 'UTC-8', value: -8 },
    { label: 'UTC-5', value: -5 },
    { label: 'UTC', value: 0 },
    { label: 'UTC+1', value: 1 },
    { label: 'UTC+8', value: 8 },
    { label: 'UTC+9', value: 9 },
];

export default function PlanningWorkbenchTool({ tool }: Props) {
    const slug = tool?.slug || 'invoice-tax-split-calculator';
    const [valueA, setValueA] = useState('100');
    const [valueB, setValueB] = useState('10');
    const [valueC, setValueC] = useState('3');
    const [notes, setNotes] = useState('');
    const [offsetA, setOffsetA] = useState('-5');
    const [offsetB, setOffsetB] = useState('8');

    const output = useMemo(() => {
        if (slug === 'invoice-tax-split-calculator') {
            const subtotal = Number(valueA) || 0;
            const taxRate = Number(valueB) || 0;
            const splitCount = Math.max(1, Number(valueC) || 1);
            const tax = subtotal * (taxRate / 100);
            const total = subtotal + tax;
            return [
                `Subtotal: ${subtotal.toFixed(2)}`,
                `Tax: ${tax.toFixed(2)}`,
                `Total: ${total.toFixed(2)}`,
                `Per person (${splitCount}): ${(total / splitCount).toFixed(2)}`,
            ].join('\n');
        }

        if (slug === 'unit-price-comparator') {
            const price = Number(valueA) || 0;
            const quantity = Number(valueB) || 1;
            const altPrice = Number(valueC) || 0;
            const altQty = Math.max(1, Number(notes) || 1);
            const unitA = price / quantity;
            const unitB = altPrice / altQty;
            return [
                `Option A: ${unitA.toFixed(4)} per unit`,
                `Option B: ${unitB.toFixed(4)} per unit`,
                unitA < unitB ? 'Option A is cheaper per unit.' : unitA > unitB ? 'Option B is cheaper per unit.' : 'Both options have the same unit price.',
            ].join('\n');
        }

        if (slug === 'time-zone-meeting-slot-finder') {
            const [hour, minute] = valueA.split(':').map(Number);
            const offsetOne = Number(offsetA);
            const offsetTwo = Number(offsetB);
            const utcHour = ((hour - offsetOne) % 24 + 24) % 24;
            const secondHour = ((utcHour + offsetTwo) % 24 + 24) % 24;
            return [
                `Participant A local time: ${valueA} (${UTC_OFFSETS.find((item) => item.value === offsetOne)?.label || `UTC${offsetOne}`})`,
                `Participant B local time: ${String(secondHour).padStart(2, '0')}:${String(minute || 0).padStart(2, '0')} (${UTC_OFFSETS.find((item) => item.value === offsetTwo)?.label || `UTC${offsetTwo}`})`,
                secondHour >= 8 && secondHour <= 18 ? 'This falls inside a typical workday for participant B.' : 'This falls outside a typical 08:00-18:00 workday for participant B.',
            ].join('\n');
        }

        if (slug === 'habit-streak-tracker') {
            const days = notes
                .split('\n')
                .map((line) => line.trim().toLowerCase())
                .filter(Boolean)
                .map((line) => line === '1' || line === 'done' || line === 'yes');
            let current = 0;
            let longest = 0;
            days.forEach((done) => {
                current = done ? current + 1 : 0;
                longest = Math.max(longest, current);
            });
            const completion = days.length ? (days.filter(Boolean).length / days.length) * 100 : 0;
            return [
                `Entries: ${days.length}`,
                `Completion rate: ${completion.toFixed(1)}%`,
                `Longest streak: ${longest} day(s)`,
                `Current streak: ${current} day(s)`,
            ].join('\n');
        }

        return '';
    }, [notes, offsetA, offsetB, slug, valueA, valueB, valueC]);

    return (
        <div className={s.wrapper}>
            <div className={`${s.grid} ${s.gridSplit}`}>
                <div className={s.panel}>
                    <div className={s.panelHeader}>
                        <h3 className={s.panelTitle}>Inputs</h3>
                    </div>
                    <div style={{ display: 'grid', gap: '1rem' }}>
                        {slug === 'invoice-tax-split-calculator' && (
                            <>
                                <input value={valueA} onChange={(e) => setValueA(e.target.value)} placeholder="Subtotal" style={{ width: '100%', padding: '0.75rem', background: 'var(--bg-secondary)', color: 'inherit', border: '1px solid var(--border-color)', borderRadius: '8px' }} />
                                <input value={valueB} onChange={(e) => setValueB(e.target.value)} placeholder="Tax %" style={{ width: '100%', padding: '0.75rem', background: 'var(--bg-secondary)', color: 'inherit', border: '1px solid var(--border-color)', borderRadius: '8px' }} />
                                <input value={valueC} onChange={(e) => setValueC(e.target.value)} placeholder="Split count" style={{ width: '100%', padding: '0.75rem', background: 'var(--bg-secondary)', color: 'inherit', border: '1px solid var(--border-color)', borderRadius: '8px' }} />
                            </>
                        )}
                        {slug === 'unit-price-comparator' && (
                            <>
                                <input value={valueA} onChange={(e) => setValueA(e.target.value)} placeholder="Option A price" style={{ width: '100%', padding: '0.75rem', background: 'var(--bg-secondary)', color: 'inherit', border: '1px solid var(--border-color)', borderRadius: '8px' }} />
                                <input value={valueB} onChange={(e) => setValueB(e.target.value)} placeholder="Option A quantity" style={{ width: '100%', padding: '0.75rem', background: 'var(--bg-secondary)', color: 'inherit', border: '1px solid var(--border-color)', borderRadius: '8px' }} />
                                <input value={valueC} onChange={(e) => setValueC(e.target.value)} placeholder="Option B price" style={{ width: '100%', padding: '0.75rem', background: 'var(--bg-secondary)', color: 'inherit', border: '1px solid var(--border-color)', borderRadius: '8px' }} />
                                <input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Option B quantity" style={{ width: '100%', padding: '0.75rem', background: 'var(--bg-secondary)', color: 'inherit', border: '1px solid var(--border-color)', borderRadius: '8px' }} />
                            </>
                        )}
                        {slug === 'time-zone-meeting-slot-finder' && (
                            <>
                                <input value={valueA} onChange={(e) => setValueA(e.target.value)} placeholder="09:30" style={{ width: '100%', padding: '0.75rem', background: 'var(--bg-secondary)', color: 'inherit', border: '1px solid var(--border-color)', borderRadius: '8px' }} />
                                <select value={offsetA} onChange={(e) => setOffsetA(e.target.value)} style={{ width: '100%', padding: '0.75rem', background: 'var(--bg-secondary)', color: 'inherit', border: '1px solid var(--border-color)', borderRadius: '8px' }}>
                                    {UTC_OFFSETS.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
                                </select>
                                <select value={offsetB} onChange={(e) => setOffsetB(e.target.value)} style={{ width: '100%', padding: '0.75rem', background: 'var(--bg-secondary)', color: 'inherit', border: '1px solid var(--border-color)', borderRadius: '8px' }}>
                                    {UTC_OFFSETS.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
                                </select>
                            </>
                        )}
                        {slug === 'habit-streak-tracker' && (
                            <textarea
                                className={s.textarea}
                                value={notes}
                                onChange={(e) => setNotes(e.target.value)}
                                placeholder={'One day per line: done / yes / 1 for complete, anything else for missed'}
                            />
                        )}
                    </div>
                </div>

                <div className={s.panel}>
                    <div className={s.panelHeader}>
                        <h3 className={s.panelTitle}>Result</h3>
                    </div>
                    <div className={s.textContainer}>
                        <textarea className={`${s.textarea} ${s.readonly}`} value={output} readOnly />
                    </div>
                </div>
            </div>
        </div>
    );
}
