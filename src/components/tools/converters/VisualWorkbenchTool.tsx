'use client';

import React, { ChangeEvent, MouseEvent, useEffect, useMemo, useRef, useState } from 'react';
import QRCode from 'qrcode';
import { Tool } from '../../../lib/tools';
import s from '../media/MediaTools.module.css';

interface Props {
    tool?: Tool;
}

type QrItem = { label: string; url: string };
type Rect = { x: number; y: number; width: number; height: number };
type Annotation = { id: string; type: 'box' | 'arrow'; label: string; color: string; rect: Rect };

function hexToRgb(hex: string) {
    const value = hex.replace('#', '').trim();
    const full = value.length === 3 ? value.split('').map((char) => char + char).join('') : value;
    return { r: parseInt(full.slice(0, 2), 16), g: parseInt(full.slice(2, 4), 16), b: parseInt(full.slice(4, 6), 16) };
}

function luminance(hex: string) {
    const { r, g, b } = hexToRgb(hex);
    const values = [r, g, b].map((value) => {
        const normalized = value / 255;
        return normalized <= 0.03928 ? normalized / 12.92 : ((normalized + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * values[0] + 0.7152 * values[1] + 0.0722 * values[2];
}

function contrastRatio(a: string, b: string) {
    const light = Math.max(luminance(a), luminance(b));
    const dark = Math.min(luminance(a), luminance(b));
    return (light + 0.05) / (dark + 0.05);
}

function normalizeRect(rect: Rect): Rect {
    return {
        x: rect.width < 0 ? rect.x + rect.width : rect.x,
        y: rect.height < 0 ? rect.y + rect.height : rect.y,
        width: Math.abs(rect.width),
        height: Math.abs(rect.height),
    };
}

export default function VisualWorkbenchTool({ tool }: Props) {
    const slug = tool?.slug || 'color-contrast-checker';
    const fileInputRef = useRef<HTMLInputElement>(null);
    const previewRef = useRef<HTMLDivElement>(null);
    const [foreground, setForeground] = useState('#111827');
    const [background, setBackground] = useState('#ffffff');
    const [shadow, setShadow] = useState({ x: 0, y: 12, blur: 24, spread: 0, color: '#0F172A33' });
    const [qrInput, setQrInput] = useState('https://example.com\nhttps://openai.com');
    const [qrItems, setQrItems] = useState<QrItem[]>([]);
    const [fileUrl, setFileUrl] = useState('');
    const [histogram, setHistogram] = useState<number[]>([]);
    const [imageSize, setImageSize] = useState({ width: 0, height: 0 });
    const [annotationType, setAnnotationType] = useState<'box' | 'arrow'>('box');
    const [annotationText, setAnnotationText] = useState('Review');
    const [annotationColor, setAnnotationColor] = useState('#EF4444');
    const [annotations, setAnnotations] = useState<Annotation[]>([]);
    const [activeAnnotationId, setActiveAnnotationId] = useState('');
    const [draftRect, setDraftRect] = useState<Rect | null>(null);
    const [dragMode, setDragMode] = useState<'draw' | 'move' | null>(null);
    const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
    const [originalRect, setOriginalRect] = useState<Rect | null>(null);
    const [zoom, setZoom] = useState(1);
    const [history, setHistory] = useState<Annotation[][]>([]);

    useEffect(() => {
        if (slug !== 'screenshot-annotation-tool') return;
        const onKeyDown = (event: KeyboardEvent) => {
            if ((event.key === 'Delete' || event.key === 'Backspace') && activeAnnotationId) {
                setHistory((current) => [...current, annotations]);
                setAnnotations((current) => current.filter((item) => item.id !== activeAnnotationId));
                setActiveAnnotationId('');
            }
            if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'z') {
                event.preventDefault();
                setHistory((current) => {
                    const previous = current[current.length - 1];
                    if (previous) {
                        setAnnotations(previous);
                    }
                    return current.slice(0, -1);
                });
            }
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [activeAnnotationId, annotations, slug]);

    const ratio = useMemo(() => contrastRatio(foreground, background), [background, foreground]);
    const palettePairs = useMemo(() => {
        if (slug !== 'palette-accessibility-checker') return '';
        const colors = qrInput.split(/[\s,]+/).map((item) => item.trim()).filter((item) => /^#?[0-9a-f]{6}$/i.test(item)).map((item) => item.startsWith('#') ? item : `#${item}`);
        return colors.flatMap((color, index) => colors.slice(index + 1).map((other) => `${color} vs ${other}: ${contrastRatio(color, other).toFixed(2)}:1`)).join('\n');
    }, [qrInput, slug]);

    useEffect(() => {
        if (slug !== 'qr-batch-generator') return;
        const items = qrInput.split('\n').map((line) => line.trim()).filter(Boolean);
        Promise.all(items.map(async (item) => ({ label: item, url: await QRCode.toDataURL(item, { margin: 1, width: 180 }) })))
            .then(setQrItems)
            .catch(() => setQrItems([]));
    }, [qrInput, slug]);

    const scale = useMemo(() => {
        if (!previewRef.current || !imageSize.width || !imageSize.height) return 1;
        const bounds = previewRef.current.getBoundingClientRect();
        return Math.min(bounds.width / imageSize.width, (400 * zoom) / imageSize.height);
    }, [fileUrl, imageSize.height, imageSize.width, zoom]);

    const canvasPoint = (event: MouseEvent<HTMLDivElement>) => {
        const bounds = previewRef.current?.getBoundingClientRect();
        if (!bounds || !imageSize.width) return { x: 0, y: 0 };
        const localScale = imageSize.width / bounds.width;
        return { x: (event.clientX - bounds.left) * localScale, y: (event.clientY - bounds.top) * localScale };
    };

    const handleImageUpload = async (event: ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;
        const url = URL.createObjectURL(file);
        setFileUrl(url);
        const img = new Image();
        img.onload = () => {
            setImageSize({ width: img.width, height: img.height });
            setAnnotations([]);
            setActiveAnnotationId('');
            setHistory([]);
            setZoom(1);
            if (slug === 'image-histogram-viewer') {
                const canvas = document.createElement('canvas');
                canvas.width = img.width;
                canvas.height = img.height;
                const ctx = canvas.getContext('2d');
                if (!ctx) return;
                ctx.drawImage(img, 0, 0);
                const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
                const bins = Array.from({ length: 16 }, () => 0);
                for (let i = 0; i < data.length; i += 4) {
                    const brightness = Math.round((data[i] + data[i + 1] + data[i + 2]) / 3);
                    bins[Math.min(15, Math.floor(brightness / 16))] += 1;
                }
                setHistogram(bins);
            }
        };
        img.src = url;
    };

    const beginInteraction = (event: MouseEvent<HTMLDivElement>) => {
        if (slug !== 'screenshot-annotation-tool' || !fileUrl) return;
        const point = canvasPoint(event);
        const active = annotations.find((item) => item.id === activeAnnotationId);
        if (active) {
            const rect = normalizeRect(active.rect);
            if (point.x >= rect.x && point.x <= rect.x + rect.width && point.y >= rect.y && point.y <= rect.y + rect.height) {
                setDragMode('move');
                setDragStart(point);
                setOriginalRect(rect);
                return;
            }
        }
        setDragMode('draw');
        setDragStart(point);
        setDraftRect({ x: point.x, y: point.y, width: 0, height: 0 });
    };

    const moveInteraction = (event: MouseEvent<HTMLDivElement>) => {
        if (!dragMode) return;
        const point = canvasPoint(event);
        if (dragMode === 'draw') {
            setDraftRect({ x: dragStart.x, y: dragStart.y, width: point.x - dragStart.x, height: point.y - dragStart.y });
            return;
        }
        if (dragMode === 'move' && activeAnnotationId && originalRect) {
            const dx = point.x - dragStart.x;
            const dy = point.y - dragStart.y;
            setAnnotations((current) => current.map((item) => item.id === activeAnnotationId ? { ...item, rect: { ...originalRect, x: originalRect.x + dx, y: originalRect.y + dy } } : item));
        }
    };

    const endInteraction = () => {
        if (dragMode === 'draw' && draftRect) {
            setHistory((current) => [...current, annotations]);
            const next: Annotation = {
                id: crypto.randomUUID(),
                type: annotationType,
                label: annotationText || 'Annotation',
                color: annotationColor,
                rect: normalizeRect(draftRect),
            };
            setAnnotations((current) => [...current, next]);
            setActiveAnnotationId(next.id);
            setDraftRect(null);
        }
        if (dragMode === 'move' && activeAnnotationId) {
            setHistory((current) => [...current, annotations]);
        }
        setDragMode(null);
        setOriginalRect(null);
    };

    const drawArrow = (ctx: CanvasRenderingContext2D, rect: Rect, color: string) => {
        const startX = rect.x;
        const startY = rect.y + rect.height;
        const endX = rect.x + rect.width;
        const endY = rect.y;
        ctx.strokeStyle = color;
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(startX, startY);
        ctx.lineTo(endX, endY);
        ctx.stroke();
        const angle = Math.atan2(endY - startY, endX - startX);
        const arrowLength = 20;
        ctx.beginPath();
        ctx.moveTo(endX, endY);
        ctx.lineTo(endX - arrowLength * Math.cos(angle - Math.PI / 6), endY - arrowLength * Math.sin(angle - Math.PI / 6));
        ctx.lineTo(endX - arrowLength * Math.cos(angle + Math.PI / 6), endY - arrowLength * Math.sin(angle + Math.PI / 6));
        ctx.closePath();
        ctx.fill();
    };

    const downloadAnnotated = async () => {
        if (!fileUrl || !annotations.length) return;
        const img = new Image();
        img.onload = () => {
            const canvas = document.createElement('canvas');
            canvas.width = img.width;
            canvas.height = img.height;
            const ctx = canvas.getContext('2d');
            if (!ctx) return;
            ctx.drawImage(img, 0, 0);
            ctx.lineWidth = Math.max(4, img.width / 300);
            ctx.font = `600 ${Math.max(18, img.width / 30)}px sans-serif`;
            annotations.forEach((annotation) => {
                const rect = normalizeRect(annotation.rect);
                ctx.strokeStyle = annotation.color;
                ctx.fillStyle = annotation.color;
                if (annotation.type === 'box') ctx.strokeRect(rect.x, rect.y, rect.width, rect.height);
                else drawArrow(ctx, rect, annotation.color);
                const labelWidth = Math.max(120, ctx.measureText(annotation.label).width + 24);
                const labelY = Math.max(0, rect.y - 42);
                ctx.fillRect(rect.x, labelY, labelWidth, 36);
                ctx.fillStyle = '#FFFFFF';
                ctx.fillText(annotation.label, rect.x + 12, labelY + 24);
            });
            canvas.toBlob((blob) => {
                if (!blob) return;
                const url = URL.createObjectURL(blob);
                const anchor = document.createElement('a');
                anchor.href = url;
                anchor.download = 'annotated-screenshot.png';
                document.body.appendChild(anchor);
                anchor.click();
                document.body.removeChild(anchor);
                URL.revokeObjectURL(url);
            }, 'image/png');
        };
        img.src = fileUrl;
    };

    return (
        <div className={s.wrapper}>
            <div className={s.panel}>
                {(slug === 'color-contrast-checker' || slug === 'palette-accessibility-checker') && (
                    <>
                        <div className={s.optionsGrid}>
                            {slug === 'color-contrast-checker' ? (
                                <>
                                    <div className={s.formGroup}>
                                        <label className={s.label}>Foreground</label>
                                        <input className={s.input} value={foreground} onChange={(e) => setForeground(e.target.value)} />
                                    </div>
                                    <div className={s.formGroup}>
                                        <label className={s.label}>Background</label>
                                        <input className={s.input} value={background} onChange={(e) => setBackground(e.target.value)} />
                                    </div>
                                </>
                            ) : (
                                <textarea className={s.input} value={qrInput} onChange={(e) => setQrInput(e.target.value)} style={{ minHeight: '140px' }} />
                            )}
                        </div>
                        <div className={s.previewImageWrapper} style={{ background }}>
                            <div style={{ color: foreground, fontSize: '2rem', fontWeight: 700 }}>Aa</div>
                        </div>
                        <textarea className={s.input} readOnly value={slug === 'color-contrast-checker' ? `Contrast ratio: ${ratio.toFixed(2)}:1\nAA normal text: ${ratio >= 4.5 ? 'Pass' : 'Fail'}\nAAA normal text: ${ratio >= 7 ? 'Pass' : 'Fail'}` : palettePairs || 'Enter hex colors separated by spaces or new lines.'} style={{ minHeight: '120px' }} />
                    </>
                )}

                {slug === 'box-shadow-visual-editor' && (
                    <>
                        <div className={s.optionsGrid}>
                            {(['x', 'y', 'blur', 'spread'] as const).map((key) => (
                                <div key={key} className={s.formGroup}>
                                    <label className={s.label}>{key}</label>
                                    <input className={s.input} value={shadow[key]} onChange={(e) => setShadow({ ...shadow, [key]: Number(e.target.value) })} />
                                </div>
                            ))}
                            <div className={s.formGroup}>
                                <label className={s.label}>Color</label>
                                <input className={s.input} value={shadow.color} onChange={(e) => setShadow({ ...shadow, color: e.target.value })} />
                            </div>
                        </div>
                        <div className={s.previewImageWrapper} style={{ background: '#E2E8F0' }}>
                            <div style={{ width: 180, height: 120, borderRadius: 24, background: '#fff', boxShadow: `${shadow.x}px ${shadow.y}px ${shadow.blur}px ${shadow.spread}px ${shadow.color}` }} />
                        </div>
                        <textarea className={s.input} readOnly value={`box-shadow: ${shadow.x}px ${shadow.y}px ${shadow.blur}px ${shadow.spread}px ${shadow.color};`} style={{ minHeight: '100px' }} />
                    </>
                )}

                {slug === 'qr-batch-generator' && (
                    <>
                        <textarea className={s.input} value={qrInput} onChange={(e) => setQrInput(e.target.value)} style={{ minHeight: '140px' }} />
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
                            {qrItems.map((item) => (
                                <div key={item.label} style={{ textAlign: 'center' }}>
                                    <img src={item.url} alt={item.label} width={180} height={180} />
                                    <div style={{ marginTop: '0.5rem', fontSize: '0.85rem' }}>{item.label}</div>
                                    <a href={item.url} download={`${item.label.replace(/[^a-z0-9]+/gi, '-').toLowerCase() || 'qr'}.png`} className={s.btnPrimary}>Download</a>
                                </div>
                            ))}
                        </div>
                    </>
                )}

                {(slug === 'screenshot-annotation-tool' || slug === 'image-histogram-viewer') && (
                    <>
                        <div className={s.dropzone} onClick={() => fileInputRef.current?.click()}>
                            <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImageUpload} style={{ display: 'none' }} />
                            <div className={s.dropText}>Upload an image</div>
                        </div>
                        {slug === 'screenshot-annotation-tool' && (
                            <>
                                <div className={s.optionsGrid}>
                                    <div className={s.formGroup}>
                                        <label className={s.label}>Type</label>
                                        <select className={s.select} value={annotationType} onChange={(e) => setAnnotationType(e.target.value as 'box' | 'arrow')}>
                                            <option value="box">Box</option>
                                            <option value="arrow">Arrow</option>
                                        </select>
                                    </div>
                                    <div className={s.formGroup}>
                                        <label className={s.label}>Label</label>
                                        <input className={s.input} value={annotationText} onChange={(e) => setAnnotationText(e.target.value)} />
                                    </div>
                                    <div className={s.formGroup}>
                                        <label className={s.label}>Color</label>
                                        <input className={s.input} value={annotationColor} onChange={(e) => setAnnotationColor(e.target.value)} />
                                    </div>
                                    <div className={s.formGroup}>
                                        <label className={s.label}>Zoom ({Math.round(zoom * 100)}%)</label>
                                        <input type="range" min="0.5" max="2" step="0.1" value={zoom} onChange={(e) => setZoom(Number(e.target.value))} />
                                    </div>
                                </div>
                                <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                                    Drag on empty space to create a new annotation. Drag the active annotation itself to move it.
                                </div>
                            </>
                        )}
                        {fileUrl && (
                            <div
                                ref={previewRef}
                                className={s.previewImageWrapper}
                                style={{ position: 'relative', cursor: slug === 'screenshot-annotation-tool' ? 'crosshair' : 'default' }}
                                onMouseDown={beginInteraction}
                                onMouseMove={moveInteraction}
                                onMouseUp={endInteraction}
                                onMouseLeave={endInteraction}
                            >
                                <img src={fileUrl} alt="Preview" className={s.previewImage} />
                                {slug === 'screenshot-annotation-tool' && [...annotations, ...(draftRect ? [{ id: 'draft', type: annotationType, label: annotationText, color: annotationColor, rect: normalizeRect(draftRect) }] : [])].map((annotation) => {
                                    const rect = normalizeRect(annotation.rect);
                                    const styleRect = { left: rect.x * scale, top: rect.y * scale, width: rect.width * scale, height: rect.height * scale };
                                    const active = annotation.id === activeAnnotationId;
                                    return (
                                        <React.Fragment key={annotation.id}>
                                            {annotation.type === 'box' ? (
                                                <div style={{ position: 'absolute', ...styleRect, border: `4px solid ${active ? '#F59E0B' : annotation.color}`, borderRadius: 16 }} />
                                            ) : (
                                                <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
                                                    <defs>
                                                        <marker id={`arrow-head-${annotation.id}`} markerWidth="10" markerHeight="10" refX="7" refY="3" orient="auto">
                                                            <polygon points="0 0, 8 3, 0 6" fill={active ? '#F59E0B' : annotation.color} />
                                                        </marker>
                                                    </defs>
                                                    <line x1={styleRect.left} y1={styleRect.top + styleRect.height} x2={styleRect.left + styleRect.width} y2={styleRect.top} stroke={active ? '#F59E0B' : annotation.color} strokeWidth="4" markerEnd={`url(#arrow-head-${annotation.id})`} />
                                                </svg>
                                            )}
                                            <button
                                                onClick={() => {
                                                    setActiveAnnotationId(annotation.id);
                                                    setAnnotationColor(annotation.color);
                                                    setAnnotationText(annotation.label);
                                                }}
                                                style={{ position: 'absolute', left: styleRect.left, top: Math.max(0, styleRect.top - 38), background: active ? '#F59E0B' : annotation.color, color: '#fff', padding: '0.4rem 0.7rem', borderRadius: 999, border: 'none', cursor: 'pointer' }}
                                            >
                                                {annotation.label}
                                            </button>
                                        </React.Fragment>
                                    );
                                })}
                            </div>
                        )}
                        {slug === 'screenshot-annotation-tool' && (
                            <>
                                <div style={{ display: 'grid', gap: '0.75rem' }}>
                                    {annotations.map((annotation, index) => (
                                        <div key={annotation.id} style={{ display: 'grid', gridTemplateColumns: '1fr auto auto', gap: '0.5rem', alignItems: 'center' }}>
                                            <button className={s.btnSecondary} onClick={() => { setActiveAnnotationId(annotation.id); setAnnotationColor(annotation.color); setAnnotationText(annotation.label); }}>
                                                {index + 1}. {annotation.type} - {annotation.label}
                                            </button>
                                            <button className={s.iconBtn} onClick={() => setAnnotations((current) => current.filter((item) => item.id !== annotation.id))}>Del</button>
                                            <button className={s.iconBtn} onClick={() => setAnnotations((current) => current.map((item) => item.id === annotation.id ? { ...item, color: annotationColor, label: annotationText } : item))}>Upd</button>
                                        </div>
                                    ))}
                                </div>
                                <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                                    <button
                                        className={s.btnSecondary}
                                        onClick={() => {
                                            const previous = history[history.length - 1];
                                            if (!previous) return;
                                            setAnnotations(previous);
                                            setHistory((current) => current.slice(0, -1));
                                        }}
                                    >
                                        Undo
                                    </button>
                                    {annotations.length > 0 && <button className={s.btnPrimary} onClick={() => void downloadAnnotated()}>Download Annotated Image</button>}
                                </div>
                            </>
                        )}
                        {slug === 'image-histogram-viewer' && histogram.length > 0 && (
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(16, 1fr)', gap: '0.35rem', alignItems: 'end', minHeight: 180 }}>
                                {histogram.map((value, index) => (
                                    <div key={index} style={{ height: `${(value / Math.max(...histogram)) * 160}px`, background: '#2563EB', borderRadius: 6 }} />
                                ))}
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}
