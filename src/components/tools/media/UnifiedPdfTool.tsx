'use client';

import React, { DragEvent, useEffect, useMemo, useRef, useState } from 'react';
import { PDFDocument, StandardFonts, degrees, rgb } from 'pdf-lib';
import { Tool } from '../../../lib/tools';
import s from './MediaTools.module.css';

interface Props {
    tool?: Tool;
}

interface OutputFile {
    name: string;
    url: string;
    size: number;
    mimeType: string;
}

interface ToolConfig {
    mode:
        | 'merge'
        | 'split-all'
        | 'split-range'
        | 'reorder'
        | 'duplicate'
        | 'delete'
        | 'rotate'
        | 'crop'
        | 'number'
        | 'watermark'
        | 'header-footer'
        | 'metadata-view'
        | 'metadata-remove'
        | 'extract'
        | 'render-image'
        | 'create-text-pdf'
        | 'create-image-pdf'
        | 'form-fill'
        | 'annotate'
        | 'highlight'
        | 'signature'
        | 'raster-filter'
        | 'split-size'
        | 'ocr'
        | 'image-extract'
        | 'a11y-check'
        | 'repair'
        | 'compare'
        | 'preview'
        | 'booklet'
        | 'optimize'
        | 'unsupported';
    inputKind: 'pdf' | 'pdf-multi' | 'image-multi' | 'text-or-file' | 'none' | 'pdf-two';
    outputFormat?: 'txt' | 'html' | 'md' | 'json' | 'csv' | 'png' | 'jpg';
    description: string;
    buttonLabel: string;
    unsupportedReason?: string;
    note?: string;
}

interface PdfMetadata {
    title: string;
    author: string;
    subject: string;
    keywords: string;
    creator: string;
    producer: string;
    pageCount: string;
    createdAt: string;
    modifiedAt: string;
}

interface EditableFormField {
    name: string;
    type: string;
    value: string;
    checked?: boolean;
    options?: string[];
}

interface AccessibilityFinding {
    label: string;
    status: 'pass' | 'warn' | 'fail';
    detail: string;
}

const toolConfigs: Record<string, ToolConfig> = {};

function register(slugs: string[], config: ToolConfig) {
    for (const slug of slugs) {
        toolConfigs[slug] = config;
    }
}

register(['pdf-merger', 'pdf-merge-by-drag-and-drop'], {
    mode: 'merge',
    inputKind: 'pdf-multi',
    description: 'Merge multiple PDFs into one combined document.',
    buttonLabel: 'Merge PDFs',
});

register(['pdf-splitter', 'pdf-page-separator', 'pdf-to-zip-export-pages'], {
    mode: 'split-all',
    inputKind: 'pdf',
    description: 'Export each page as its own one-page PDF.',
    buttonLabel: 'Split Pages',
    note: 'Pages are exported as separate PDF downloads. ZIP packaging is not implemented in the browser build.',
});

register(['pdf-split-by-page-range'], {
    mode: 'split-range',
    inputKind: 'pdf',
    description: 'Create a new PDF from a selected page range.',
    buttonLabel: 'Extract Range',
});

register(['pdf-page-reorder'], {
    mode: 'reorder',
    inputKind: 'pdf',
    description: 'Create a new PDF using a custom page order.',
    buttonLabel: 'Reorder Pages',
});

register(['pdf-page-duplicator'], {
    mode: 'duplicate',
    inputKind: 'pdf',
    description: 'Duplicate selected pages into a new PDF.',
    buttonLabel: 'Duplicate Pages',
});

register(['pdf-page-deleter'], {
    mode: 'delete',
    inputKind: 'pdf',
    description: 'Remove selected pages and save a cleaned PDF.',
    buttonLabel: 'Delete Pages',
});

register(['pdf-rotate'], {
    mode: 'rotate',
    inputKind: 'pdf',
    description: 'Rotate every page in the PDF by a fixed angle.',
    buttonLabel: 'Rotate PDF',
});

register(['pdf-crop'], {
    mode: 'crop',
    inputKind: 'pdf',
    description: 'Apply uniform crop margins to every page.',
    buttonLabel: 'Crop PDF',
});

register(['pdf-page-numbering'], {
    mode: 'number',
    inputKind: 'pdf',
    description: 'Add sequential page numbers to the footer of each page.',
    buttonLabel: 'Add Page Numbers',
});

register(['pdf-watermark'], {
    mode: 'watermark',
    inputKind: 'pdf',
    description: 'Stamp a centered text watermark onto every page.',
    buttonLabel: 'Apply Watermark',
});

register(['pdf-header-footer'], {
    mode: 'header-footer',
    inputKind: 'pdf',
    description: 'Add custom header and footer text to each page.',
    buttonLabel: 'Add Header/Footer',
});

register(['pdf-metadata-viewer'], {
    mode: 'metadata-view',
    inputKind: 'pdf',
    description: 'Inspect PDF document metadata locally in the browser.',
    buttonLabel: 'Read Metadata',
});

register(['pdf-metadata-remover'], {
    mode: 'metadata-remove',
    inputKind: 'pdf',
    description: 'Clear common PDF metadata fields and save a new copy.',
    buttonLabel: 'Remove Metadata',
});

register(['pdf-text-extractor', 'pdf-to-txt', 'pdf-to-text'], {
    mode: 'extract',
    inputKind: 'pdf',
    outputFormat: 'txt',
    description: 'Extract selectable PDF text into a plain text file.',
    buttonLabel: 'Extract Text',
});

register(['pdf-to-html'], {
    mode: 'extract',
    inputKind: 'pdf',
    outputFormat: 'html',
    description: 'Convert selectable PDF text into a structured HTML document.',
    buttonLabel: 'Convert to HTML',
});

register(['pdf-to-markdown-basic'], {
    mode: 'extract',
    inputKind: 'pdf',
    outputFormat: 'md',
    description: 'Export extracted PDF text as Markdown sections by page.',
    buttonLabel: 'Convert to Markdown',
});

register(['pdf-to-json-basic'], {
    mode: 'extract',
    inputKind: 'pdf',
    outputFormat: 'json',
    description: 'Export extracted PDF text and page content as JSON.',
    buttonLabel: 'Convert to JSON',
});

register(['pdf-to-csv-basic'], {
    mode: 'extract',
    inputKind: 'pdf',
    outputFormat: 'csv',
    description: 'Export one row per page with extracted text content.',
    buttonLabel: 'Convert to CSV',
});

register(['pdf-to-png', 'pdf-to-png-580', 'pdf-to-image'], {
    mode: 'render-image',
    inputKind: 'pdf',
    outputFormat: 'png',
    description: 'Render PDF pages into PNG images in the browser.',
    buttonLabel: 'Render PNG Pages',
});

register(['pdf-to-jpg', 'pdf-to-jpg-578'], {
    mode: 'render-image',
    inputKind: 'pdf',
    outputFormat: 'jpg',
    description: 'Render PDF pages into JPG images in the browser.',
    buttonLabel: 'Render JPG Pages',
});

register(['txt-to-pdf', 'text-to-pdf', 'html-to-pdf', 'html-to-pdf-602', 'markdown-to-pdf', 'csv-to-pdf', 'json-to-pdf-basic', 'rtf-to-pdf'], {
    mode: 'create-text-pdf',
    inputKind: 'text-or-file',
    description: 'Create a simple readable PDF from pasted text or a text-based file.',
    buttonLabel: 'Create PDF',
    note: 'HTML, Markdown, CSV, JSON and RTF are rendered as readable text. Full layout fidelity is not implemented.',
});

register(['image-to-pdf', 'jpg-to-pdf', 'jpg-to-pdf-579', 'png-to-pdf', 'png-to-pdf-581', 'scan-to-pdf-basic'], {
    mode: 'create-image-pdf',
    inputKind: 'image-multi',
    description: 'Combine one or more images into a PDF.',
    buttonLabel: 'Create PDF from Images',
});

register(['pdf-repair-basic'], {
    mode: 'repair',
    inputKind: 'pdf',
    description: 'Attempt a repair by reloading and rewriting the PDF structure.',
    buttonLabel: 'Repair PDF',
});

register(['pdf-preview-generator'], {
    mode: 'preview',
    inputKind: 'pdf',
    description: 'Generate page previews without uploading the document anywhere.',
    buttonLabel: 'Generate Preview',
});

register(['pdf-compare-basic'], {
    mode: 'compare',
    inputKind: 'pdf-two',
    description: 'Compare two PDFs by extracted text and page counts.',
    buttonLabel: 'Compare PDFs',
});

register(['pdf-booklet-creator'], {
    mode: 'booklet',
    inputKind: 'pdf',
    description: 'Reorder pages into booklet printing sequence.',
    buttonLabel: 'Create Booklet PDF',
});

register(['pdf-compressor', 'pdf-size-reducer', 'pdf-compress-for-email'], {
    mode: 'optimize',
    inputKind: 'pdf',
    description: 'Rewrite the PDF to a fresh file and report the resulting size.',
    buttonLabel: 'Optimize PDF',
    note: 'This is a structural rewrite, not a guaranteed compressor. Size changes depend on the source file.',
});

register(['pdf-form-filler-basic'], {
    mode: 'form-fill',
    inputKind: 'pdf',
    description: 'Load AcroForm fields, edit values in the browser, and save a filled PDF.',
    buttonLabel: 'Save Filled PDF',
});

register(['pdf-annotator-basic'], {
    mode: 'annotate',
    inputKind: 'pdf',
    description: 'Add a simple page note overlay to selected pages.',
    buttonLabel: 'Apply Annotation',
});

register(['pdf-highlight-tool'], {
    mode: 'highlight',
    inputKind: 'pdf',
    description: 'Add a simple highlight band and note to selected pages.',
    buttonLabel: 'Apply Highlight',
});

register(['pdf-signature-basic'], {
    mode: 'signature',
    inputKind: 'pdf',
    description: 'Stamp a basic signature text block onto selected pages.',
    buttonLabel: 'Apply Signature',
});

register(['pdf-grayscale-converter', 'pdf-to-black-and-white'], {
    mode: 'raster-filter',
    inputKind: 'pdf',
    description: 'Rasterize each page and rebuild the PDF in grayscale or black and white.',
    buttonLabel: 'Rebuild PDF',
});

register(['pdf-split-by-size'], {
    mode: 'split-size',
    inputKind: 'pdf',
    description: 'Split a PDF into multiple files using approximate target size per part.',
    buttonLabel: 'Split by Size',
    note: 'This is an approximation based on per-page saved size, not an exact byte-accurate split.',
});

register(['pdf-ocr-basic'], {
    mode: 'ocr',
    inputKind: 'pdf',
    description: 'Render PDF pages and run browser-side OCR to produce searchable text.',
    buttonLabel: 'Run OCR',
    note: 'OCR runs locally in the browser and may be slow on large PDFs.',
});

register(['pdf-image-extractor'], {
    mode: 'image-extract',
    inputKind: 'pdf',
    description: 'Export page-rendered images from the PDF as PNG files.',
    buttonLabel: 'Extract Images',
    note: 'This extracts rendered page images, not original embedded image objects.',
});

register(['pdf-accessibility-checker-basic'], {
    mode: 'a11y-check',
    inputKind: 'pdf',
    description: 'Run a basic accessibility-oriented PDF audit in the browser.',
    buttonLabel: 'Run Check',
});

register(
    [
        'pdf-password-protect',
        'pdf-unlock-password-required',
        'pdf-to-word',
        'pdf-to-word-572',
        'word-to-pdf',
        'word-to-pdf-573',
        'pdf-to-excel',
        'pdf-to-excel-574',
        'excel-to-pdf',
        'excel-to-pdf-575',
        'pdf-to-powerpoint',
        'pdf-to-powerpoint-576',
        'powerpoint-to-pdf',
        'powerpoint-to-pdf-577',
        'epub-to-pdf',
        'epub-to-pdf-604',
        'pdf-to-epub-basic',
    ],
    {
        mode: 'unsupported',
        inputKind: 'none',
        description: 'This route no longer pretends to work.',
        buttonLabel: 'Unavailable',
        unsupportedReason: 'A reliable local implementation for this specific conversion or analysis is not present in the current browser-only stack. The old UI was a placeholder; it has been replaced with an explicit limitation.',
    }
);

function escapeHtml(value: string) {
    return value
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function slugify(value: string) {
    return value.replace(/\.[^.]+$/, '').replace(/[^a-z0-9-_]+/gi, '-').replace(/-+/g, '-').replace(/^-|-$/g, '') || 'document';
}

function formatBytes(bytes: number) {
    if (!Number.isFinite(bytes) || bytes <= 0) {
        return '0 B';
    }
    const units = ['B', 'KB', 'MB', 'GB'];
    const index = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
    return `${(bytes / 1024 ** index).toFixed(index === 0 ? 0 : 2)} ${units[index]}`;
}

function parsePageList(input: string, max: number) {
    return input
        .split(',')
        .map((part) => Number(part.trim()))
        .filter((value) => Number.isInteger(value) && value >= 1 && value <= max);
}

function parseRange(input: string, max: number) {
    const match = /^(\d+)\s*-\s*(\d+)$/.exec(input.trim());
    if (!match) {
        return null;
    }
    const start = Number(match[1]);
    const end = Number(match[2]);
    return start >= 1 && end <= max && start <= end ? { start, end } : null;
}

function lineWrap(text: string, maxChars = 90) {
    const wrapped: string[] = [];
    for (const line of text.replace(/\r\n/g, '\n').split('\n')) {
        const normalized = line.trimEnd();
        if (!normalized) {
            wrapped.push('');
            continue;
        }
        let current = '';
        for (const word of normalized.split(/\s+/)) {
            const next = current ? `${current} ${word}` : word;
            if (next.length > maxChars && current) {
                wrapped.push(current);
                current = word;
            } else {
                current = next;
            }
        }
        wrapped.push(current);
    }
    return wrapped;
}

async function getPdfJs() {
    const pdfjs = await import('pdfjs-dist');
    if (!pdfjs.GlobalWorkerOptions.workerSrc) {
        pdfjs.GlobalWorkerOptions.workerSrc = new URL('pdfjs-dist/build/pdf.worker.mjs', import.meta.url).toString();
    }
    return pdfjs;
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
        rows.set(key, [...(rows.get(key) || []), text]);
    }
    return Array.from(rows.entries())
        .sort((a, b) => Number(b[0]) - Number(a[0]))
        .map(([, texts]) => texts.join(' ').replace(/\s+/g, ' ').trim())
        .filter(Boolean);
}

async function extractPdfPages(file: File) {
    const pdfjs = await getPdfJs();
    const loadingTask = pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()), useSystemFonts: true });
    const pdf = await loadingTask.promise;
    const pages: string[] = [];

    for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
        const page = await pdf.getPage(pageNumber);
        const textContent = await page.getTextContent();
        const lines = groupTextIntoLines(textContent.items as Array<{ str?: string; transform?: number[] }>);
        pages.push(lines.join('\n').trim());
    }

    return pages;
}

async function renderPdfPages(file: File, format: 'png' | 'jpg') {
    const pdfjs = await getPdfJs();
    const loadingTask = pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()), useSystemFonts: true });
    const pdf = await loadingTask.promise;
    const outputs: OutputFile[] = [];
    const previews: string[] = [];

    for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
        const page = await pdf.getPage(pageNumber);
        const viewport = page.getViewport({ scale: 1.5 });
        const canvas = document.createElement('canvas');
        canvas.width = Math.ceil(viewport.width);
        canvas.height = Math.ceil(viewport.height);
        const context = canvas.getContext('2d');
        if (!context) {
            throw new Error('Failed to create canvas context.');
        }
        await page.render({ canvas, canvasContext: context, viewport }).promise;
        const mimeType = format === 'png' ? 'image/png' : 'image/jpeg';
        const blob = await new Promise<Blob>((resolve, reject) => {
            canvas.toBlob((value) => {
                if (value) {
                    resolve(value);
                } else {
                    reject(new Error('Failed to create image blob.'));
                }
            }, mimeType, format === 'png' ? undefined : 0.92);
        });
        const url = URL.createObjectURL(blob);
        outputs.push({
            name: `${slugify(file.name)}-page-${pageNumber}.${format === 'png' ? 'png' : 'jpg'}`,
            url,
            size: blob.size,
            mimeType,
        });
        if (pageNumber <= 4) {
            previews.push(url);
        }
    }

    return { outputs, previews };
}

function buildHtmlExport(file: File, pages: string[]) {
    const sections = pages.map((pageText, index) => {
        const body = pageText
            ? pageText.split('\n').map((line) => `    <p>${escapeHtml(line)}</p>`).join('\n')
            : '    <p class="empty-page">No selectable text was detected on this page.</p>';
        return [
            `  <section class="page" data-page="${index + 1}">`,
            `    <header class="page-header">Page ${index + 1}</header>`,
            body,
            '  </section>',
        ].join('\n');
    });

    return [
        '<!doctype html>',
        '<html lang="en">',
        '<head>',
        '  <meta charset="utf-8" />',
        '  <meta name="viewport" content="width=device-width, initial-scale=1" />',
        `  <title>${escapeHtml(file.name)} - HTML Export</title>`,
        '  <style>',
        '    body { margin: 0; padding: 32px 16px 64px; background: #f5f7fb; color: #111827; font: 16px/1.7 Georgia, "Times New Roman", serif; }',
        '    main { max-width: 880px; margin: 0 auto; }',
        '    .doc-header, .page { margin-bottom: 20px; padding: 24px; border-radius: 16px; background: #fff; box-shadow: 0 12px 40px rgba(15, 23, 42, 0.08); }',
        '    .doc-header h1 { margin: 0 0 8px; font: 700 28px/1.2 Arial, sans-serif; }',
        '    .doc-header p, .page-header { font-family: Arial, sans-serif; }',
        '    .page-header { margin-bottom: 16px; color: #2563eb; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; }',
        '    .page p { margin: 0 0 1em; white-space: pre-wrap; }',
        '    .empty-page { color: #6b7280; font-style: italic; }',
        '  </style>',
        '</head>',
        '<body>',
        '  <main>',
        '    <section class="doc-header">',
        `      <h1>${escapeHtml(file.name)}</h1>`,
        `      <p>Converted from PDF to HTML with ${pages.length} page(s).</p>`,
        '    </section>',
        ...sections,
        '  </main>',
        '</body>',
        '</html>',
    ].join('\n');
}

function buildExtractedOutput(format: NonNullable<ToolConfig['outputFormat']>, file: File, pages: string[]) {
    if (format === 'html') {
        const content = buildHtmlExport(file, pages);
        return { fileName: `${slugify(file.name)}.html`, content, mimeType: 'text/html;charset=utf-8', previewHtml: content, previewText: '' };
    }

    if (format === 'md') {
        const content = pages.map((pageText, index) => `## Page ${index + 1}\n\n${pageText || '_No selectable text detected._'}`).join('\n\n');
        return { fileName: `${slugify(file.name)}.md`, content, mimeType: 'text/markdown;charset=utf-8', previewHtml: '', previewText: content };
    }

    if (format === 'json') {
        const content = JSON.stringify({ fileName: file.name, pageCount: pages.length, pages: pages.map((text, index) => ({ page: index + 1, text })) }, null, 2);
        return { fileName: `${slugify(file.name)}.json`, content, mimeType: 'application/json;charset=utf-8', previewHtml: '', previewText: content };
    }

    if (format === 'csv') {
        const esc = (value: string) => `"${value.replace(/"/g, '""').replace(/\n/g, '\\n')}"`;
        const content = ['page,text', ...pages.map((text, index) => `${index + 1},${esc(text)}`)].join('\n');
        return { fileName: `${slugify(file.name)}.csv`, content, mimeType: 'text/csv;charset=utf-8', previewHtml: '', previewText: content };
    }

    const content = pages.map((text, index) => `Page ${index + 1}\n${text || '[No selectable text detected]'}\n`).join('\n');
    return { fileName: `${slugify(file.name)}.txt`, content, mimeType: 'text/plain;charset=utf-8', previewHtml: '', previewText: content };
}

function readMetadata(doc: PDFDocument): PdfMetadata {
    const rawKeywords = doc.getKeywords();
    return {
        title: doc.getTitle() || '',
        author: doc.getAuthor() || '',
        subject: doc.getSubject() || '',
        keywords: Array.isArray(rawKeywords) ? rawKeywords.join(', ') : (rawKeywords || ''),
        creator: doc.getCreator() || '',
        producer: doc.getProducer() || '',
        pageCount: String(doc.getPageCount()),
        createdAt: doc.getCreationDate()?.toISOString() || '',
        modifiedAt: doc.getModificationDate()?.toISOString() || '',
    };
}

async function createTextPdf(text: string, title: string) {
    const pdf = await PDFDocument.create();
    const font = await pdf.embedFont(StandardFonts.Helvetica);
    let page = pdf.addPage();
    let cursorY = page.getHeight() - 48;
    const lines = lineWrap(text);

    page.drawText(title, { x: 48, y: cursorY, size: 16, font });
    cursorY -= 28;

    for (const line of lines) {
        if (cursorY < 48) {
            page = pdf.addPage();
            cursorY = page.getHeight() - 48;
        }
        page.drawText(line || ' ', { x: 48, y: cursorY, size: 11, font });
        cursorY -= 15;
    }

    return pdf.save();
}

async function fileToText(file: File) {
    const content = await file.text();
    if (file.name.endsWith('.html') || file.name.endsWith('.htm')) {
        return content.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    }
    return content;
}

async function inspectFormFields(file: File) {
    const pdf = await PDFDocument.load(await file.arrayBuffer());
    const form = pdf.getForm();
    return (form.getFields() as any[]).map((field) => {
        const type = field.constructor.name;
        if (type === 'PDFTextField') {
            return { name: field.getName(), type, value: field.getText() || '' };
        }
        if (type === 'PDFCheckBox') {
            return { name: field.getName(), type, value: field.isChecked() ? 'true' : 'false', checked: field.isChecked() };
        }
        if (type === 'PDFDropdown' || type === 'PDFOptionList') {
            const selected = field.getSelected?.() || [];
            return { name: field.getName(), type, value: selected[0] || '', options: field.getOptions?.() || [] };
        }
        if (type === 'PDFRadioGroup') {
            return { name: field.getName(), type, value: field.getSelected?.() || '', options: field.getOptions?.() || [] };
        }
        return { name: field.getName(), type, value: '' };
    }) as EditableFormField[];
}

async function rasterizePdfToPdf(file: File, filter: 'grayscale' | 'bw') {
    const pdfjs = await getPdfJs();
    const source = pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()), useSystemFonts: true });
    const loaded = await source.promise;
    const output = await PDFDocument.create();
    const previews: string[] = [];

    for (let pageNumber = 1; pageNumber <= loaded.numPages; pageNumber += 1) {
        const page = await loaded.getPage(pageNumber);
        const viewport = page.getViewport({ scale: 1.4 });
        const canvas = document.createElement('canvas');
        canvas.width = Math.ceil(viewport.width);
        canvas.height = Math.ceil(viewport.height);
        const context = canvas.getContext('2d');
        if (!context) {
            throw new Error('Failed to create canvas context.');
        }
        await page.render({ canvas, canvasContext: context, viewport }).promise;
        const image = context.getImageData(0, 0, canvas.width, canvas.height);
        const data = image.data;
        for (let i = 0; i < data.length; i += 4) {
            const gray = Math.round(0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]);
            const value = filter === 'bw' ? (gray > 160 ? 255 : 0) : gray;
            data[i] = value;
            data[i + 1] = value;
            data[i + 2] = value;
        }
        context.putImageData(image, 0, 0);
        const blob = await new Promise<Blob>((resolve, reject) => {
            canvas.toBlob((value) => value ? resolve(value) : reject(new Error('Failed to create raster page.')), 'image/png');
        });
        const bytes = await blob.arrayBuffer();
        const embedded = await output.embedPng(bytes);
        const nextPage = output.addPage([embedded.width, embedded.height]);
        nextPage.drawImage(embedded, { x: 0, y: 0, width: embedded.width, height: embedded.height });
        if (pageNumber <= 4) {
            previews.push(URL.createObjectURL(blob));
        }
    }

    return { bytes: await output.save(), previews };
}

async function renderPdfPagesToPngBlobs(file: File, scale = 1.5) {
    const pdfjs = await getPdfJs();
    const source = pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()), useSystemFonts: true });
    const loaded = await source.promise;
    const blobs: Blob[] = [];
    const previews: string[] = [];

    for (let pageNumber = 1; pageNumber <= loaded.numPages; pageNumber += 1) {
        const page = await loaded.getPage(pageNumber);
        const viewport = page.getViewport({ scale });
        const canvas = document.createElement('canvas');
        canvas.width = Math.ceil(viewport.width);
        canvas.height = Math.ceil(viewport.height);
        const context = canvas.getContext('2d');
        if (!context) {
            throw new Error('Failed to create canvas context.');
        }
        await page.render({ canvas, canvasContext: context, viewport }).promise;
        const blob = await new Promise<Blob>((resolve, reject) => {
            canvas.toBlob((value) => value ? resolve(value) : reject(new Error('Failed to render page image.')), 'image/png');
        });
        blobs.push(blob);
        if (pageNumber <= 4) {
            previews.push(URL.createObjectURL(blob));
        }
    }

    return { blobs, previews };
}

function normalizePdfJsImageData(image: any) {
    if (!image) {
        return null;
    }

    if (image instanceof HTMLImageElement || image instanceof HTMLCanvasElement || image instanceof ImageBitmap) {
        return image;
    }

    if (image.bitmap) {
        return image.bitmap;
    }

    if (!image.width || !image.height || !image.data) {
        return null;
    }

    const width = image.width;
    const height = image.height;
    const source = image.data as Uint8ClampedArray | Uint8Array;
    const kind = image.kind;
    const rgba = new Uint8ClampedArray(width * height * 4);

    if (kind === 3 || source.length === width * height * 4) {
        rgba.set(source as Uint8ClampedArray);
    } else if (kind === 2 || source.length === width * height * 3) {
        for (let src = 0, dst = 0; src < source.length; src += 3, dst += 4) {
            rgba[dst] = source[src];
            rgba[dst + 1] = source[src + 1];
            rgba[dst + 2] = source[src + 2];
            rgba[dst + 3] = 255;
        }
    } else {
        for (let i = 0; i < width * height; i += 1) {
            const value = source[i] ?? 0;
            const offset = i * 4;
            rgba[offset] = value;
            rgba[offset + 1] = value;
            rgba[offset + 2] = value;
            rgba[offset + 3] = 255;
        }
    }

    return new ImageData(rgba, width, height);
}

async function objectToPngBlob(image: any) {
    const normalized = normalizePdfJsImageData(image);
    if (!normalized) {
        return null;
    }

    const width = normalized instanceof ImageData ? normalized.width : (normalized as any).width;
    const height = normalized instanceof ImageData ? normalized.height : (normalized as any).height;
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d');
    if (!context) {
        throw new Error('Failed to create canvas context.');
    }

    if (normalized instanceof ImageData) {
        context.putImageData(normalized, 0, 0);
    } else {
        context.drawImage(normalized as CanvasImageSource, 0, 0, width, height);
    }

    return await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob((value) => value ? resolve(value) : reject(new Error('Failed to create PNG blob.')), 'image/png');
    });
}

async function waitForPdfObject(store: { has(id: string): boolean; get(id: string, callback?: Function): any }, id: string) {
    if (store.has(id)) {
        return store.get(id);
    }
    return await new Promise<any>((resolve) => {
        store.get(id, resolve);
    });
}

async function extractEmbeddedPdfImages(file: File) {
    const pdfjs = await getPdfJs();
    const source = pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()), useSystemFonts: true });
    const loaded = await source.promise;
    const outputs: OutputFile[] = [];
    const previews: string[] = [];
    const seen = new Set<string>();

    for (let pageNumber = 1; pageNumber <= loaded.numPages; pageNumber += 1) {
        const page = await loaded.getPage(pageNumber);
        const operatorList = await page.getOperatorList();

        for (let index = 0; index < operatorList.fnArray.length; index += 1) {
            const fn = operatorList.fnArray[index];
            const args = operatorList.argsArray[index] || [];
            let image: any = null;
            let key = `page-${pageNumber}-${index}`;

            if (fn === pdfjs.OPS.paintImageXObject || fn === pdfjs.OPS.paintImageXObjectRepeat) {
                const objId = args[0];
                if (typeof objId !== 'string') {
                    continue;
                }
                image = page.objs.has(objId)
                    ? page.objs.get(objId)
                    : page.commonObjs.has(objId)
                        ? page.commonObjs.get(objId)
                        : await waitForPdfObject(page.objs, objId).catch(async () => await waitForPdfObject(page.commonObjs, objId));
                key = `${pageNumber}-${objId}`;
            } else if (fn === pdfjs.OPS.paintInlineImageXObject || fn === pdfjs.OPS.paintInlineImageXObjectGroup) {
                image = args[0];
            }

            if (!image || seen.has(key)) {
                continue;
            }

            const blob = await objectToPngBlob(image).catch(() => null);
            if (!blob) {
                continue;
            }

            seen.add(key);
            const output: OutputFile = {
                name: `${slugify(file.name)}-page-${pageNumber}-image-${outputs.length + 1}.png`,
                url: URL.createObjectURL(blob),
                size: blob.size,
                mimeType: 'image/png',
            };
            outputs.push(output);
            if (previews.length < 4) {
                previews.push(output.url);
            }
        }
    }

    return { outputs, previews };
}

async function runPdfOcr(file: File) {
    const { blobs, previews } = await renderPdfPagesToPngBlobs(file, 2);
    const tesseract = await import('tesseract.js');
    const worker = await tesseract.createWorker('eng');
    const pages: string[] = [];

    try {
        for (let index = 0; index < blobs.length; index += 1) {
            const result = await worker.recognize(blobs[index]);
            pages.push(result.data.text.trim());
        }
    } finally {
        await worker.terminate();
    }

    return { pages, previews };
}

async function buildAccessibilityReport(file: File) {
    const pdf = await PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true });
    const metadata = readMetadata(pdf);
    const pages = await extractPdfPages(file);
    const findings: AccessibilityFinding[] = [];
    const formFieldCount = pdf.getForm().getFields().length;
    const textPages = pages.filter((page) => page.trim().length > 0).length;
    const emptyPages = pages.length - textPages;

    findings.push({
        label: 'Document title',
        status: metadata.title ? 'pass' : 'warn',
        detail: metadata.title ? `Title is set to "${metadata.title}".` : 'Title metadata is missing.',
    });
    findings.push({
        label: 'Document author',
        status: metadata.author ? 'pass' : 'warn',
        detail: metadata.author ? `Author is set to "${metadata.author}".` : 'Author metadata is missing.',
    });
    findings.push({
        label: 'Selectable text coverage',
        status: textPages === pages.length ? 'pass' : textPages > 0 ? 'warn' : 'fail',
        detail: `${textPages}/${pages.length} page(s) contain selectable text.`,
    });
    findings.push({
        label: 'Possible scanned pages',
        status: emptyPages === 0 ? 'pass' : emptyPages < pages.length ? 'warn' : 'fail',
        detail: emptyPages === 0 ? 'No obviously image-only pages detected.' : `${emptyPages} page(s) appear to have no selectable text and may require OCR.`,
    });
    findings.push({
        label: 'Form fields',
        status: formFieldCount > 0 ? 'pass' : 'warn',
        detail: `Detected ${formFieldCount} interactive form field(s).`,
    });
    findings.push({
        label: 'Language metadata',
        status: 'warn',
        detail: 'Language tagging is not verified in this basic browser-side check.',
    });
    findings.push({
        label: 'Tagged PDF structure',
        status: 'warn',
        detail: 'This basic checker does not verify tag trees, reading order, alt text, or semantic headings.',
    });

    const summary = [
        `File: ${file.name}`,
        `Pages: ${pages.length}`,
        '',
        ...findings.map((item) => `[${item.status.toUpperCase()}] ${item.label}: ${item.detail}`),
    ].join('\n');

    return { findings, summary };
}

function cleanupUrls(outputs: OutputFile[], previewUrls: string[]) {
    for (const output of outputs) {
        URL.revokeObjectURL(output.url);
    }
    for (const url of previewUrls) {
        URL.revokeObjectURL(url);
    }
}

export default function UnifiedPdfTool({ tool }: Props) {
    const slug = tool?.slug || 'pdf-merger';
    const config = toolConfigs[slug] || {
        mode: 'unsupported',
        inputKind: 'none',
        description: 'This PDF route has no implementation.',
        buttonLabel: 'Unavailable',
        unsupportedReason: 'No browser-side implementation is configured for this tool.',
    };

    const [files, setFiles] = useState<File[]>([]);
    const [isDragging, setIsDragging] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);
    const [error, setError] = useState('');
    const [pageRange, setPageRange] = useState('1-1');
    const [pageList, setPageList] = useState('1');
    const [rotation, setRotation] = useState('90');
    const [margin, setMargin] = useState('24');
    const [watermarkText, setWatermarkText] = useState('CONFIDENTIAL');
    const [headerText, setHeaderText] = useState('');
    const [footerText, setFooterText] = useState('');
    const [textInput, setTextInput] = useState('');
    const [splitSizeMb, setSplitSizeMb] = useState('5');
    const [formFields, setFormFields] = useState<EditableFormField[]>([]);
    const [flattenForm, setFlattenForm] = useState(true);
    const [accessibilityFindings, setAccessibilityFindings] = useState<AccessibilityFinding[]>([]);
    const [metadata, setMetadata] = useState<PdfMetadata | null>(null);
    const [previewText, setPreviewText] = useState('');
    const [previewHtml, setPreviewHtml] = useState('');
    const [compareResult, setCompareResult] = useState('');
    const [outputs, setOutputs] = useState<OutputFile[]>([]);
    const [previewUrls, setPreviewUrls] = useState<string[]>([]);
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        return () => cleanupUrls(outputs, previewUrls);
    }, [outputs, previewUrls]);

    useEffect(() => {
        let cancelled = false;
        if (config.mode !== 'form-fill' || !files[0]) {
            setFormFields([]);
            return;
        }

        inspectFormFields(files[0])
            .then((fields) => {
                if (!cancelled) {
                    setFormFields(fields);
                }
            })
            .catch((formError) => {
                if (!cancelled) {
                    console.error('Failed to inspect PDF form', formError);
                    setFormFields([]);
                    setError('Failed to read form fields from this PDF.');
                }
            });

        return () => {
            cancelled = true;
        };
    }, [config.mode, files]);

    const accepts = useMemo(() => {
        switch (config.inputKind) {
            case 'image-multi':
                return 'image/png,image/jpeg,image/webp';
            case 'text-or-file':
                return '.txt,.md,.markdown,.html,.htm,.csv,.json,.rtf,text/plain,text/html,application/json,text/csv';
            case 'pdf':
            case 'pdf-multi':
            case 'pdf-two':
                return 'application/pdf';
            default:
                return '*/*';
        }
    }, [config.inputKind]);

    const resetResults = () => {
        cleanupUrls(outputs, previewUrls);
        setOutputs([]);
        setPreviewUrls([]);
        setMetadata(null);
        setAccessibilityFindings([]);
        setPreviewText('');
        setPreviewHtml('');
        setCompareResult('');
        setError('');
    };

    const assignFiles = (nextFiles: File[]) => {
        resetResults();
        if (config.inputKind === 'pdf' || config.inputKind === 'pdf-two') {
            setFiles(nextFiles.slice(0, config.inputKind === 'pdf-two' ? 2 : 1));
            return;
        }
        setFiles(nextFiles);
    };

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        assignFiles(Array.from(event.target.files || []));
    };

    const handleDrop = (event: DragEvent<HTMLDivElement>) => {
        event.preventDefault();
        setIsDragging(false);
        assignFiles(Array.from(event.dataTransfer.files || []));
    };

    const requireFiles = (count: number) => {
        if (files.length < count) {
            throw new Error(count === 1 ? 'Select a file first.' : `Select ${count} files first.`);
        }
    };

    const saveOutputBlob = (name: string, bytes: BlobPart | Uint8Array, mimeType: string) => {
        const payload = bytes instanceof Uint8Array
            ? new Uint8Array(bytes)
            : bytes;
        const blob = new Blob([payload], { type: mimeType });
        return { name, url: URL.createObjectURL(blob), size: blob.size, mimeType };
    };

    const runOperation = async () => {
        resetResults();
        setIsProcessing(true);

        try {
            if (config.mode === 'unsupported') {
                throw new Error(config.unsupportedReason || 'Unsupported PDF operation.');
            }

            if (config.mode === 'merge') {
                requireFiles(2);
                const merged = await PDFDocument.create();
                for (const file of files) {
                    const source = await PDFDocument.load(await file.arrayBuffer());
                    const copied = await merged.copyPages(source, source.getPageIndices());
                    copied.forEach((page) => merged.addPage(page));
                }
                setOutputs([saveOutputBlob('merged-document.pdf', await merged.save(), 'application/pdf')]);
                return;
            }

            if (config.mode === 'split-all') {
                requireFiles(1);
                const source = await PDFDocument.load(await files[0].arrayBuffer());
                const created: OutputFile[] = [];
                for (let index = 0; index < source.getPageCount(); index += 1) {
                    const next = await PDFDocument.create();
                    const [page] = await next.copyPages(source, [index]);
                    next.addPage(page);
                    created.push(saveOutputBlob(`${slugify(files[0].name)}-page-${index + 1}.pdf`, await next.save(), 'application/pdf'));
                }
                setOutputs(created);
                return;
            }

            if (config.mode === 'split-range') {
                requireFiles(1);
                const source = await PDFDocument.load(await files[0].arrayBuffer());
                const range = parseRange(pageRange, source.getPageCount());
                if (!range) {
                    throw new Error('Enter a valid page range like 2-5.');
                }
                const next = await PDFDocument.create();
                const pageIndexes = Array.from({ length: range.end - range.start + 1 }, (_, i) => range.start - 1 + i);
                const copied = await next.copyPages(source, pageIndexes);
                copied.forEach((page) => next.addPage(page));
                setOutputs([saveOutputBlob(`${slugify(files[0].name)}-pages-${range.start}-${range.end}.pdf`, await next.save(), 'application/pdf')]);
                return;
            }

            if (config.mode === 'reorder' || config.mode === 'duplicate') {
                requireFiles(1);
                const source = await PDFDocument.load(await files[0].arrayBuffer());
                const order = parsePageList(pageList, source.getPageCount());
                if (order.length === 0) {
                    throw new Error('Enter a comma-separated page list like 3,1,2.');
                }
                const next = await PDFDocument.create();
                const copied = await next.copyPages(source, order.map((page) => page - 1));
                copied.forEach((page) => next.addPage(page));
                setOutputs([saveOutputBlob(`${slugify(files[0].name)}-${config.mode === 'reorder' ? 'reordered' : 'duplicated'}.pdf`, await next.save(), 'application/pdf')]);
                return;
            }

            if (config.mode === 'delete') {
                requireFiles(1);
                const source = await PDFDocument.load(await files[0].arrayBuffer());
                const toDelete = new Set(parsePageList(pageList, source.getPageCount()).map((page) => page - 1));
                if (toDelete.size === 0) {
                    throw new Error('Enter pages to delete, for example 2,4.');
                }
                const keep = source.getPageIndices().filter((index) => !toDelete.has(index));
                if (keep.length === 0) {
                    throw new Error('At least one page must remain.');
                }
                const next = await PDFDocument.create();
                const copied = await next.copyPages(source, keep);
                copied.forEach((page) => next.addPage(page));
                setOutputs([saveOutputBlob(`${slugify(files[0].name)}-trimmed.pdf`, await next.save(), 'application/pdf')]);
                return;
            }

            if (config.mode === 'rotate' || config.mode === 'crop' || config.mode === 'number' || config.mode === 'watermark' || config.mode === 'header-footer') {
                requireFiles(1);
                const pdf = await PDFDocument.load(await files[0].arrayBuffer());
                const font = await pdf.embedFont(StandardFonts.Helvetica);
                const pages = pdf.getPages();

                pages.forEach((page, index) => {
                    const { width, height } = page.getSize();

                    if (config.mode === 'rotate') {
                        page.setRotation(degrees(Number(rotation) || 90));
                    }
                    if (config.mode === 'crop') {
                        const crop = Math.max(0, Number(margin) || 0);
                        page.setCropBox(crop, crop, Math.max(1, width - crop * 2), Math.max(1, height - crop * 2));
                    }
                    if (config.mode === 'number') {
                        const label = `${index + 1}/${pages.length}`;
                        page.drawText(label, { x: width / 2 - font.widthOfTextAtSize(label, 10) / 2, y: 18, size: 10, font, color: rgb(0.35, 0.35, 0.35) });
                    }
                    if (config.mode === 'watermark') {
                        const label = watermarkText.trim() || 'WATERMARK';
                        page.drawText(label, {
                            x: width / 2 - font.widthOfTextAtSize(label, 28) / 2,
                            y: height / 2,
                            size: 28,
                            font,
                            color: rgb(0.75, 0.75, 0.75),
                            rotate: degrees(35),
                            opacity: 0.4,
                        });
                    }
                    if (config.mode === 'header-footer') {
                        if (headerText.trim()) {
                            page.drawText(headerText.trim(), { x: 32, y: height - 24, size: 10, font, color: rgb(0.25, 0.25, 0.25) });
                        }
                        if (footerText.trim()) {
                            page.drawText(footerText.trim(), { x: 32, y: 18, size: 10, font, color: rgb(0.25, 0.25, 0.25) });
                        }
                    }
                });

                setOutputs([saveOutputBlob(`${slugify(files[0].name)}-${config.mode}.pdf`, await pdf.save(), 'application/pdf')]);
                return;
            }

            if (config.mode === 'metadata-view' || config.mode === 'metadata-remove') {
                requireFiles(1);
                const pdf = await PDFDocument.load(await files[0].arrayBuffer());
                if (config.mode === 'metadata-view') {
                    setMetadata(readMetadata(pdf));
                    return;
                }
                pdf.setTitle('');
                pdf.setAuthor('');
                pdf.setSubject('');
                pdf.setKeywords([]);
                pdf.setCreator('');
                pdf.setProducer('');
                pdf.setCreationDate(new Date(0));
                pdf.setModificationDate(new Date(0));
                setMetadata(readMetadata(pdf));
                setOutputs([saveOutputBlob(`${slugify(files[0].name)}-metadata-cleared.pdf`, await pdf.save(), 'application/pdf')]);
                return;
            }

            if (config.mode === 'extract') {
                requireFiles(1);
                const pages = await extractPdfPages(files[0]);
                const output = buildExtractedOutput(config.outputFormat || 'txt', files[0], pages);
                setPreviewHtml(output.previewHtml);
                setPreviewText(output.previewText);
                setOutputs([saveOutputBlob(output.fileName, output.content, output.mimeType)]);
                return;
            }

            if (config.mode === 'render-image' || config.mode === 'preview') {
                requireFiles(1);
                const rendered = await renderPdfPages(files[0], config.outputFormat === 'jpg' ? 'jpg' : 'png');
                setOutputs(rendered.outputs);
                setPreviewUrls(rendered.previews);
                return;
            }

            if (config.mode === 'create-text-pdf') {
                let content = textInput.trim();
                if (files[0]) {
                    content = await fileToText(files[0]);
                }
                if (!content) {
                    throw new Error('Paste text or upload a supported text-based file.');
                }
                setPreviewText(content);
                setOutputs([saveOutputBlob(`${slugify(tool?.slug || 'document')}.pdf`, await createTextPdf(content, tool?.name || 'Text to PDF'), 'application/pdf')]);
                return;
            }

            if (config.mode === 'create-image-pdf') {
                requireFiles(1);
                const pdf = await PDFDocument.create();
                for (const file of files) {
                    const bytes = await file.arrayBuffer();
                    const image = file.type === 'image/png' ? await pdf.embedPng(bytes) : await pdf.embedJpg(bytes);
                    const page = pdf.addPage([image.width, image.height]);
                    page.drawImage(image, { x: 0, y: 0, width: image.width, height: image.height });
                }
                setOutputs([saveOutputBlob(`${slugify(tool?.slug || 'images')}.pdf`, await pdf.save(), 'application/pdf')]);
                return;
            }

            if (config.mode === 'form-fill') {
                requireFiles(1);
                const pdf = await PDFDocument.load(await files[0].arrayBuffer());
                const form = pdf.getForm();
                for (const fieldState of formFields) {
                    const field = (form.getFields() as any[]).find((candidate) => candidate.getName() === fieldState.name);
                    if (!field) {
                        continue;
                    }
                    const type = field.constructor.name;
                    if (type === 'PDFTextField') {
                        field.setText(fieldState.value || '');
                    } else if (type === 'PDFCheckBox') {
                        if (fieldState.checked) {
                            field.check();
                        } else {
                            field.uncheck();
                        }
                    } else if (type === 'PDFDropdown' || type === 'PDFOptionList') {
                        if (fieldState.value) {
                            field.select(fieldState.value);
                        } else {
                            field.clear();
                        }
                    } else if (type === 'PDFRadioGroup') {
                        if (fieldState.value) {
                            field.select(fieldState.value);
                        } else {
                            field.clear();
                        }
                    }
                }
                const font = await pdf.embedFont(StandardFonts.Helvetica);
                form.updateFieldAppearances(font);
                if (flattenForm) {
                    form.flatten();
                }
                setOutputs([saveOutputBlob(`${slugify(files[0].name)}-filled.pdf`, await pdf.save(), 'application/pdf')]);
                return;
            }

            if (config.mode === 'annotate' || config.mode === 'highlight' || config.mode === 'signature') {
                requireFiles(1);
                const pdf = await PDFDocument.load(await files[0].arrayBuffer());
                const pages = pdf.getPages();
                const font = await pdf.embedFont(StandardFonts.Helvetica);
                const targets = parsePageList(pageList, pages.length);
                const pageIndexes = targets.length > 0 ? targets.map((value) => value - 1) : pages.map((_, index) => index);
                const overlay = textInput.trim() || (config.mode === 'signature' ? 'Signed electronically' : 'Review note');

                for (const index of pageIndexes) {
                    const page = pages[index];
                    const { width, height } = page.getSize();
                    if (config.mode === 'highlight') {
                        page.drawRectangle({ x: 40, y: height - 90, width: Math.min(width - 80, 360), height: 28, color: rgb(1, 0.95, 0.35), opacity: 0.6 });
                        page.drawText(overlay, { x: 46, y: height - 80, size: 12, font, color: rgb(0.2, 0.2, 0.2) });
                    } else if (config.mode === 'annotate') {
                        page.drawRectangle({ x: width - 220, y: height - 140, width: 180, height: 80, color: rgb(1, 0.98, 0.72), opacity: 0.95, borderColor: rgb(0.75, 0.65, 0.2), borderWidth: 1 });
                        page.drawText(overlay.slice(0, 160), { x: width - 210, y: height - 90, size: 11, font, color: rgb(0.2, 0.2, 0.2), maxWidth: 160, lineHeight: 13 });
                    } else {
                        const label = `${overlay}  ${new Date().toISOString().slice(0, 10)}`;
                        page.drawText(label, { x: width - Math.min(240, font.widthOfTextAtSize(label, 12) + 24), y: 28, size: 12, font, color: rgb(0.1, 0.2, 0.45) });
                    }
                }

                setOutputs([saveOutputBlob(`${slugify(files[0].name)}-${config.mode}.pdf`, await pdf.save(), 'application/pdf')]);
                return;
            }

            if (config.mode === 'raster-filter') {
                requireFiles(1);
                const filter = slug === 'pdf-to-black-and-white' ? 'bw' : 'grayscale';
                const rebuilt = await rasterizePdfToPdf(files[0], filter);
                setPreviewUrls(rebuilt.previews);
                setOutputs([saveOutputBlob(`${slugify(files[0].name)}-${filter === 'bw' ? 'black-white' : 'grayscale'}.pdf`, rebuilt.bytes, 'application/pdf')]);
                return;
            }

            if (config.mode === 'split-size') {
                requireFiles(1);
                const targetBytes = Math.max(0.5, Number(splitSizeMb) || 5) * 1024 * 1024;
                const source = await PDFDocument.load(await files[0].arrayBuffer());
                const pageSizes: number[] = [];
                for (const index of source.getPageIndices()) {
                    const probe = await PDFDocument.create();
                    const [page] = await probe.copyPages(source, [index]);
                    probe.addPage(page);
                    pageSizes.push((await probe.save()).length);
                }
                const chunks: number[][] = [];
                let current: number[] = [];
                let currentSize = 0;
                pageSizes.forEach((size, index) => {
                    if (current.length > 0 && currentSize + size > targetBytes) {
                        chunks.push(current);
                        current = [];
                        currentSize = 0;
                    }
                    current.push(index);
                    currentSize += size;
                });
                if (current.length > 0) {
                    chunks.push(current);
                }
                const results: OutputFile[] = [];
                for (let i = 0; i < chunks.length; i += 1) {
                    const doc = await PDFDocument.create();
                    const copied = await doc.copyPages(source, chunks[i]);
                    copied.forEach((page) => doc.addPage(page));
                    results.push(saveOutputBlob(`${slugify(files[0].name)}-part-${i + 1}.pdf`, await doc.save(), 'application/pdf'));
                }
                setPreviewText(`Target per part: ${splitSizeMb} MB\nGenerated parts: ${results.length}`);
                setOutputs(results);
                return;
            }

            if (config.mode === 'ocr') {
                requireFiles(1);
                const ocrResult = await runPdfOcr(files[0]);
                const text = ocrResult.pages.map((page, index) => `Page ${index + 1}\n${page || '[No OCR text detected]'}\n`).join('\n');
                setPreviewText(text);
                setPreviewUrls(ocrResult.previews);
                setOutputs([saveOutputBlob(`${slugify(files[0].name)}-ocr.txt`, text, 'text/plain;charset=utf-8')]);
                return;
            }

            if (config.mode === 'image-extract') {
                requireFiles(1);
                const extracted = await extractEmbeddedPdfImages(files[0]);
                if (extracted.outputs.length > 0) {
                    setPreviewUrls(extracted.previews);
                    setOutputs(extracted.outputs);
                    setPreviewText(`Extracted ${extracted.outputs.length} embedded image candidate(s).`);
                } else {
                    const rendered = await renderPdfPagesToPngBlobs(files[0], 2);
                    const results = rendered.blobs.map((blob, index) => saveOutputBlob(`${slugify(files[0].name)}-page-render-${index + 1}.png`, blob, 'image/png'));
                    setPreviewUrls(rendered.previews);
                    setOutputs(results);
                    setPreviewText('No embedded image objects were extracted. Fell back to page-rendered PNGs.');
                }
                return;
            }

            if (config.mode === 'a11y-check') {
                requireFiles(1);
                const report = await buildAccessibilityReport(files[0]);
                setAccessibilityFindings(report.findings);
                setPreviewText(report.summary);
                setOutputs([saveOutputBlob(`${slugify(files[0].name)}-accessibility-report.txt`, report.summary, 'text/plain;charset=utf-8')]);
                return;
            }

            if (config.mode === 'repair' || config.mode === 'optimize') {
                requireFiles(1);
                const originalSize = files[0].size;
                const pdf = await PDFDocument.load(await files[0].arrayBuffer());
                const bytes = await pdf.save();
                setPreviewText(`Original size: ${formatBytes(originalSize)}\nRewritten size: ${formatBytes(bytes.length)}`);
                setOutputs([saveOutputBlob(`${slugify(files[0].name)}-${config.mode === 'repair' ? 'repaired' : 'optimized'}.pdf`, bytes, 'application/pdf')]);
                return;
            }

            if (config.mode === 'compare') {
                requireFiles(2);
                const [firstPages, secondPages] = await Promise.all([extractPdfPages(files[0]), extractPdfPages(files[1])]);
                const maxPages = Math.max(firstPages.length, secondPages.length);
                const changedPages: string[] = [];
                for (let index = 0; index < maxPages; index += 1) {
                    if ((firstPages[index] || '') !== (secondPages[index] || '')) {
                        changedPages.push(`Page ${index + 1} differs.`);
                    }
                }
                setCompareResult([
                    `${files[0].name}: ${firstPages.length} page(s)`,
                    `${files[1].name}: ${secondPages.length} page(s)`,
                    `Page count delta: ${firstPages.length - secondPages.length}`,
                    changedPages.length ? `Differences detected on ${changedPages.length} page(s).` : 'No text differences detected.',
                    ...changedPages.slice(0, 20),
                ].join('\n'));
                return;
            }

            if (config.mode === 'booklet') {
                requireFiles(1);
                const source = await PDFDocument.load(await files[0].arrayBuffer());
                const total = source.getPageCount();
                const padded = Math.ceil(total / 4) * 4;
                const order: number[] = [];
                for (let left = 0, right = padded - 1; left < right; left += 2, right -= 2) {
                    order.push(right, left, left + 1, right - 1);
                }
                const usable = order.filter((index) => index < total);
                const next = await PDFDocument.create();
                const copied = await next.copyPages(source, usable);
                copied.forEach((page) => next.addPage(page));
                setOutputs([saveOutputBlob(`${slugify(files[0].name)}-booklet.pdf`, await next.save(), 'application/pdf')]);
                return;
            }
        } catch (operationError) {
            console.error('PDF operation failed', operationError);
            setError(operationError instanceof Error ? operationError.message : 'PDF operation failed.');
        } finally {
            setIsProcessing(false);
        }
    };

    const showTextArea = config.inputKind === 'text-or-file' || config.mode === 'annotate' || config.mode === 'highlight' || config.mode === 'signature';
    const needsPageRange = config.mode === 'split-range';
    const needsPageList = config.mode === 'reorder' || config.mode === 'duplicate' || config.mode === 'delete' || config.mode === 'annotate' || config.mode === 'highlight' || config.mode === 'signature';

    return (
        <div className={s.wrapper}>
            <div className={s.panel}>
                <div style={{ position: 'relative', zIndex: 1, padding: '1rem 1.25rem', borderRadius: 'var(--radius-md)', background: 'var(--background)', border: '1px solid var(--border-color)' }}>
                    <div style={{ fontWeight: 700, marginBottom: '0.35rem' }}>{tool?.name || 'PDF Tool'}</div>
                    <div className={s.statsText}>{config.note || config.description}</div>
                </div>

                {config.mode !== 'unsupported' && config.inputKind !== 'none' ? (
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
                            accept={accepts}
                            multiple={config.inputKind === 'pdf-multi' || config.inputKind === 'image-multi' || config.inputKind === 'pdf-two'}
                            onChange={handleFileChange}
                            style={{ display: 'none' }}
                        />
                        <svg className={s.uploadIcon} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M12 12v9m0 0l-3-3m3 3l3-3" />
                        </svg>
                        <div>
                            <p className={s.dropText}>Click or drag files here</p>
                            <p className={s.dropSubtext}>
                                {config.inputKind === 'pdf-two' ? 'Select exactly two PDFs.' : config.inputKind === 'pdf-multi' ? 'Multiple files are allowed.' : 'Processing happens locally in the browser.'}
                            </p>
                        </div>
                    </div>
                ) : null}

                {files.length > 0 ? (
                    <div className={s.previewSection}>
                        {files.map((file, index) => (
                            <div key={`${file.name}-${index}`} style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', alignItems: 'center', padding: '0.85rem 1rem', borderRadius: 'var(--radius-sm)', background: 'var(--background)', border: '1px solid var(--border-color)', position: 'relative', zIndex: 1 }}>
                                <div style={{ overflow: 'hidden' }}>
                                    <div style={{ fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{file.name}</div>
                                    <div className={s.statsText}>{formatBytes(file.size)}</div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : null}

                {(needsPageRange || needsPageList || config.mode === 'rotate' || config.mode === 'crop' || config.mode === 'watermark' || config.mode === 'header-footer' || config.mode === 'split-size') ? (
                    <div className={s.optionsGrid} style={{ position: 'relative', zIndex: 1 }}>
                        {needsPageRange ? (
                            <div className={s.formGroup}>
                                <label className={s.label}>Page Range</label>
                                <input className={s.input} value={pageRange} onChange={(event) => setPageRange(event.target.value)} placeholder="2-5" />
                            </div>
                        ) : null}
                        {needsPageList ? (
                            <div className={s.formGroup}>
                                <label className={s.label}>Page List</label>
                                <input className={s.input} value={pageList} onChange={(event) => setPageList(event.target.value)} placeholder="3,1,2" />
                            </div>
                        ) : null}
                        {config.mode === 'rotate' ? (
                            <div className={s.formGroup}>
                                <label className={s.label}>Rotation</label>
                                <select className={s.select} value={rotation} onChange={(event) => setRotation(event.target.value)}>
                                    <option value="90">90°</option>
                                    <option value="180">180°</option>
                                    <option value="270">270°</option>
                                </select>
                            </div>
                        ) : null}
                        {config.mode === 'crop' ? (
                            <div className={s.formGroup}>
                                <label className={s.label}>Crop Margin (pt)</label>
                                <input className={s.input} value={margin} onChange={(event) => setMargin(event.target.value)} placeholder="24" />
                            </div>
                        ) : null}
                        {config.mode === 'watermark' ? (
                            <div className={s.formGroup}>
                                <label className={s.label}>Watermark Text</label>
                                <input className={s.input} value={watermarkText} onChange={(event) => setWatermarkText(event.target.value)} placeholder="CONFIDENTIAL" />
                            </div>
                        ) : null}
                        {config.mode === 'header-footer' ? (
                            <>
                                <div className={s.formGroup}>
                                    <label className={s.label}>Header</label>
                                    <input className={s.input} value={headerText} onChange={(event) => setHeaderText(event.target.value)} placeholder="Quarterly Report" />
                                </div>
                                <div className={s.formGroup}>
                                    <label className={s.label}>Footer</label>
                                    <input className={s.input} value={footerText} onChange={(event) => setFooterText(event.target.value)} placeholder="Internal Use Only" />
                                </div>
                            </>
                        ) : null}
                        {config.mode === 'split-size' ? (
                            <div className={s.formGroup}>
                                <label className={s.label}>Target Size (MB)</label>
                                <input className={s.input} value={splitSizeMb} onChange={(event) => setSplitSizeMb(event.target.value)} placeholder="5" />
                            </div>
                        ) : null}
                    </div>
                ) : null}

                {showTextArea ? (
                    <div className={s.formGroup} style={{ position: 'relative', zIndex: 1 }}>
                        <label className={s.label}>Text Content</label>
                        <textarea className={s.input} rows={10} value={textInput} onChange={(event) => setTextInput(event.target.value)} placeholder={config.inputKind === 'text-or-file' ? 'Paste text here, or upload a supported text-based file above.' : 'Enter the note/signature text to burn into the PDF.'} />
                    </div>
                ) : null}

                {config.mode === 'form-fill' && formFields.length > 0 ? (
                    <div className={s.previewSection} style={{ position: 'relative', zIndex: 1 }}>
                        {formFields.map((field, index) => (
                            <div key={`${field.name}-${index}`} className={s.formGroup} style={{ padding: '0.85rem 1rem', borderRadius: 'var(--radius-sm)', background: 'var(--background)', border: '1px solid var(--border-color)' }}>
                                <label className={s.label}>{field.name}</label>
                                {field.type === 'PDFCheckBox' ? (
                                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                                        <input type="checkbox" checked={!!field.checked} onChange={(event) => setFormFields((current) => current.map((item, currentIndex) => currentIndex === index ? { ...item, checked: event.target.checked, value: event.target.checked ? 'true' : 'false' } : item))} />
                                        <span>Checked</span>
                                    </label>
                                ) : field.options && field.options.length > 0 ? (
                                    <select className={s.select} value={field.value} onChange={(event) => setFormFields((current) => current.map((item, currentIndex) => currentIndex === index ? { ...item, value: event.target.value } : item))}>
                                        <option value="">Select...</option>
                                        {field.options.map((option) => (
                                            <option key={option} value={option}>{option}</option>
                                        ))}
                                    </select>
                                ) : (
                                    <input className={s.input} value={field.value} onChange={(event) => setFormFields((current) => current.map((item, currentIndex) => currentIndex === index ? { ...item, value: event.target.value } : item))} />
                                )}
                                <div className={s.statsText}>{field.type}</div>
                            </div>
                        ))}
                        <label style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                            <input type="checkbox" checked={flattenForm} onChange={(event) => setFlattenForm(event.target.checked)} />
                            <span>Flatten form fields into static content</span>
                        </label>
                    </div>
                ) : null}

                {error ? (
                    <div style={{ position: 'relative', zIndex: 1, padding: '0.85rem 1rem', borderRadius: 'var(--radius-sm)', background: 'rgba(239, 68, 68, 0.12)', border: '1px solid rgba(239, 68, 68, 0.35)', color: '#fca5a5' }}>
                        {error}
                    </div>
                ) : null}

                {config.mode === 'unsupported' ? (
                    <div style={{ position: 'relative', zIndex: 1, padding: '1rem 1.25rem', borderRadius: 'var(--radius-md)', background: 'rgba(245, 158, 11, 0.12)', border: '1px solid rgba(245, 158, 11, 0.35)', color: '#fcd34d' }}>
                        {config.unsupportedReason}
                    </div>
                ) : null}

                {metadata ? (
                    <div className={s.previewSection} style={{ position: 'relative', zIndex: 1 }}>
                        {Object.entries(metadata).map(([key, value]) => (
                            <div key={key} style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', padding: '0.75rem 1rem', borderRadius: 'var(--radius-sm)', background: 'var(--background)', border: '1px solid var(--border-color)' }}>
                                <strong style={{ textTransform: 'capitalize' }}>{key}</strong>
                                <span style={{ textAlign: 'right', color: 'var(--text-muted)' }}>{value || 'Not set'}</span>
                            </div>
                        ))}
                    </div>
                ) : null}

                {accessibilityFindings.length > 0 ? (
                    <div className={s.previewSection} style={{ position: 'relative', zIndex: 1 }}>
                        {accessibilityFindings.map((item) => (
                            <div key={item.label} style={{ padding: '0.85rem 1rem', borderRadius: 'var(--radius-sm)', background: 'var(--background)', border: '1px solid var(--border-color)' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', alignItems: 'center' }}>
                                    <strong>{item.label}</strong>
                                    <span style={{ color: item.status === 'pass' ? '#34d399' : item.status === 'warn' ? '#fbbf24' : '#f87171' }}>{item.status.toUpperCase()}</span>
                                </div>
                                <div className={s.statsText} style={{ marginTop: '0.35rem' }}>{item.detail}</div>
                            </div>
                        ))}
                    </div>
                ) : null}

                {compareResult ? (
                    <textarea className={s.input} rows={10} readOnly value={compareResult} style={{ position: 'relative', zIndex: 1 }} />
                ) : null}

                {previewText ? (
                    <textarea className={s.input} rows={14} readOnly value={previewText} style={{ position: 'relative', zIndex: 1 }} />
                ) : null}

                {previewHtml ? (
                    <iframe title={`${slug}-preview`} srcDoc={previewHtml} style={{ position: 'relative', zIndex: 1, width: '100%', minHeight: '520px', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', background: '#fff' }} />
                ) : null}

                {previewUrls.length > 0 ? (
                    <div className={s.optionsGrid} style={{ position: 'relative', zIndex: 1 }}>
                        {previewUrls.map((url, index) => (
                            <img key={url} src={url} alt={`Preview ${index + 1}`} style={{ width: '100%', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: '#fff' }} />
                        ))}
                    </div>
                ) : null}

                {outputs.length > 0 ? (
                    <div className={s.previewSection} style={{ position: 'relative', zIndex: 1 }}>
                        {outputs.map((output) => (
                            <div key={output.url} style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', alignItems: 'center', padding: '0.85rem 1rem', borderRadius: 'var(--radius-sm)', background: 'var(--background)', border: '1px solid var(--border-color)' }}>
                                <div style={{ overflow: 'hidden' }}>
                                    <div style={{ fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{output.name}</div>
                                    <div className={s.statsText}>{formatBytes(output.size)}</div>
                                </div>
                                <a className={s.btnPrimary} href={output.url} download={output.name}>Download</a>
                            </div>
                        ))}
                    </div>
                ) : null}

                <div className={s.actionRow} style={{ position: 'relative', zIndex: 1 }}>
                    <div className={s.statsText}>
                        {config.mode === 'unsupported' ? 'Unavailable in the current local implementation.' : 'Files stay in the browser during processing.'}
                    </div>
                    <div className={s.btnGroup}>
                        <button className={s.btnSecondary} onClick={() => { setFiles([]); setTextInput(''); resetResults(); }}>
                            Reset
                        </button>
                        {config.mode !== 'unsupported' ? (
                            <button className={s.btnPrimary} onClick={runOperation} disabled={isProcessing}>
                                {isProcessing ? 'Processing...' : config.buttonLabel}
                            </button>
                        ) : null}
                    </div>
                </div>
            </div>
        </div>
    );
}
