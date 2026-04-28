'use client';

import React, { useState, useEffect } from 'react';
import { Tool } from '../../../lib/tools';
import s from './Calculator.module.css';

interface Props {
    tool?: Tool;
}

export default function SharedHealthEngine({ tool }: Props) {
    const slug = tool?.slug || 'bmi-calculator';
    const toolTitle = tool?.name || 'Health & Fitness Engine';

    // Inputs
    const [weight, setWeight] = useState<number>(70); // kg
    const [height, setHeight] = useState<number>(170); // cm
    const [age, setAge] = useState<number>(30); // years
    const [gender, setGender] = useState<string>('male');
    const [activity, setActivity] = useState<number>(1.2); // sedentary
    const [bodyFat, setBodyFat] = useState<number>(20); // %
    const [waist, setWaist] = useState<number>(80); // cm
    const [hip, setHip] = useState<number>(100); // cm
    const [neck, setNeck] = useState<number>(40); // cm
    const [lmp, setLmp] = useState<string>(new Date().toISOString().split('T')[0]); // last menstrual period
    const [cycle, setCycle] = useState<number>(28);

    // Outputs
    const [result, setResult] = useState<string>('');
    const [resultLabel, setResultLabel] = useState<string>('Result');
    const [subResult, setSubResult] = useState<string>('');

    // Feature Flags
    const isBmi = slug.includes('bmi');
    const isBmr = slug.includes('bmr') || slug.includes('tdee') || slug.includes('calorie');
    const isMacro = slug.includes('macro');
    const isWth = slug.includes('waist') || slug.includes('hip');
    const isWater = slug.includes('water');
    const isPregnancy = slug.includes('pregnancy') || slug.includes('ovulation');
    const isFat = slug.includes('body-fat');

    useEffect(() => {
        calculate();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [weight, height, age, gender, activity, bodyFat, waist, hip, neck, lmp, cycle, slug]);

    const calculate = () => {
        try {
            if (isBmi) {
                if (weight <= 0 || height <= 0) return;
                const hM = height / 100;
                const bmi = weight / (hM * hM);
                let cat = 'Normal weight';
                if (bmi < 18.5) cat = 'Underweight';
                else if (bmi >= 25 && bmi < 30) cat = 'Overweight';
                else if (bmi >= 30) cat = 'Obese';

                setResult(bmi.toFixed(2));
                setResultLabel('Your BMI');
                setSubResult(`Category: ${cat}`);
            }
            else if (isBmr || isMacro) {
                if (weight <= 0 || height <= 0 || age <= 0) return;
                // Mifflin-St Jeor
                let bmr = (10 * weight) + (6.25 * height) - (5 * age);
                bmr += (gender === 'male' ? 5 : -161);

                const tdee = bmr * activity;

                if (isBmr) {
                    setResult(`${Math.round(tdee)} kcal`);
                    setResultLabel('Daily Calories (TDEE)');
                    setSubResult(`Basal Metabolic Rate (BMR): ${Math.round(bmr)} kcal/day\nTo lose 0.5kg/week, aim for ~${Math.round(tdee - 500)} kcal/day.`);
                } else if (isMacro) {
                    // 40% carb, 30% protein, 30% fat standard split
                    const carbs = (tdee * 0.4) / 4;
                    const protein = (tdee * 0.3) / 4;
                    const fat = (tdee * 0.3) / 9;
                    setResult(`${Math.round(tdee)} kcal`);
                    setResultLabel('Target Calories');
                    setSubResult(`Carbs: ${Math.round(carbs)}g | Protein: ${Math.round(protein)}g | Fat: ${Math.round(fat)}g`);
                }
            }
            else if (isWth) {
                if (waist <= 0 || hip <= 0) return;
                const ratio = waist / hip;
                let risk = 'Low Risk';
                if (gender === 'male' && ratio >= 0.90) risk = 'High Risk (Abdominal Obesity)';
                if (gender === 'female' && ratio >= 0.85) risk = 'High Risk (Abdominal Obesity)';

                setResult(ratio.toFixed(2));
                setResultLabel('Waist-to-Hip Ratio');
                setSubResult(`Health Risk: ${risk}`);
            }
            else if (isFat) {
                // US Navy Method (Metric)
                if (waist <= 0 || neck <= 0 || height <= 0) return;
                let fatP = 0;
                if (gender === 'male') {
                    fatP = 495 / (1.0324 - 0.19077 * Math.log10(waist - neck) + 0.15456 * Math.log10(height)) - 450;
                } else {
                    fatP = 495 / (1.29579 - 0.35004 * Math.log10(waist + hip - neck) + 0.22100 * Math.log10(height)) - 450;
                }
                setResult(Math.max(0, fatP).toFixed(1) + '%');
                setResultLabel('Estimated Body Fat');
                setSubResult(`Fat Mass: ${Math.max(0, weight * (fatP / 100)).toFixed(1)} kg\nLean Mass: ${Math.max(0, weight * (1 - fatP / 100)).toFixed(1)} kg`);
            }
            else if (isWater) {
                // Basic formula: 35ml per kg of body weight + activity
                const base = weight * 35;
                const actAdd = (activity === 1.2 ? 0 : activity >= 1.55 ? 500 : 250);
                const total = base + actAdd;
                setResult(`${(total / 1000).toFixed(1)} L`);
                setResultLabel('Daily Water Intake');
                setSubResult(`Equivalent to approx. ${Math.round(total / 240)} cups (8oz) of water`);
            }
            else if (isPregnancy) {
                if (!lmp) return;
                const lmpDate = new Date(lmp);
                if (slug.includes('ovulation')) {
                    // ovulation is ~14 days before next period. Cycle length minus 14
                    const daysToAdd = cycle - 14;
                    const ovDate = new Date(lmpDate.getTime() + (daysToAdd * 86400000));
                    setResult(ovDate.toISOString().split('T')[0]);
                    setResultLabel('Est. Ovulation Date');
                    setSubResult(`Fertile Window: ${new Date(ovDate.getTime() - 4 * 86400000).toISOString().split('T')[0]} to ${new Date(ovDate.getTime() + 1 * 86400000).toISOString().split('T')[0]}`);
                } else {
                    // Naegele's rule: add 7 days, subtract 3 months, add 1 year -> roughly add 280 days
                    const due = new Date(lmpDate.getTime() + (280 * 86400000));
                    setResult(due.toISOString().split('T')[0]);
                    setResultLabel('Estimated Due Date');
                    setSubResult(`Based on Naegele's Rule.`);
                }
            } else {
                setResult('Ready');
                setSubResult('Adjust inputs to calculate.');
            }
        } catch (e) {
            setResult('Error');
            setSubResult('Invalid parameters.');
        }
    };

    return (
        <div className={s.container}>
            <div className={`${s.wrapper} ${s.wrapperCompact}`} style={{ padding: 0, margin: '0 auto', gap: '3rem' }}>
                <div className={s.inputPanel}>
                    <div className={s.formGrid}>

                        {(!isPregnancy) && (
                            <>
                                <div className={s.formGroup}>
                                    <label className={s.label}>Gender</label>
                                    <select className={s.input} value={gender} onChange={e => setGender(e.target.value)}>
                                        <option value="male">Male</option>
                                        <option value="female">Female</option>
                                    </select>
                                </div>
                                <div className={s.formGroup}>
                                    <label className={s.label}>Age (years)</label>
                                    <input type="number" className={s.input} value={age} onChange={e => setAge(Number(e.target.value))} />
                                </div>
                                <div className={s.formGroup}>
                                    <label className={s.label}>Weight (kg)</label>
                                    <input type="number" className={s.input} value={weight} onChange={e => setWeight(Number(e.target.value))} />
                                </div>
                            </>
                        )}

                        {(isBmi || isBmr || isMacro || isFat) && (
                            <div className={s.formGroup}>
                                <label className={s.label}>Height (cm)</label>
                                <input type="number" className={s.input} value={height} onChange={e => setHeight(Number(e.target.value))} />
                            </div>
                        )}

                        {(isBmr || isMacro || isWater) && (
                            <div className={s.formGroup}>
                                <label className={s.label}>Activity Level</label>
                                <select className={s.input} value={activity} onChange={e => setActivity(Number(e.target.value))}>
                                    <option value={1.2}>Sedentary (Little/No exercise)</option>
                                    <option value={1.375}>Lightly active (1-3 days/wk)</option>
                                    <option value={1.55}>Moderately active (3-5 days/wk)</option>
                                    <option value={1.725}>Very active (6-7 days/wk)</option>
                                    <option value={1.9}>Extra active (Physical job)</option>
                                </select>
                            </div>
                        )}

                        {(isFat || isWth) && (
                            <>
                                <div className={s.formGroup}>
                                    <label className={s.label}>Waist Circumference (cm)</label>
                                    <input type="number" className={s.input} value={waist} onChange={e => setWaist(Number(e.target.value))} />
                                </div>
                                {(!isFat || gender === 'female') && (
                                    <div className={s.formGroup}>
                                        <label className={s.label}>Hip Circumference (cm)</label>
                                        <input type="number" className={s.input} value={hip} onChange={e => setHip(Number(e.target.value))} />
                                    </div>
                                )}
                                {isFat && (
                                    <div className={s.formGroup}>
                                        <label className={s.label}>Neck Circumference (cm)</label>
                                        <input type="number" className={s.input} value={neck} onChange={e => setNeck(Number(e.target.value))} />
                                    </div>
                                )}
                            </>
                        )}

                        {isPregnancy && (
                            <>
                                <div className={s.formGroup}>
                                    <label className={s.label}>First Day of Last Period (LMP)</label>
                                    <input type="date" className={s.input} value={lmp} onChange={e => setLmp(e.target.value)} />
                                </div>
                                {slug.includes('ovulation') && (
                                    <div className={s.formGroup}>
                                        <label className={s.label}>Average Cycle Length (Days)</label>
                                        <input type="number" className={s.input} value={cycle} onChange={e => setCycle(Number(e.target.value))} />
                                    </div>
                                )}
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
