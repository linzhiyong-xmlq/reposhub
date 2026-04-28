'use client';

import React, { useState, useEffect } from 'react';
import { Tool } from '../../../lib/tools';
import s from './Converter.module.css';

interface Props {
    tool?: Tool;
}

export default function SharedColorEngine({ tool }: Props) {
    const slug = tool?.slug || 'hex-to-rgb';
    const toolTitle = tool?.name || 'Color Converter';

    const [input, setInput] = useState('#3b82f6');
    const [output, setOutput] = useState('');
    const [previewColor, setPreviewColor] = useState('#3b82f6');
    const [error, setError] = useState(false);

    // Color conversion utilities
    const hexToRgb = (hex: string) => {
        let h = hex.replace('#', '');
        if (h.length === 3) h = h.split('').map(c => c + c).join('');
        if (h.length !== 6) return null;
        const r = parseInt(h.substring(0, 2), 16);
        const g = parseInt(h.substring(2, 4), 16);
        const b = parseInt(h.substring(4, 6), 16);
        return isNaN(r) ? null : { r, g, b };
    };

    const rgbToHex = (r: number, g: number, b: number) => {
        return "#" + (1 << 24 | r << 16 | g << 8 | b).toString(16).slice(1).toUpperCase();
    };

    const rgbToHsl = (r: number, g: number, b: number) => {
        r /= 255; g /= 255; b /= 255;
        const max = Math.max(r, g, b), min = Math.min(r, g, b);
        let h = 0, s = 0, l = (max + min) / 2;
        if (max !== min) {
            const d = max - min;
            s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
            switch (max) {
                case r: h = (g - b) / d + (g < b ? 6 : 0); break;
                case g: h = (b - r) / d + 2; break;
                case b: h = (r - g) / d + 4; break;
            }
            h /= 6;
        }
        return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
    };

    const hslToRgb = (h: number, s: number, l: number) => {
        s /= 100;
        l /= 100;
        const k = (n: number) => (n + h / 30) % 12;
        const a = s * Math.min(l, 1 - l);
        const f = (n: number) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
        return { r: Math.round(255 * f(0)), g: Math.round(255 * f(8)), b: Math.round(255 * f(4)) };
    };

    const convertColor = (val: string) => {
        if (!val) {
            setOutput('');
            setError(false);
            return;
        }

        try {
            setError(false);
            if (slug === 'hex-to-rgb') {
                const rgb = hexToRgb(val.trim());
                if (rgb) {
                    setPreviewColor(val.trim().startsWith('#') ? val.trim() : '#' + val.trim());
                    setOutput(`rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`);
                } else throw new Error();
            }
            else if (slug === 'rgb-to-hex') {
                const matches = val.match(/\d+/g);
                if (matches && matches.length >= 3) {
                    const r = parseInt(matches[0]), g = parseInt(matches[1]), b = parseInt(matches[2]);
                    if (r <= 255 && g <= 255 && b <= 255) {
                        const hex = rgbToHex(r, g, b);
                        setPreviewColor(hex);
                        setOutput(hex);
                    } else throw new Error();
                } else throw new Error();
            }
            else if (slug === 'hex-to-hsl') {
                const rgb = hexToRgb(val.trim());
                if (rgb) {
                    const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
                    setPreviewColor(val.trim().startsWith('#') ? val.trim() : '#' + val.trim());
                    setOutput(`hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`);
                } else throw new Error();
            }
            else if (slug === 'hsl-to-hex') {
                const matches = val.match(/\d+/g);
                if (matches && matches.length >= 3) {
                    const h = parseInt(matches[0]), s = parseInt(matches[1]), l = parseInt(matches[2]);
                    const rgb = hslToRgb(h, s, l);
                    const hex = rgbToHex(rgb.r, rgb.g, rgb.b);
                    setPreviewColor(hex);
                    setOutput(hex);
                } else throw new Error();
            }
            else if (slug === 'color-code-converter') {
                // Determine input type automatically
                let hex = '#000000';
                if (val.includes('rgb')) {
                    const matches = val.match(/\d+/g);
                    if (matches && matches.length >= 3) hex = rgbToHex(parseInt(matches[0]), parseInt(matches[1]), parseInt(matches[2]));
                } else if (val.includes('hsl')) {
                    const matches = val.match(/\d+/g);
                    if (matches && matches.length >= 3) {
                        const rgb = hslToRgb(parseInt(matches[0]), parseInt(matches[1]), parseInt(matches[2]));
                        hex = rgbToHex(rgb.r, rgb.g, rgb.b);
                    }
                } else {
                    let h = val.replace('#', '');
                    if (h.length === 3 || h.length === 6) hex = '#' + h;
                }

                const rgb = hexToRgb(hex);
                if (rgb) {
                    const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
                    setPreviewColor(hex);
                    setOutput(`HEX: ${hex}\nRGB: rgb(${rgb.r}, ${rgb.g}, ${rgb.b})\nHSL: hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`);
                } else throw new Error();
            }
            else {
                setOutput('Format not fully supported yet in this sandbox.');
            }
        } catch (e) {
            setError(true);
            setOutput('Invalid color format');
        }
    };

    useEffect(() => {
        convertColor(input);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [input, slug]);

    const handleCopy = () => {
        if (output && !error) navigator.clipboard.writeText(output);
    };

    return (
        <div className={s.wrapper}>
            <div className={s.converterGrid}>
                {/* Input Panel */}
                <div className={`${s.panel} ${s.panelFrom}`}>
                    <div className={s.formGroup}>
                        <label className={s.label}>Input Color ({slug.split('-')[0].toUpperCase()})</label>
                        <div className={s.inputWrapper}>
                            <input
                                type="text"
                                className={s.input}
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                placeholder={slug.includes('rgb') ? 'e.g. 59, 130, 246' : slug.includes('hsl') ? 'e.g. 217, 91, 60' : 'e.g. #3b82f6'}
                                style={{ borderColor: error ? '#ef4444' : '' }}
                            />
                        </div>
                    </div>

                    {/* Live Preview Swatch */}
                    <div style={{ marginTop: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                        <span className={s.label}>Live Preview</span>
                        <div
                            style={{
                                width: '100%',
                                height: '120px',
                                borderRadius: 'var(--radius-md)',
                                backgroundColor: error ? 'transparent' : previewColor,
                                border: '1px solid var(--border-color)',
                                transition: 'background-color 0.3s ease',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center'
                            }}
                        >
                            {error && <span style={{ color: 'var(--text-muted)' }}>Invalid Color</span>}
                        </div>
                    </div>
                </div>

                {/* Switcher Icon */}
                <div className={s.switchWrapper}>
                    <button className={s.switchBtn} onClick={() => setInput(output.split('\n')[0].replace('HEX: ', ''))} title="Swap Values" disabled={error}>
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M7 10v12"></path>
                            <path d="M15 5.88 14 14"></path>
                            <path d="m11 14-4 4-4-4"></path>
                            <path d="m19 10 4-4-4-4"></path>
                        </svg>
                    </button>
                </div>

                {/* Output Panel */}
                <div className={`${s.panel} ${s.panelTo}`}>
                    <div className={s.formGroup} style={{ flex: 1 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                            <label className={s.label}>Converted Result</label>
                            <button
                                onClick={handleCopy}
                                style={{ background: 'transparent', border: 'none', color: 'var(--primary)', cursor: 'pointer', fontSize: '0.9rem' }}
                                disabled={error || !output}
                            >
                                Copy
                            </button>
                        </div>
                        <div className={s.inputWrapper} style={{ height: 'calc(100% - 2rem)' }}>
                            <textarea
                                className={s.input}
                                value={output}
                                readOnly
                                style={{
                                    height: '100%',
                                    resize: 'none',
                                    paddingTop: '1rem',
                                    color: error ? '#ef4444' : 'var(--foreground)',
                                    lineHeight: '1.8'
                                }}
                            />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
