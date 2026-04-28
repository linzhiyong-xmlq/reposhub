'use client';

import React, { useState, useEffect } from 'react';
import { Tool } from '../../../lib/tools';
import s from './Calculator.module.css';

interface Props {
    tool?: Tool;
}

export default function SharedEducationalEngine({ tool }: Props) {
    const slug = tool?.slug || 'grade-calculator';
    const toolTitle = tool?.name || 'Educational Calculator';

    // Determiners
    const isGPA = slug.includes('gpa');
    const isGrade = slug === 'grade-calculator';
    const isFinalGrade = slug.includes('final');

    // --- GPA CALCULATOR STATE ---
    const [courses, setCourses] = useState<{ id: number; name: string; credits: number; grade: string }[]>([
        { id: 1, name: 'Course 1', credits: 3, grade: 'A' },
        { id: 2, name: 'Course 2', credits: 4, grade: 'B' },
        { id: 3, name: 'Course 3', credits: 3, grade: 'A-' }
    ]);
    const gradeScale: Record<string, number> = {
        'A+': 4.0, 'A': 4.0, 'A-': 3.7,
        'B+': 3.3, 'B': 3.0, 'B-': 2.7,
        'C+': 2.3, 'C': 2.0, 'C-': 1.7,
        'D+': 1.3, 'D': 1.0, 'F': 0.0
    };
    const [gpaResult, setGpaResult] = useState<number>(0);

    // --- GRADE CALCULATOR STATE ---
    const [assignments, setAssignments] = useState<{ id: number; name: string; grade: number; weight: number }[]>([
        { id: 1, name: 'Homework', grade: 90, weight: 20 },
        { id: 2, name: 'Midterm', grade: 85, weight: 30 }
    ]);
    const [currentGradeResult, setCurrentGradeResult] = useState<number>(0);

    // --- FINAL GRADE CALCULATOR STATE ---
    const [currentGrade, setCurrentGrade] = useState<number>(85);
    const [targetGrade, setTargetGrade] = useState<number>(90);
    const [finalWeight, setFinalWeight] = useState<number>(30); // Percentage
    const [neededResult, setNeededResult] = useState<number>(0);

    // --- COMMON RESULT STATE ---
    const [resultHighlight, setResultHighlight] = useState<string>('N/A');
    const [resultLabel, setResultLabel] = useState<string>('Result');

    useEffect(() => {
        calculate();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [slug, courses, assignments, currentGrade, targetGrade, finalWeight]);

    const calculate = () => {
        try {
            if (isGPA) {
                let totalPoints = 0;
                let totalCredits = 0;
                courses.forEach(c => {
                    const gradePoint = gradeScale[c.grade.toUpperCase()] ?? 0;
                    totalPoints += gradePoint * c.credits;
                    totalCredits += c.credits;
                });
                const gpa = totalCredits > 0 ? totalPoints / totalCredits : 0;
                setGpaResult(gpa);
                setResultHighlight(gpa.toFixed(2));
                setResultLabel('Cumulative GPA');
            } else if (isGrade) {
                let earned = 0;
                let totalWeight = 0;
                assignments.forEach(a => {
                    earned += (a.grade * (a.weight / 100));
                    totalWeight += a.weight;
                });
                // Calculate proportional grade if total weight is not exactly 100
                const current = totalWeight > 0 ? (earned / (totalWeight / 100)) : 0;
                setCurrentGradeResult(current);
                setResultHighlight(current.toFixed(2) + '%');
                setResultLabel(`Current Grade (from ${totalWeight}%)`);
            } else if (isFinalGrade) {
                // Formula: Target = Current*(1 - FinalWeight) + FinalRequired*(FinalWeight)
                // FinalRequired = (Target - Current * (1 - FinalWeight)) / FinalWeight
                const wRemaining = finalWeight / 100;
                const wCurrent = 1 - wRemaining;

                if (wRemaining <= 0) {
                    setResultHighlight('Invalid Weight');
                    return;
                }

                const required = (targetGrade - (currentGrade * wCurrent)) / wRemaining;
                setNeededResult(required);
                setResultHighlight(required.toFixed(2) + '%');
                setResultLabel('Score Needed on Final');
            }
        } catch (e) {
            setResultHighlight('Error');
        }
    };

    // --- Utility Methods ---
    const addCourse = () => {
        setCourses([...courses, { id: Date.now(), name: `Course ${courses.length + 1}`, credits: 3, grade: 'A' }]);
    };
    const removeCourse = (id: number) => {
        setCourses(courses.filter(c => c.id !== id));
    };
    const updateCourse = (id: number, field: string, value: any) => {
        setCourses(courses.map(c => c.id === id ? { ...c, [field]: value } : c));
    };

    const addAssignment = () => {
        setAssignments([...assignments, { id: Date.now(), name: `Assignment ${assignments.length + 1}`, grade: 100, weight: 10 }]);
    };
    const removeAssignment = (id: number) => {
        setAssignments(assignments.filter(a => a.id !== id));
    };
    const updateAssignment = (id: number, field: string, value: any) => {
        setAssignments(assignments.map(a => a.id === id ? { ...a, [field]: value } : a));
    };

    return (
        <div className={s.container}>
            <div className={`${s.wrapper} ${s.wrapperCompact}`} style={{ padding: 0, margin: '0 auto', gap: '3rem' }}>
                <div className={s.inputPanel}>
                    {isGPA && (
                        <div style={{ width: '100%' }}>
                            <div className={s.headerRow} style={{ marginBottom: '1rem' }}>
                                <label className={s.label}>Courses & Grades</label>
                            </div>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                {courses.map((course) => (
                                    <div key={course.id} style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                                        <input
                                            type="text"
                                            className={s.input}
                                            value={course.name}
                                            onChange={(e) => updateCourse(course.id, 'name', e.target.value)}
                                            placeholder="Course Name"
                                            style={{ flex: 2 }}
                                        />
                                        <input
                                            type="number"
                                            className={s.input}
                                            value={course.credits}
                                            onChange={(e) => updateCourse(course.id, 'credits', Number(e.target.value))}
                                            placeholder="Credits"
                                            min="0"
                                            style={{ flex: 1 }}
                                        />
                                        <select
                                            className={s.select}
                                            value={course.grade}
                                            onChange={(e) => updateCourse(course.id, 'grade', e.target.value)}
                                            style={{ flex: 1 }}
                                        >
                                            {Object.keys(gradeScale).map(g => (
                                                <option key={g} value={g}>{g}</option>
                                            ))}
                                        </select>
                                        <button
                                            onClick={() => removeCourse(course.id)}
                                            style={{ background: 'transparent', border: 'none', color: '#ef4444', cursor: 'pointer', fontSize: '1.2rem', padding: '0.5rem' }}
                                        >
                                            &times;
                                        </button>
                                    </div>
                                ))}
                            </div>

                            <button
                                onClick={addCourse}
                                style={{ marginTop: '1rem', background: 'transparent', border: '1px dashed var(--border-color)', color: 'var(--primary)', padding: '0.5rem 1rem', borderRadius: 'var(--radius-sm)', cursor: 'pointer', width: '100%', fontWeight: 500 }}
                            >
                                + Add Course
                            </button>
                        </div>
                    )}

                    {isGrade && (
                        <div style={{ width: '100%' }}>
                            <div className={s.headerRow} style={{ marginBottom: '1rem' }}>
                                <label className={s.label}>Assignments</label>
                            </div>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                <div style={{ display: 'flex', gap: '0.5rem', paddingBottom: '0.5rem', borderBottom: '1px solid var(--border-color)' }}>
                                    <span style={{ flex: 2, fontSize: '0.8rem', color: 'var(--text-muted)' }}>Name</span>
                                    <span style={{ flex: 1, fontSize: '0.8rem', color: 'var(--text-muted)' }}>Grade (%)</span>
                                    <span style={{ flex: 1, fontSize: '0.8rem', color: 'var(--text-muted)' }}>Weight (%)</span>
                                    <span style={{ width: '2rem' }}></span>
                                </div>

                                {assignments.map((assignment) => (
                                    <div key={assignment.id} style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                                        <input
                                            type="text"
                                            className={s.input}
                                            value={assignment.name}
                                            onChange={(e) => updateAssignment(assignment.id, 'name', e.target.value)}
                                            placeholder="Name"
                                            style={{ flex: 2 }}
                                        />
                                        <input
                                            type="number"
                                            className={s.input}
                                            value={assignment.grade}
                                            onChange={(e) => updateAssignment(assignment.id, 'grade', Number(e.target.value))}
                                            placeholder="Grade"
                                            min="0"
                                            style={{ flex: 1 }}
                                        />
                                        <input
                                            type="number"
                                            className={s.input}
                                            value={assignment.weight}
                                            onChange={(e) => updateAssignment(assignment.id, 'weight', Number(e.target.value))}
                                            placeholder="Weight"
                                            min="0"
                                            style={{ flex: 1 }}
                                        />
                                        <button
                                            onClick={() => removeAssignment(assignment.id)}
                                            style={{ background: 'transparent', border: 'none', color: '#ef4444', cursor: 'pointer', fontSize: '1.2rem', padding: '0.5rem' }}
                                        >
                                            &times;
                                        </button>
                                    </div>
                                ))}
                            </div>

                            <button
                                onClick={addAssignment}
                                style={{ marginTop: '1rem', background: 'transparent', border: '1px dashed var(--border-color)', color: 'var(--primary)', padding: '0.5rem 1rem', borderRadius: 'var(--radius-sm)', cursor: 'pointer', width: '100%', fontWeight: 500 }}
                            >
                                + Add Assignment
                            </button>
                        </div>
                    )}

                    {isFinalGrade && (
                        <div className={s.formGrid}>
                            <div className={s.formGroup}>
                                <label className={s.label}>Current Grade (%)</label>
                                <input
                                    type="number"
                                    className={s.input}
                                    value={currentGrade}
                                    onChange={(e) => setCurrentGrade(Number(e.target.value))}
                                    min="0" max="200"
                                />
                            </div>

                            <div className={s.formGroup}>
                                <label className={s.label}>Target Overall Grade (%)</label>
                                <input
                                    type="number"
                                    className={s.input}
                                    value={targetGrade}
                                    onChange={(e) => setTargetGrade(Number(e.target.value))}
                                    min="0" max="200"
                                />
                            </div>

                            <div className={s.formGroup}>
                                <label className={s.label}>Final Exam Weight (%)</label>
                                <input
                                    type="number"
                                    className={s.input}
                                    value={finalWeight}
                                    onChange={(e) => setFinalWeight(Number(e.target.value))}
                                    min="1" max="100"
                                />
                            </div>
                        </div>
                    )}
                </div>

                {/* Result Display Panel */}
                <div className={`${s.resultPanel} ${s.resultPanelIndigo}`}>
                    <div className={s.resultPanelGlow}></div>
                    <div className={s.resultTitle}>{resultLabel}</div>

                    <div className={`${s.resultHighlight} ${s.resultHighlightGradient}`}>
                        {resultHighlight}
                    </div>

                    {isFinalGrade && neededResult > 100 && (
                        <div style={{ marginTop: '1rem' }}>
                            <span className={s.resultTag} style={{ background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', border: '1px solid rgba(239, 68, 68, 0.2)' }}>
                                Requires extra credit!
                            </span>
                        </div>
                    )}

                    <div className={s.disclaimer}>
                        {isGPA ? 'Calculations based on standard 4.0 scale.' :
                            isGrade ? 'Sum of grades multiplied by their respective weights.' :
                                'Shows the exact score required to hit your target grade.'}
                    </div>
                </div>
            </div>
        </div>
    );
}
