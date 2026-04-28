'use client';

import React, { DragEvent, useEffect, useRef, useState } from 'react';
import { Tool } from '../../../lib/tools';
import s from './MediaTools.module.css';

interface Props {
    tool?: Tool;
}

interface ConversionResult {
    html: string;
    pageCount: number;
    textBlocks: number;
}

function escapeHtml(value: string) {
    return value
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function sanitizeFileName(name: string) {
    return name.replace(/\.[^.]+$/, '').replace(/[^a-z0-9-_]+/gi, '-').replace(/-+/g, '-').replace(/^-|-$/g, '') || 'document';
}

function groupTextIntoLines(items: Array<{ str?: string; transform?: number[] }>) {
    const rows = new Map<string, string[]>();

    for (const item of items) {
        const text = (item.str || '').trim();
        const y = item.transform?.[5];
        if (!text || typeof y !== 'number') {
            continue;
        }

        const key = y.toFixed(1);
        const current = rows.get(key) || [];
        current.push(text);
        rows.set(key, current);
    }

    return Array.from(rows.entries())
        .sort((a, b) => Number(b[0]) - Number(a[0]))
        .map(([, texts]) => texts.join(' ').replace(/\s+/g, ' ').trim())
        .filter(Boolean);
}

async function convertPdfFile(file: File): Promise<ConversionResult> {
    const pdfjs = await import('pdfjs-dist');
    if (!pdfjs.GlobalWorkerOptions.workerSrc) {
        pdfjs.GlobalWorkerOptions.workerSrc = new URL('pdfjs-dist/build/pdf.worker.mjs', import.meta.url).toString();
    }
    const bytes = new Uint8Array(await file.arrayBuffer());
    const loadingTask = pdfjs.getDocument({
        data: bytes,
        useSystemFonts: true,
    });
    const pdf = await loadingTask.promise;
    const sections: string[] = [];
    let textBlocks = 0;

    for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
        const page = await pdf.getPage(pageNumber);
        const textContent = await page.getTextContent();
        const lines = groupTextIntoLines(textContent.items as Array<{ str?: string; transform?: number[] }>);
        textBlocks += lines.length;

        const body = lines.length > 0
            ? lines.map((line) => `    <p>${escapeHtml(line)}</p>`).join('\n')
            : '    <p class="empty-page">No selectable text was detected on this page.</p>';

        sections.push(
            [
                `  <section class="page" data-page="${pageNumber}">`,
                `    <header class="page-header">Page ${pageNumber}</header>`,
                body,
                '  </section>',
            ].join('\n')
        );
    }

    const html = [
        '<!doctype html>',
        '<html lang="en">',
        '<head>',
        '  <meta charset="utf-8" />',
        '  <meta name="viewport" content="width=device-width, initial-scale=1" />',
        `  <title>${escapeHtml(file.name)} - HTML Export</title>`,
        '  <style>',
        '    :root { color-scheme: light; }',
        '    body { margin: 0; padding: 32px 16px 64px; background: #f5f7fb; color: #111827; font: 16px/1.7 Georgia, "Times New Roman", serif; }',
        '    main { max-width: 880px; margin: 0 auto; }',
        '    .doc-header { margin-bottom: 24px; padding: 24px; border-radius: 16px; background: #ffffff; box-shadow: 0 12px 40px rgba(15, 23, 42, 0.08); }',
        '    .doc-header h1 { margin: 0 0 8px; font: 700 28px/1.2 Arial, sans-serif; }',
        '    .doc-header p { margin: 0; color: #4b5563; font-family: Arial, sans-serif; }',
        '    .page { margin-top: 20px; padding: 24px; border-radius: 16px; background: #ffffff; box-shadow: 0 12px 40px rgba(15, 23, 42, 0.08); }',
        '    .page-header { margin-bottom: 16px; padding-bottom: 12px; border-bottom: 1px solid #e5e7eb; color: #2563eb; font: 700 13px/1.2 Arial, sans-serif; letter-spacing: 0.08em; text-transform: uppercase; }',
        '    .page p { margin: 0 0 1em; white-space: pre-wrap; }',
        '    .empty-page { color: #6b7280; font-style: italic; }',
        '  </style>',
        '</head>',
        '<body>',
        '  <main>',
        '    <section class="doc-header">',
        `      <h1>${escapeHtml(file.name)}</h1>`,
        `      <p>Converted from PDF to HTML with ${pdf.numPages} page(s).</p>`,
        '    </section>',
        ...sections,
        '  </main>',
        '</body>',
        '</html>',
    ].join('\n');

    return {
        html,
        pageCount: pdf.numPages,
        textBlocks,
    };
}

export default function PdfToHtmlTool({ tool }: Props) {
    const [file, setFile] = useState<File | null>(null);
    const [isDragging, setIsDragging] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);
    const [error, setError] = useState('');
    const [result, setResult] = useState<ConversionResult | null>(null);
    const [downloadUrl, setDownloadUrl] = useState('');
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        return () => {
            if (downloadUrl) {
                URL.revokeObjectURL(downloadUrl);
            }
        };
    }, [downloadUrl]);

    const toolTitle = tool?.name || 'PDF to HTML';

    const resetResult = () => {
        if (downloadUrl) {
            URL.revokeObjectURL(downloadUrl);
        }
        setResult(null);
        setDownloadUrl('');
        setError('');
    };

    const assignFile = (nextFile?: File) => {
        if (!nextFile) {
            return;
        }
        if (nextFile.type !== 'application/pdf') {
            setError('Only PDF files are supported.');
            return;
        }

        resetResult();
        setFile(nextFile);
    };

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        assignFile(event.target.files?.[0]);
    };

    const handleDrop = (event: DragEvent<HTMLDivElement>) => {
        event.preventDefault();
        setIsDragging(false);
        assignFile(event.dataTransfer.files?.[0]);
    };

    const handleConvert = async () => {
        if (!file) {
            setError('Select a PDF file first.');
            return;
        }

        setIsProcessing(true);
        setError('');

        try {
            const nextResult = await convertPdfFile(file);
            const blob = new Blob([nextResult.html], { type: 'text/html;charset=utf-8' });
            const nextUrl = URL.createObjectURL(blob);

            if (downloadUrl) {
                URL.revokeObjectURL(downloadUrl);
            }

            setResult(nextResult);
            setDownloadUrl(nextUrl);
        } catch (conversionError) {
            console.error('PDF to HTML conversion failed', conversionError);
            setError('Conversion failed. This PDF may be image-only, encrypted, or malformed.');
        } finally {
            setIsProcessing(false);
        }
    };

    const handleDownload = () => {
        if (!result || !downloadUrl || !file) {
            return;
        }

        const link = document.createElement('a');
        link.href = downloadUrl;
        link.download = `${sanitizeFileName(file.name)}.html`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const previewHtml = result?.html || '';

    return (
        <div className={s.wrapper}>
            <div className={s.panel}>
                {!file ? (
                    <div
                        className={`${s.dropzone} ${isDragging ? s.dropzoneDragging : ''}`}
                        onDragOver={(event) => {
                            event.preventDefault();
                            setIsDragging(true);
                        }}
                        onDragLeave={() => setIsDragging(false)}
                        onDrop={handleDrop}
                        onClick={() => fileInputRef.current?.click()}
                    >
                        <input
                            ref={fileInputRef}
                            type="file"
                            accept="application/pdf"
                            onChange={handleFileChange}
                            style={{ display: 'none' }}
                        />
                        <svg className={s.uploadIcon} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M9 19l3 3 3-3M12 12v10" />
                        </svg>
                        <div>
                            <p className={s.dropText}>Upload a PDF to convert into HTML</p>
                            <p className={s.dropSubtext}>Text is extracted in the browser and turned into a readable HTML document.</p>
                        </div>
                    </div>
                ) : (
                    <div className={s.previewSection}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', alignItems: 'center', flexWrap: 'wrap', padding: '1rem 1.25rem', background: 'var(--background)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', position: 'relative', zIndex: 1 }}>
                            <div>
                                <div style={{ fontWeight: 700 }}>{file.name}</div>
                                <div className={s.statsText}>{(file.size / 1024 / 1024).toFixed(2)} MB</div>
                            </div>
                            <button className={s.btnSecondary} onClick={() => { setFile(null); resetResult(); }}>
                                Replace File
                            </button>
                        </div>

                        <div className={s.optionsGrid}>
                            <div className={s.formGroup}>
                                <label className={s.label}>Conversion Mode</label>
                                <div className={s.input} style={{ display: 'flex', alignItems: 'center' }}>
                                    Selectable text extraction to semantic HTML
                                </div>
                            </div>
                            <div className={s.formGroup}>
                                <label className={s.label}>Output</label>
                                <div className={s.input} style={{ display: 'flex', alignItems: 'center' }}>
                                    Standalone `.html` file with page sections
                                </div>
                            </div>
                        </div>

                        {error ? (
                            <div style={{ padding: '0.85rem 1rem', borderRadius: 'var(--radius-sm)', background: 'rgba(239, 68, 68, 0.12)', border: '1px solid rgba(239, 68, 68, 0.35)', color: '#fca5a5', position: 'relative', zIndex: 1 }}>
                                {error}
                            </div>
                        ) : null}

                        {result ? (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', position: 'relative', zIndex: 1 }}>
                                <div className={s.statsText}>
                                    Converted <span className={s.statsHighlight}>{result.pageCount}</span> page(s) and extracted <span className={s.statsHighlight}>{result.textBlocks}</span> text block(s).
                                </div>
                                <iframe
                                    title={`${toolTitle} preview`}
                                    srcDoc={previewHtml}
                                    style={{ width: '100%', minHeight: '540px', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', background: '#fff' }}
                                />
                            </div>
                        ) : null}

                        <div className={s.actionRow} style={{ position: 'relative', zIndex: 1 }}>
                            <div className={s.statsText}>
                                {result ? 'HTML is ready to preview and download.' : 'Image-only PDFs may produce sparse output unless OCR text is already embedded.'}
                            </div>
                            <div className={s.btnGroup}>
                                <button className={s.btnSecondary} onClick={resetResult} disabled={isProcessing || !result}>
                                    Clear Output
                                </button>
                                {result ? (
                                    <button className={s.btnPrimary} onClick={handleDownload}>
                                        Download HTML
                                    </button>
                                ) : (
                                    <button className={s.btnPrimary} onClick={handleConvert} disabled={isProcessing}>
                                        {isProcessing ? 'Converting...' : 'Convert PDF'}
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
