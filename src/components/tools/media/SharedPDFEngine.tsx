'use client';

import React, { useState, useRef, DragEvent } from 'react';
import { PDFDocument } from 'pdf-lib';
import { Tool } from '../../../lib/tools';
import s from './MediaTools.module.css';

interface Props {
    tool?: Tool;
}

export default function SharedPDFEngine({ tool }: Props) {
    const slug = tool?.slug || 'pdf-merger';
    const toolTitle = tool?.name || 'PDF Tool';

    const isMerger = slug.includes('merge');
    // Note: Other operations like splitting or watermark can be added here

    // State
    const [files, setFiles] = useState<File[]>([]);
    const [isDragging, setIsDragging] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);
    const [processedUrl, setProcessedUrl] = useState<string>('');
    const [processedBlob, setProcessedBlob] = useState<Blob | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            addFiles(Array.from(e.target.files));
        }
    };

    const handleDrop = (e: DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setIsDragging(false);
        if (e.dataTransfer.files) {
            addFiles(Array.from(e.dataTransfer.files));
        }
    };

    const addFiles = (newFiles: File[]) => {
        const validFiles = newFiles.filter(f => f.type === 'application/pdf');
        if (validFiles.length < newFiles.length) {
            alert('Some files were rejected. Please only upload PDFs.');
        }

        if (isMerger) {
            setFiles(prev => [...prev, ...validFiles]);
        } else {
            setFiles([validFiles[0]]); // single file mode
        }
        setProcessedUrl('');
        setProcessedBlob(null);
    };

    const removeFile = (index: number) => {
        setFiles(prev => prev.filter((_, i) => i !== index));
    };

    const processPDF = async () => {
        if (files.length === 0) return;
        setIsProcessing(true);

        try {
            if (isMerger && files.length > 1) {
                const mergedPdf = await PDFDocument.create();

                for (const file of files) {
                    const arrayBuffer = await file.arrayBuffer();
                    const pdfDoc = await PDFDocument.load(arrayBuffer);
                    const copiedPages = await mergedPdf.copyPages(pdfDoc, pdfDoc.getPageIndices());
                    copiedPages.forEach((page) => {
                        mergedPdf.addPage(page);
                    });
                }

                const pdfBytes = await mergedPdf.save();
                const blob = new Blob([pdfBytes as any], { type: 'application/pdf' });
                setProcessedBlob(blob);
                setProcessedUrl(URL.createObjectURL(blob));
            } else {
                // Future modes implementation goes here
                alert("Please add at least two PDFs to merge.");
            }
        } catch (error) {
            console.error("PDF processing failed:", error);
            alert("Failed to process PDF files.");
        } finally {
            setIsProcessing(false);
        }
    };

    const handleDownload = () => {
        if (!processedBlob) return;
        const a = document.createElement('a');
        a.href = processedUrl;
        a.download = isMerger ? 'merged-document.pdf' : 'processed-document.pdf';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
    };

    const formatBytes = (bytes: number, decimals = 1) => {
        if (bytes === 0) return '0 B';
        const k = 1024;
        const dm = decimals < 0 ? 0 : decimals;
        const sizes = ['B', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
    };

    return (
        <div className={s.wrapper}>

            <div className={s.panel}>

                {files.length === 0 ? (
                    <div
                        className={`${s.dropzone} ${isDragging ? s.dropzoneDragging : ''}`}
                        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                        onDragLeave={() => setIsDragging(false)}
                        onDrop={handleDrop}
                        onClick={() => fileInputRef.current?.click()}
                    >
                        <input
                            type="file"
                            accept="application/pdf"
                            multiple={isMerger}
                            className="hidden"
                            ref={fileInputRef}
                            onChange={handleFileChange}
                            style={{ display: 'none' }}
                        />
                        <svg className={s.uploadIcon} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        <div>
                            <p className={s.dropText}>Click or drag PDF {isMerger ? 'files' : 'file'} here</p>
                            <p className={s.dropSubtext}>Fully offline processing. Your files never leave your device.</p>
                        </div>
                    </div>
                ) : (
                    <div className={s.previewSection}>

                        {/* Selected Files List */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxHeight: '300px', overflowY: 'auto' }}>
                            {files.map((file, i) => (
                                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--background)', padding: '0.75rem 1rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', overflow: 'hidden' }}>
                                        <span style={{ fontWeight: 600, color: 'var(--text-muted)' }}>{i + 1}</span>
                                        <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '300px' }}>{file.name}</span>
                                        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{formatBytes(file.size)}</span>
                                    </div>
                                    {!processedBlob && (
                                        <button onClick={() => removeFile(i)} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer' }}>
                                            ✕
                                        </button>
                                    )}
                                </div>
                            ))}
                        </div>

                        {isMerger && !processedBlob && (
                            <button
                                onClick={() => fileInputRef.current?.click()}
                                style={{ background: 'transparent', border: '1px dashed var(--border-color)', borderRadius: 'var(--radius-sm)', padding: '0.75rem', color: 'var(--primary)', fontWeight: 500, cursor: 'pointer' }}
                            >
                                + Add More PDFs
                                <input
                                    type="file"
                                    accept="application/pdf"
                                    multiple
                                    className="hidden"
                                    ref={fileInputRef}
                                    onChange={handleFileChange}
                                    style={{ display: 'none' }}
                                />
                            </button>
                        )}

                        <hr className={s.divider} style={{ borderColor: 'var(--border-color)', margin: '0.5rem 0' }} />

                        <div className={s.actionRow}>
                            <div className={s.statsText}>
                                {processedBlob ? (
                                    <>Success! Output Size: <span className={s.statsHighlight}>{formatBytes(processedBlob.size)}</span></>
                                ) : (
                                    <>Total Files: <span className={s.statsHighlight}>{files.length}</span></>
                                )}
                            </div>

                            <div className={s.btnGroup}>
                                <button className={s.btnSecondary} onClick={() => { setFiles([]); setProcessedUrl(''); setProcessedBlob(null); }}>
                                    Start Over
                                </button>

                                {!processedBlob ? (
                                    <button
                                        className={s.btnPrimary}
                                        onClick={processPDF}
                                        disabled={isProcessing || (isMerger && files.length < 2)}
                                        style={{ opacity: (isMerger && files.length < 2) ? 0.5 : 1 }}
                                    >
                                        {isProcessing ? (
                                            <>
                                                <svg className={s.spinner} viewBox="0 0 50 50">
                                                    <circle cx="25" cy="25" r="20" fill="none"></circle>
                                                </svg>
                                                Processing...
                                            </>
                                        ) : 'Merge PDFs'}
                                    </button>
                                ) : (
                                    <button className={s.btnPrimary} onClick={handleDownload}>
                                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                                            <polyline points="7 10 12 15 17 10"></polyline>
                                            <line x1="12" y1="15" x2="12" y2="3"></line>
                                        </svg>
                                        Download PDF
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
