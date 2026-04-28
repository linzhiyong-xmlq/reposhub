'use client';

import React, { useState, useEffect } from 'react';
import { Tool } from '../../../lib/tools';
import s from './Calculator.module.css';

interface Props {
    tool?: Tool;
}

export default function SharedScienceEngine({ tool }: Props) {
    const slug = tool?.slug || 'ohm-calculator';
    const toolTitle = tool?.name || 'Science & Engineering Engine';

    // Engineering state map
    const [p, setP] = useState<number>(0);   // Power, Pressure
    const [v, setV] = useState<number>(5);   // Voltage, Velocity, Volume
    const [i, setI] = useState<number>(2);   // Current
    const [r, setR] = useState<number>(10);  // Resistance

    // Physics / Fluid
    const [f, setF] = useState<number>(0);   // Force, Flow rate
    const [a, setA] = useState<number>(0);   // Area, Acceleration
    const [m, setM] = useState<number>(0);   // Mass
    const [d, setD] = useState<number>(0);   // Density

    const [result, setResult] = useState<string>('');
    const [resultLabel, setResultLabel] = useState<string>('Result');
    const [subResult, setSubResult] = useState<string>('');

    // Feature Flags
    const isOhm = slug.includes('ohm') || slug.includes('voltage') || slug.includes('current') || slug.includes('resistance');
    const isPower = slug.includes('power');
    const isFluid = slug.includes('fluid') || slug.includes('flow');
    const isPressure = slug.includes('pressure');
    const isVelocity = slug.includes('velocity') || slug.includes('acceleration');
    const isDensity = slug.includes('density') || slug.includes('mass');

    useEffect(() => {
        calculateScience();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [p, v, i, r, f, a, m, d, slug]);

    const calculateScience = () => {
        try {
            if (isOhm) {
                // V = I * R
                // If evaluating for V (e.g. voltage-calculator)
                if (slug.includes('voltage')) {
                    const voltage = i * r;
                    setResult(voltage.toFixed(2) + ' V');
                    setResultLabel('Voltage (V)');
                    setSubResult(`Calculated using V = I × R\nPower (P) = ${(voltage * i).toFixed(2)} W`);
                }
                else if (slug.includes('current')) {
                    if (r === 0) return setResult('NaN (R=0)');
                    const curr = v / r;
                    setResult(curr.toFixed(2) + ' A');
                    setResultLabel('Current (I)');
                    setSubResult(`Calculated using I = V / R\nPower (P) = ${(curr * v).toFixed(2)} W`);
                }
                else if (slug.includes('resistance')) {
                    if (i === 0) return setResult('NaN (I=0)');
                    const res = v / i;
                    setResult(res.toFixed(2) + ' Ω');
                    setResultLabel('Resistance (R)');
                    setSubResult(`Calculated using R = V / I\nPower (P) = ${(i * i * res).toFixed(2)} W`);
                }
                else {
                    // Generic Ohm Calculator fallback (solves for V mostly)
                    const voltage = i * r;
                    setResult(voltage.toFixed(2) + ' V');
                    setResultLabel('Calculated Voltage');
                    setSubResult(`V = I × R\nI = ${i}A, R = ${r}Ω`);
                }
            }
            else if (isPower) {
                // P = V * I 
                const power = v * i;
                setResult(power.toFixed(2) + ' W');
                setResultLabel('Electric Power (P)');
                setSubResult(`Calculated using P = V × I`);
            }
            else if (isFluid) {
                // Q = v * A (Volumetric flow rate = velocity * area)
                const flow = v * a; // v=velocity, a=area
                setResult(flow.toFixed(4) + ' m³/s');
                setResultLabel('Volumetric Flow Rate (Q)');
                setSubResult(`Calculated using Q = v × A\nVelocity = ${v} m/s, Area = ${a} m²`);
            }
            else if (isPressure) {
                // P = F / A
                if (a === 0) return setResult('NaN (A=0)');
                const pressure = f / a;
                setResult(pressure.toFixed(2) + ' Pa');
                setResultLabel('Pressure (P)');
                setSubResult(`Calculated using P = F / A\nForce = ${f} N, Area = ${a} m²`);
            }
            else if (isVelocity) {
                // v = at (simplified, a=acceleration, we'll use 'i' as time 't')
                // Let's assume acceleration calculator a = v / t
                if (slug.includes('acceleration')) {
                    if (i === 0) return setResult('NaN (t=0)');
                    const acc = v / i; // v = final velocity, i = time
                    setResult(acc.toFixed(2) + ' m/s²');
                    setResultLabel('Acceleration (a)');
                    setSubResult(`a = Δv / Δt\nVelocity change = ${v} m/s over ${i} s`);
                } else {
                    const vel = a * i; // v = a * t. Using a=accel, i=time
                    setResult(vel.toFixed(2) + ' m/s');
                    setResultLabel('Final Velocity (v)');
                    setSubResult(`v = a × t\nAccel = ${a} m/s², Time = ${i} s`);
                }
            }
            else if (isDensity) {
                // d = m / v (Density = Mass / Volume)
                if (v === 0) return setResult('NaN (V=0)');
                const density = m / v;
                setResult(density.toFixed(2) + ' kg/m³');
                setResultLabel('Density (ρ)');
                setSubResult(`ρ = m / V\nMass = ${m} kg, Volume = ${v} m³`);
            }
            else {
                setResult('Ready');
                setSubResult('Adjust specialized parameters.');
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

                        {(isOhm || isPower) && (
                            <>
                                {(!slug.includes('voltage') && !isPower) && (
                                    <div className={s.formGroup}>
                                        <label className={s.label}>Voltage (V - Volts)</label>
                                        <input type="number" className={s.input} value={v} onChange={e => setV(Number(e.target.value))} />
                                    </div>
                                )}
                                {(!slug.includes('current')) && (
                                    <div className={s.formGroup}>
                                        <label className={s.label}>Current (I - Amps)</label>
                                        <input type="number" className={s.input} value={i} onChange={e => setI(Number(e.target.value))} />
                                    </div>
                                )}
                                {(!slug.includes('resistance') && !isPower) && (
                                    <div className={s.formGroup}>
                                        <label className={s.label}>Resistance (R - Ohms)</label>
                                        <input type="number" className={s.input} value={r} onChange={e => setR(Number(e.target.value))} />
                                    </div>
                                )}
                                {isPower && (
                                    <div className={s.formGroup}>
                                        <label className={s.label}>Voltage (V - Volts)</label>
                                        <input type="number" className={s.input} value={v} onChange={e => setV(Number(e.target.value))} />
                                    </div>
                                )}
                            </>
                        )}

                        {isFluid && (
                            <>
                                <div className={s.formGroup}>
                                    <label className={s.label}>Flow Velocity (v - m/s)</label>
                                    <input type="number" className={s.input} value={v} onChange={e => setV(Number(e.target.value))} />
                                </div>
                                <div className={s.formGroup}>
                                    <label className={s.label}>Cross-Sectional Area (A - m²)</label>
                                    <input type="number" className={s.input} value={a} onChange={e => setA(Number(e.target.value))} />
                                </div>
                            </>
                        )}

                        {isPressure && (
                            <>
                                <div className={s.formGroup}>
                                    <label className={s.label}>Applied Force (F - Newtons)</label>
                                    <input type="number" className={s.input} value={f} onChange={e => setF(Number(e.target.value))} />
                                </div>
                                <div className={s.formGroup}>
                                    <label className={s.label}>Area of Contact (A - m²)</label>
                                    <input type="number" className={s.input} value={a} onChange={e => setA(Number(e.target.value))} />
                                </div>
                            </>
                        )}

                        {isVelocity && (
                            <>
                                {slug.includes('acceleration') ? (
                                    <>
                                        <div className={s.formGroup}>
                                            <label className={s.label}>Change in Velocity (Δv - m/s)</label>
                                            <input type="number" className={s.input} value={v} onChange={e => setV(Number(e.target.value))} />
                                        </div>
                                        <div className={s.formGroup}>
                                            <label className={s.label}>Time Interval (t - seconds)</label>
                                            <input type="number" className={s.input} value={i} onChange={e => setI(Number(e.target.value))} />
                                        </div>
                                    </>
                                ) : (
                                    <>
                                        <div className={s.formGroup}>
                                            <label className={s.label}>Acceleration (a - m/s²)</label>
                                            <input type="number" className={s.input} value={a} onChange={e => setA(Number(e.target.value))} />
                                        </div>
                                        <div className={s.formGroup}>
                                            <label className={s.label}>Time (t - seconds)</label>
                                            <input type="number" className={s.input} value={i} onChange={e => setI(Number(e.target.value))} />
                                        </div>
                                    </>
                                )}
                            </>
                        )}

                        {isDensity && (
                            <>
                                <div className={s.formGroup}>
                                    <label className={s.label}>Mass (m - kg)</label>
                                    <input type="number" className={s.input} value={m} onChange={e => setM(Number(e.target.value))} />
                                </div>
                                <div className={s.formGroup}>
                                    <label className={s.label}>Volume (V - m³)</label>
                                    <input type="number" className={s.input} value={v} onChange={e => setV(Number(e.target.value))} />
                                </div>
                            </>
                        )}

                    </div>
                </div>

                <div className={`${s.resultPanel} ${s.resultPanelBlue}`}>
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
