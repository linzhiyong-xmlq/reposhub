'use client';

import React, { useState, useRef, ChangeEvent, DragEvent, useEffect } from 'react';
import imageCompression from 'browser-image-compression';
import { Tool } from '../../../lib/tools';
import s from './MediaTools.module.css';

interface Props {
    tool?: Tool;
}

export default function SharedImageEngine({ tool }: Props) {
    const slug = tool?.slug || 'image-compressor';
    const toolTitle = tool?.name || 'Image Tool';

    // Modes detection based on slug
    const isCompressor = slug.includes('compressor');
    const isConverter = slug.includes('converter') || slug.includes('-to-');
    const isResizer = slug.includes('resizer');

    // State
    const [originalFile, setOriginalFile] = useState<File | null>(null);
    const [originalUrl, setOriginalUrl] = useState<string>('');
    const [processedUrl, setProcessedUrl] = useState<string>('');
    const [processedBlob, setProcessedBlob] = useState<Blob | null>(null);

    const [isDragging, setIsDragging] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Form Config State
    const [targetFormat, setTargetFormat] = useState<string>('image/jpeg');
    const [quality, setQuality] = useState<number>(0.8);
    const [width, setWidth] = useState<string>('');
    const [height, setHeight] = useState<string>('');

    // Pre-populate target format based on slug
    useEffect(() => {
        if (slug.includes('to-png') || slug.includes('png-converter')) setTargetFormat('image/png');
        if (slug.includes('to-webp') || slug.includes('webp-converter')) setTargetFormat('image/webp');
        if (slug.includes('to-jpg') || slug.includes('jpg-converter')) setTargetFormat('image/jpeg');
    }, [slug]);

    const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            loadFile(e.target.files[0]);
        }
    };

    const handleDrop = (e: DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setIsDragging(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            const file = e.dataTransfer.files[0];
            if (file.type.startsWith('image/')) {
                loadFile(file);
            } else {
                alert('Please upload an image file.');
            }
        }
    };

    const loadFile = (file: File) => {
        setOriginalFile(file);
        const url = URL.createObjectURL(file);
        setOriginalUrl(url);
        setProcessedUrl('');
        setProcessedBlob(null);

        // Extract dimension details
        const img = new Image();
        img.onload = () => {
            setWidth(img.width.toString());
            setHeight(img.height.toString());
        };
        img.src = url;
    };

    const processImage = async () => {
        if (!originalFile) return;
        setIsProcessing(true);

        try {
            // Priority 1: Smart Compression
            if (isCompressor) {
                const options = {
                    maxSizeMB: 1,          // Aim for under 1MB, or dynamically adjust
                    maxWidthOrHeight: 1920, // Reasonable cap
                    useWebWorker: true,
                    initialQuality: quality
                };
                const compressedFile = await imageCompression(originalFile, options);
                setProcessedBlob(compressedFile);
                setProcessedUrl(URL.createObjectURL(compressedFile));
            }
            // Priority 2: Resize or Format Conversion using Canvas
            else {
                const img = new Image();
                img.src = originalUrl;
                await new Promise((resolve) => { img.onload = resolve; });

                const canvas = document.createElement('canvas');
                const ctx = canvas.getContext('2d');
                if (!ctx) throw new Error("Could not get canvas context");

                // Determine final dimensions
                const finalWidth = isResizer && width ? parseInt(width) : img.width;
                const finalHeight = isResizer && height ? parseInt(height) : img.height;

                canvas.width = finalWidth;
                canvas.height = finalHeight;

                // Draw image
                ctx.drawImage(img, 0, 0, finalWidth, finalHeight);

                // Export
                const blob = await new Promise<Blob | null>((resolve) => {
                    canvas.toBlob((b) => resolve(b), targetFormat, quality);
                });

                if (blob) {
                    setProcessedBlob(blob);
                    setProcessedUrl(URL.createObjectURL(blob));
                }
            }
        } catch (error) {
            console.error("Image processing failed:", error);
            alert("Failed to process image.");
        } finally {
            setIsProcessing(false);
        }
    };

    const handleDownload = () => {
        if (!processedBlob) return;
        const url = URL.createObjectURL(processedBlob);
        const a = document.createElement('a');

        let ext = 'jpg';
        if (targetFormat === 'image/png') ext = 'png';
        if (targetFormat === 'image/webp') ext = 'webp';

        const outputName = originalFile ? originalFile.name.replace(/\.[^/.]+$/, "") + `-processed.${ext}` : `image-processed.${ext}`;

        a.href = url;
        a.download = outputName;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    const formatBytes = (bytes: number, decimals = 2) => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const dm = decimals < 0 ? 0 : decimals;
        const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
    };

    return (
        <div className={s.wrapper}>

            <div className={s.panel}>

                {!originalFile ? (
                    <div
                        className={`${s.dropzone} ${isDragging ? s.dropzoneDragging : ''}`}
                        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                        onDragLeave={() => setIsDragging(false)}
                        onDrop={handleDrop}
                        onClick={() => fileInputRef.current?.click()}
                    >
                        <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            ref={fileInputRef}
                            onChange={handleFileChange}
                            style={{ display: 'none' }}
                        />
                        <svg className={s.uploadIcon} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                        </svg>
                        <div>
                            <p className={s.dropText}>Click or drag an image here</p>
                            <p className={s.dropSubtext}>All processing is done locally in your browser. No files are uploaded.</p>
                        </div>
                    </div>
                ) : (
                    <div className={s.previewSection}>
                        <div className={s.previewImageWrapper}>
                            <img src={processedUrl || originalUrl} alt="Preview" className={s.previewImage} />
                        </div>

                        <div className={s.optionsGrid}>

                            {/* Format & Quality Configuration */}
                            {(!isCompressor || isConverter) && (
                                <div className={s.formGroup}>
                                    <label className={s.label}>Target Format</label>
                                    <select
                                        className={s.select}
                                        value={targetFormat}
                                        onChange={(e) => setTargetFormat(e.target.value)}
                                        disabled={isProcessing}
                                    >
                                        <option value="image/jpeg">JPG / JPEG</option>
                                        <option value="image/png">PNG</option>
                                        <option value="image/webp">WEBP</option>
                                    </select>
                                </div>
                            )}

                            {(isCompressor || targetFormat === 'image/jpeg' || targetFormat === 'image/webp') && (
                                <div className={s.formGroup}>
                                    <label className={s.label}>Quality ({Math.round(quality * 100)}%)</label>
                                    <input
                                        type="range"
                                        min="0.1"
                                        max="1"
                                        step="0.05"
                                        value={quality}
                                        onChange={(e) => setQuality(parseFloat(e.target.value))}
                                        disabled={isProcessing}
                                        style={{ accentColor: 'var(--primary)', height: '8px', cursor: 'pointer' }}
                                    />
                                </div>
                            )}

                            {/* Resize Configuration */}
                            {isResizer && (
                                <>
                                    <div className={s.formGroup}>
                                        <label className={s.label}>Width (px)</label>
                                        <input
                                            type="number"
                                            className={s.input}
                                            value={width}
                                            onChange={(e) => setWidth(e.target.value)}
                                            disabled={isProcessing}
                                            placeholder="Auto"
                                        />
                                    </div>
                                    <div className={s.formGroup}>
                                        <label className={s.label}>Height (px)</label>
                                        <input
                                            type="number"
                                            className={s.input}
                                            value={height}
                                            onChange={(e) => setHeight(e.target.value)}
                                            disabled={isProcessing}
                                            placeholder="Auto"
                                        />
                                    </div>
                                </>
                            )}
                        </div>

                        <hr className={s.divider} style={{ borderColor: 'var(--border-color)', margin: '0' }} />

                        <div className={s.actionRow}>
                            <div className={s.statsText}>
                                Original: <span className={s.statsHighlight}>{formatBytes(originalFile.size)}</span>
                                {processedBlob && (
                                    <> &rarr; New: <span className={s.statsHighlight} style={{ color: processedBlob.size < originalFile.size ? '#10b981' : 'inherit' }}>{formatBytes(processedBlob.size)}</span></>
                                )}
                            </div>

                            <div className={s.btnGroup}>
                                <button className={s.btnSecondary} onClick={() => { setOriginalFile(null); setProcessedUrl(''); setProcessedBlob(null); }}>
                                    Change Image
                                </button>

                                {!processedBlob ? (
                                    <button className={s.btnPrimary} onClick={processImage} disabled={isProcessing}>
                                        {isProcessing ? (
                                            <>
                                                <svg className={s.spinner} viewBox="0 0 50 50">
                                                    <circle cx="25" cy="25" r="20" fill="none"></circle>
                                                </svg>
                                                Processing...
                                            </>
                                        ) : 'Process Image'}
                                    </button>
                                ) : (
                                    <button className={s.btnPrimary} onClick={handleDownload}>
                                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                                            <polyline points="7 10 12 15 17 10"></polyline>
                                            <line x1="12" y1="15" x2="12" y2="3"></line>
                                        </svg>
                                        Download Image
                                    </button>
                                )}
                            </div>
                        </div>

                    </div>
                )}
            </div>
        </div>
    );
}
