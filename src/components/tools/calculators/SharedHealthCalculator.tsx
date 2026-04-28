'use client';

import React, { useState, useEffect } from 'react';
import { Tool } from '../../../lib/tools';
import s from './Calculator.module.css';

interface Props {
    tool?: Tool;
}

export default function SharedHealthCalculator({ tool }: Props) {
    const slug = tool?.slug || 'bmi-calculator';
    const toolTitle = tool?.name || 'Health Calculator';

    // Core States
    const [age, setAge] = useState<number>(30);
    const [gender, setGender] = useState<'male' | 'female'>('male');
    const [weight, setWeight] = useState<number>(70); // kg
    const [height, setHeight] = useState<number>(175); // cm

    // Specific states for different calculators
    const [heartRateMax, setHeartRateMax] = useState<number>(190);
    const [heartRateRest, setHeartRateRest] = useState<number>(60);
    const [activityLevel, setActivityLevel] = useState<number>(1.55); // Moderate
    const [waist, setWaist] = useState<number>(85); // cm
    const [neck, setNeck] = useState<number>(38); // cm
    const [hip, setHip] = useState<number>(95); // cm (female specific for body fat)

    const [result, setResult] = useState<string | null>(null);
    const [resultLabel, setResultLabel] = useState<string>('Result');
    const [resultTag, setResultTag] = useState<string | null>(null);

    // Differentiate Calculator Types
    const isBmi = slug.includes('bmi');
    const isBmr = slug.includes('bmr');
    const isBodyFat = slug.includes('body-fat');
    const isIdealWeight = slug.includes('ideal-weight');
    const isVo2Max = slug.includes('vo2-max');
    const isCalorie = slug.includes('calorie');

    useEffect(() => {
        calculate();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [age, gender, weight, height, heartRateMax, heartRateRest, activityLevel, waist, neck, hip, slug]);

    const calculate = () => {
        try {
            if (isBmi) {
                // BMI = weight(kg) / height(m)^2
                const heightM = height / 100;
                const bmi = weight / (heightM * heightM);

                let tag = '';
                if (bmi < 18.5) { tag = 'Underweight'; }
                else if (bmi < 24.9) { tag = 'Normal weight'; }
                else if (bmi < 29.9) { tag = 'Overweight'; }
                else { tag = 'Obesity'; }

                setResult(bmi.toFixed(1));
                setResultLabel('Your BMI is');
                setResultTag(tag);
            }
            else if (isBmr || isCalorie) {
                // Mifflin-St Jeor Equation
                let bmr = (10 * weight) + (6.25 * height) - (5 * age);
                bmr += gender === 'male' ? 5 : -161;

                if (isBmr) {
                    setResult(Math.round(bmr).toString() + ' kcal/day');
                    setResultLabel('Basal Metabolic Rate');
                    setResultTag('Calories burned at rest');
                } else {
                    const tdee = bmr * activityLevel;
                    setResult(Math.round(tdee).toString() + ' kcal/day');
                    setResultLabel('Total Daily Energy Expenditure');
                    setResultTag(
                        activityLevel <= 1.2 ? 'Sedentary' :
                            activityLevel <= 1.375 ? 'Light Activity' :
                                activityLevel <= 1.55 ? 'Moderate' :
                                    activityLevel <= 1.725 ? 'Active' : 'Very Active'
                    );
                }
            }
            else if (isBodyFat) {
                // U.S. Navy Method
                let bf = 0;
                if (gender === 'male') {
                    // bf = 495 / (1.0324 - 0.19077 * log10(waist-neck) + 0.15456 * log10(height)) - 450
                    bf = 495 / (1.0324 - 0.19077 * Math.log10(waist - neck) + 0.15456 * Math.log10(height)) - 450;
                } else {
                    bf = 495 / (1.29579 - 0.35004 * Math.log10(waist + hip - neck) + 0.22100 * Math.log10(height)) - 450;
                }

                // Boundaries protection
                if (isNaN(bf) || bf < 1 || bf > 80) {
                    setResult('Invalid Dimensions');
                    setResultTag(null);
                    return;
                }

                setResult(bf.toFixed(1) + '%');
                setResultLabel('Estimated Body Fat');
                setResultTag('U.S. Navy Method');
            }
            else if (isIdealWeight) {
                // Devine Formula (1974)
                // Males: 50.0 kg + 2.3 kg per inch over 5 feet
                // Females: 45.5 kg + 2.3 kg per inch over 5 feet
                const heightInInches = height / 2.54;
                if (heightInInches < 60) {
                    setResult('N/A (Height < 5ft)');
                    setResultTag(null);
                    return;
                }
                const inchesOver5Ft = heightInInches - 60;
                let ideal = gender === 'male' ? 50.0 : 45.5;
                ideal += 2.3 * inchesOver5Ft;

                setResult(ideal.toFixed(1) + ' kg');
                setResultLabel('Ideal Body Weight');
                setResultTag('Devine Formula');
            }
            else if (isVo2Max) {
                // Modified Uth-Sørensen-Overgaard-Pedersen estimation (HRmax / HRrest) * 15.3
                // This requires max heart rate and resting heart rate
                const vo2 = (heartRateMax / heartRateRest) * 15.3;

                let tag = '';
                if (vo2 < 30) tag = 'Poor';
                else if (vo2 < 40) tag = 'Fair';
                else if (vo2 < 50) tag = 'Good';
                else if (vo2 < 60) tag = 'Excellent';
                else tag = 'Superior (Athlete)';

                setResult(vo2.toFixed(1) + ' ml/kg/min');
                setResultLabel('Estimated VO2 Max');
                setResultTag(tag);
            }
            else {
                setResult('Function available soon');
            }
        } catch (e) {
            setResult('Error in calculation');
        }
    };

    return (
        <div className={s.container}>
            <div className={`${s.wrapper} ${s.wrapperCompact}`} style={{ padding: 0, margin: '0 auto', gap: '3rem' }}>
                <div className={s.inputPanel}>
                    <div className={s.formGrid}>
                        {/* Common Inputs */}
                        {!(isVo2Max && !slug.includes('age')) && (
                            <div className={s.formGroup}>
                                <label className={s.label}>Gender</label>
                                <div className={s.toggleContainer}>
                                    <button
                                        type="button"
                                        className={`${s.toggleOption} ${gender === 'male' ? s.toggleOptionActive : ''}`}
                                        onClick={() => setGender('male')}
                                    >
                                        Male
                                    </button>
                                    <button
                                        type="button"
                                        className={`${s.toggleOption} ${gender === 'female' ? s.toggleOptionActive : ''}`}
                                        onClick={() => setGender('female')}
                                    >
                                        Female
                                    </button>
                                </div>
                            </div>
                        )}

                        {(!isVo2Max || slug.includes('age')) && (
                            <div className={s.formGroup}>
                                <label className={s.label}>Age (years)</label>
                                <input
                                    type="number"
                                    className={s.input}
                                    value={age}
                                    onChange={(e) => setAge(Number(e.target.value))}
                                    min="1" max="120"
                                />
                            </div>
                        )}

                        {(!isVo2Max && !isIdealWeight) && (
                            <div className={s.formGroup}>
                                <label className={s.label}>Weight (kg)</label>
                                <input
                                    type="number"
                                    className={s.input}
                                    value={weight}
                                    onChange={(e) => setWeight(Number(e.target.value))}
                                    min="1"
                                />
                            </div>
                        )}

                        {(!isVo2Max) && (
                            <div className={s.formGroup}>
                                <label className={s.label}>Height (cm)</label>
                                <input
                                    type="number"
                                    className={s.input}
                                    value={height}
                                    onChange={(e) => setHeight(Number(e.target.value))}
                                    min="1"
                                />
                            </div>
                        )}

                        {/* Specific Inputs */}
                        {isCalorie && (
                            <div className={`${s.formGroup} ${s.fullWidth}`}>
                                <label className={s.label}>Activity Level (Multiplier)</label>
                                <select
                                    className={s.select}
                                    value={activityLevel}
                                    onChange={(e) => setActivityLevel(Number(e.target.value))}
                                >
                                    <option value="1.2">Sedentary (little/no exercise)</option>
                                    <option value="1.375">Light (exercise 1-3 times/week)</option>
                                    <option value="1.55">Moderate (exercise 4-5 times/week)</option>
                                    <option value="1.725">Active (daily exercise or intense 3-4 times/week)</option>
                                    <option value="1.9">Very Active (intense exercise daily, or physical job)</option>
                                </select>
                            </div>
                        )}

                        {isBodyFat && (
                            <>
                                <div className={s.formGroup}>
                                    <label className={s.label}>Neck Circumference (cm)</label>
                                    <input
                                        type="number"
                                        className={s.input}
                                        value={neck}
                                        onChange={(e) => setNeck(Number(e.target.value))}
                                        min="10"
                                    />
                                </div>
                                <div className={s.formGroup}>
                                    <label className={s.label}>Waist Circumference (cm)</label>
                                    <input
                                        type="number"
                                        className={s.input}
                                        value={waist}
                                        onChange={(e) => setWaist(Number(e.target.value))}
                                        min="30"
                                    />
                                </div>
                                {gender === 'female' && (
                                    <div className={s.formGroup}>
                                        <label className={s.label}>Hip Circumference (cm)</label>
                                        <input
                                            type="number"
                                            className={s.input}
                                            value={hip}
                                            onChange={(e) => setHip(Number(e.target.value))}
                                            min="30"
                                        />
                                    </div>
                                )}
                            </>
                        )}

                        {isVo2Max && (
                            <>
                                <div className={s.formGroup}>
                                    <label className={s.label}>Max Heart Rate (bpm)</label>
                                    <input
                                        type="number"
                                        className={s.input}
                                        value={heartRateMax}
                                        onChange={(e) => setHeartRateMax(Number(e.target.value))}
                                        min="100" max="230"
                                    />
                                    <span className={s.labelHint}>Estimate: 220 - Age ({220 - age})</span>
                                </div>
                                <div className={s.formGroup}>
                                    <label className={s.label}>Resting Heart Rate (bpm)</label>
                                    <input
                                        type="number"
                                        className={s.input}
                                        value={heartRateRest}
                                        onChange={(e) => setHeartRateRest(Number(e.target.value))}
                                        min="30" max="150"
                                    />
                                </div>
                            </>
                        )}

                    </div>
                </div>

                {/* Result Display Panel */}
                <div className={`${s.resultPanel} ${s.resultPanelCyan}`}>
                    <div className={s.resultPanelGlow}></div>
                    <div className={s.resultTitle}>{resultLabel}</div>

                    <div className={`${s.resultHighlight} ${s.resultHighlightGradient}`}>
                        {result || '...'}
                    </div>

                    {resultTag && (
                        <div style={{ marginTop: '1rem' }}>
                            <span className={s.resultTag}>{resultTag}</span>
                        </div>
                    )}

                    <div className={s.disclaimer}>
                        Note: This is an estimation based on standard medical formulas. It should not replace professional medical advice.
                    </div>
                </div>
            </div>
        </div>
    );
}
