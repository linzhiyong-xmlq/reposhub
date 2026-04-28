'use client';

import React, { useState, useEffect } from 'react';
import { Tool } from '../../../lib/tools';
import s from './Calculator.module.css';

interface Props {
    tool?: Tool;
}

export default function SharedMathEngine({ tool }: Props) {
    const slug = tool?.slug || 'percentage-calculator';
    const toolTitle = tool?.name || 'Math & Geometry Engine';

    // Math states
    const [valA, setValA] = useState<number>(100);
    const [valB, setValB] = useState<number>(20);
    const [valC, setValC] = useState<number>(0);

    // Geometry states (radius, base, height, etc)
    const [radius, setRadius] = useState<number>(5);
    const [base, setBase] = useState<number>(10);
    const [height, setHeight] = useState<number>(15);
    const [width, setWidth] = useState<number>(10);
    const [length, setLength] = useState<number>(20);

    // Outputs
    const [result, setResult] = useState<string>('');
    const [resultLabel, setResultLabel] = useState<string>('Result');
    const [subResult, setSubResult] = useState<string>('');

    // Feature Flags
    const isPercentage = slug.includes('percent');
    const isGcdLcm = slug.includes('lcd') || slug.includes('lcm') || slug.includes('gcd') || slug.includes('gcf');
    const isPythagorean = slug.includes('pythagorean');
    const isArea = slug.includes('area');
    const isVolume = slug.includes('volume');
    const isPhysics = slug.includes('physics') || slug.includes('force') || slug.includes('kinetic');

    useEffect(() => {
        calculateMath();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [valA, valB, valC, radius, base, height, width, length, slug]);

    const gcd = (a: number, b: number): number => b === 0 ? a : gcd(b, a % b);
    const lcm = (a: number, b: number): number => (a * b) / gcd(a, b);

    const calculateMath = () => {
        try {
            if (isPercentage) {
                // valB is the % of valA. e.g. 20% of 100
                const percentVal = (valB / 100) * valA;
                setResult(percentVal.toString());
                setResultLabel(`${valB}% of ${valA}`);

                // Extra context
                const diff = valA - percentVal;
                const increase = ((valB - valA) / valA) * 100;
                setSubResult(`If Decrease: ${diff}\nIf % Change from ${valA} to ${valB}: ${isFinite(increase) ? increase.toFixed(2) + '%' : 'N/A'}`);
            }
            else if (isGcdLcm) {
                if (valA <= 0 || valB <= 0) return;
                const g = Math.abs(gcd(valA, valB));
                const l = Math.abs(lcm(valA, valB));
                if (slug.includes('gcd') || slug.includes('gcf')) {
                    setResult(g.toString());
                    setResultLabel(`Greatest Common Divisor (GCD)`);
                    setSubResult(`LCM of ${valA} and ${valB} is ${l}`);
                } else {
                    setResult(l.toString());
                    setResultLabel(`Least Common Multiple (LCM)`);
                    setSubResult(`GCD of ${valA} and ${valB} is ${g}`);
                }
            }
            else if (isPythagorean) {
                // c^2 = a^2 + b^2
                // We'll calculate hypotenuse
                const c = Math.sqrt(Math.pow(valA, 2) + Math.pow(valB, 2));
                setResult(c.toFixed(4));
                setResultLabel('Hypotenuse (c)');
                setSubResult(`a² + b² = c²\n${Math.pow(valA, 2)} + ${Math.pow(valB, 2)} = ${(Math.pow(c, 2)).toFixed(2)}`);
            }
            else if (isArea) {
                if (slug.includes('circle')) {
                    const area = Math.PI * Math.pow(radius, 2);
                    setResult(area.toFixed(4) + ' u²');
                    setResultLabel('Area of Circle');
                    setSubResult(`Circumference: ${(2 * Math.PI * radius).toFixed(4)} u`);
                }
                else if (slug.includes('triangle')) {
                    const area = 0.5 * base * height;
                    setResult(area.toFixed(4) + ' u²');
                    setResultLabel('Area of Triangle');
                    setSubResult(`Using Area = ½ × Base × Height`);
                }
                else if (slug.includes('rectangle') || slug.includes('square')) {
                    const area = width * length;
                    setResult(area.toFixed(4) + ' u²');
                    setResultLabel('Area of Rectangle');
                    setSubResult(`Perimeter: ${(2 * width + 2 * length).toFixed(4)} u`);
                }
                else {
                    // Generic
                    setResult('N/A');
                }
            }
            else if (isVolume) {
                if (slug.includes('cylinder')) {
                    const v = Math.PI * Math.pow(radius, 2) * height;
                    setResult(v.toFixed(4) + ' u³');
                    setResultLabel('Volume of Cylinder');
                    setSubResult('V = π × r² × h');
                }
                else if (slug.includes('sphere')) {
                    const v = (4 / 3) * Math.PI * Math.pow(radius, 3);
                    setResult(v.toFixed(4) + ' u³');
                    setResultLabel('Volume of Sphere');
                    setSubResult('V = 4/3 × π × r³');
                }
                else if (slug.includes('cube') || slug.includes('box')) {
                    const v = length * width * height;
                    setResult(v.toFixed(4) + ' u³');
                    setResultLabel('Volume of Box / Cube');
                    setSubResult('V = l × w × h');
                }
            }
            else if (isPhysics) {
                if (slug.includes('kinetic')) {
                    // KE = 1/2 m v^2. valA = mass, valB = velocity
                    const ke = 0.5 * valA * Math.pow(valB, 2);
                    setResult(ke.toFixed(2) + ' Joules');
                    setResultLabel('Kinetic Energy');
                    setSubResult(`Mass (m) = ${valA} kg, Velocity (v) = ${valB} m/s`);
                }
                else if (slug.includes('force')) {
                    // F = ma. valA = mass, valB = acc
                    const f = valA * valB;
                    setResult(f.toFixed(2) + ' Newtons');
                    setResultLabel('Force (F)');
                    setSubResult(`Mass (m) = ${valA} kg, Accel (a) = ${valB} m/s²`);
                }
            } else {
                setResult('Ready');
                setSubResult('Adjust mathematical parameters.');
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

                        {(isPercentage || isGcdLcm || isPythagorean || isPhysics) && (
                            <>
                                <div className={s.formGroup}>
                                    <label className={s.label}>
                                        {isPercentage ? 'Base Value (Number)' :
                                            isGcdLcm ? 'First Number' :
                                                isPythagorean ? 'Side A Length' :
                                                    isPhysics ? 'Mass (kg)' : 'Value A'}
                                    </label>
                                    <input type="number" className={s.input} value={valA} onChange={e => setValA(Number(e.target.value))} />
                                </div>
                                <div className={s.formGroup}>
                                    <label className={s.label}>
                                        {isPercentage ? 'Percentage Rate (%)' :
                                            isGcdLcm ? 'Second Number' :
                                                isPythagorean ? 'Side B Length' :
                                                    isPhysics && slug.includes('kinetic') ? 'Velocity (m/s)' :
                                                        isPhysics && slug.includes('force') ? 'Acceleration (m/s²)' : 'Value B'}
                                    </label>
                                    <input type="number" className={s.input} value={valB} onChange={e => setValB(Number(e.target.value))} />
                                </div>
                            </>
                        )}

                        {isArea && slug.includes('circle') && (
                            <div className={s.formGroup}>
                                <label className={s.label}>Radius (r)</label>
                                <input type="number" className={s.input} value={radius} onChange={e => setRadius(Number(e.target.value))} />
                            </div>
                        )}

                        {isArea && slug.includes('triangle') && (
                            <>
                                <div className={s.formGroup}>
                                    <label className={s.label}>Base (b)</label>
                                    <input type="number" className={s.input} value={base} onChange={e => setBase(Number(e.target.value))} />
                                </div>
                                <div className={s.formGroup}>
                                    <label className={s.label}>Height (h)</label>
                                    <input type="number" className={s.input} value={height} onChange={e => setHeight(Number(e.target.value))} />
                                </div>
                            </>
                        )}

                        {(isArea && (slug.includes('rectangle') || slug.includes('square'))) && (
                            <>
                                <div className={s.formGroup}>
                                    <label className={s.label}>Length (l)</label>
                                    <input type="number" className={s.input} value={length} onChange={e => setLength(Number(e.target.value))} />
                                </div>
                                <div className={s.formGroup}>
                                    <label className={s.label}>Width (w)</label>
                                    <input type="number" className={s.input} value={width} onChange={e => setWidth(Number(e.target.value))} />
                                </div>
                            </>
                        )}

                        {isVolume && (
                            <>
                                {slug.includes('sphere') && (
                                    <div className={s.formGroup}>
                                        <label className={s.label}>Radius (r)</label>
                                        <input type="number" className={s.input} value={radius} onChange={e => setRadius(Number(e.target.value))} />
                                    </div>
                                )}
                                {slug.includes('cylinder') && (
                                    <>
                                        <div className={s.formGroup}>
                                            <label className={s.label}>Radius (r)</label>
                                            <input type="number" className={s.input} value={radius} onChange={e => setRadius(Number(e.target.value))} />
                                        </div>
                                        <div className={s.formGroup}>
                                            <label className={s.label}>Height (h)</label>
                                            <input type="number" className={s.input} value={height} onChange={e => setHeight(Number(e.target.value))} />
                                        </div>
                                    </>
                                )}
                                {(slug.includes('cube') || slug.includes('box')) && (
                                    <>
                                        <div className={s.formGroup}>
                                            <label className={s.label}>Length (l)</label>
                                            <input type="number" className={s.input} value={length} onChange={e => setLength(Number(e.target.value))} />
                                        </div>
                                        <div className={s.formGroup}>
                                            <label className={s.label}>Width (w)</label>
                                            <input type="number" className={s.input} value={width} onChange={e => setWidth(Number(e.target.value))} />
                                        </div>
                                        <div className={s.formGroup}>
                                            <label className={s.label}>Height (h)</label>
                                            <input type="number" className={s.input} value={height} onChange={e => setHeight(Number(e.target.value))} />
                                        </div>
                                    </>
                                )}
                            </>
                        )}

                    </div>
                </div>

                <div className={`${s.resultPanel}`}>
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
