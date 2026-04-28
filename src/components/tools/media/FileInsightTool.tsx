'use client';

import React, { ChangeEvent, useMemo, useState } from 'react';
import JSZip from 'jszip';
import { Tool } from '../../../lib/tools';
import s from '../developers/DevTools.module.css';

interface Props {
    tool?: Tool;
}

type BookmarkNode = {
    id: string;
    title: string;
    pageNumber: number | null;
    depth: number;
};

type Thumbnail = {
    pageNumber: number;
    url: string;
};

export default function FileInsightTool({ tool }: Props) {
    const slug = tool?.slug || 'local-zip-file-list-viewer';
    const [output, setOutput] = useState('');
    const [summary, setSummary] = useState('');
    const [bookmarks, setBookmarks] = useState<BookmarkNode[]>([]);
    const [previewUrl, setPreviewUrl] = useState('');
    const [activeBookmarkId, setActiveBookmarkId] = useState('');
    const [search, setSearch] = useState('');
    const [thumbnails, setThumbnails] = useState<Thumbnail[]>([]);
    const [pdfDocRef, setPdfDocRef] = useState<any>(null);
    const [thumbnailLimit, setThumbnailLimit] = useState(8);
    const [currentPage, setCurrentPage] = useState<number | null>(null);
    const [pageJump, setPageJump] = useState('');

    const filteredBookmarks = useMemo(
        () => bookmarks.filter((bookmark) => bookmark.title.toLowerCase().includes(search.toLowerCase())),
        [bookmarks, search],
    );

    const renderPagePreview = async (doc: any, pageNumber: number, scale: number) => {
        const page = await doc.getPage(pageNumber);
        const viewport = page.getViewport({ scale });
        const canvas = document.createElement('canvas');
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        const ctx = canvas.getContext('2d');
        if (!ctx) return '';
        await page.render({ canvas, canvasContext: ctx, viewport }).promise;
        return canvas.toDataURL('image/png');
    };

    const handleFile = async (event: ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;
        setPreviewUrl('');
        setBookmarks([]);
        setActiveBookmarkId('');
        setThumbnails([]);
        setSearch('');
        setThumbnailLimit(8);
        setCurrentPage(null);
        setPageJump('');

        if (slug === 'local-zip-file-list-viewer') {
            const zip = await JSZip.loadAsync(file);
            const entries = Object.values(zip.files).map((entry) => `${entry.dir ? '[dir]' : '[file]'} ${entry.name}`);
            const fileCount = Object.values(zip.files).filter((entry) => !entry.dir).length;
            const dirCount = Object.values(zip.files).filter((entry) => entry.dir).length;
            setSummary(`Files: ${fileCount}\nFolders: ${dirCount}`);
            setOutput(entries.join('\n'));
            return;
        }

        if (slug === 'pdf-bookmark-viewer') {
            const pdfjsLib = await import('pdfjs-dist');
            if (!pdfjsLib.GlobalWorkerOptions.workerSrc) {
                pdfjsLib.GlobalWorkerOptions.workerSrc = new URL('pdfjs-dist/build/pdf.worker.mjs', import.meta.url).toString();
            }
            const buffer = await file.arrayBuffer();
            const doc = await pdfjsLib.getDocument({ data: buffer }).promise;
            setPdfDocRef(doc);
            const outline = await doc.getOutline();
            const lines: string[] = [];
            const nodes: BookmarkNode[] = [];

            const visit = async (items: any[], depth: number) => {
                for (const item of items) {
                    let pageNumber: number | null = null;
                    try {
                        const destination = item.dest ? await doc.getDestination(item.dest) : null;
                        const target = Array.isArray(destination) ? destination[0] : null;
                        if (target) {
                            const pageIndex = await doc.getPageIndex(target);
                            pageNumber = pageIndex + 1;
                        }
                    } catch {
                        pageNumber = null;
                    }
                    lines.push(`${'  '.repeat(depth)}- ${item.title}${pageNumber ? ` (page ${pageNumber})` : ''}`);
                    nodes.push({ id: crypto.randomUUID(), title: item.title, pageNumber, depth });
                    if (item.items?.length) await visit(item.items, depth + 1);
                }
            };

            if (outline?.length) {
                await visit(outline, 0);
                setSummary(`Bookmarks: ${lines.length}\nPages: ${doc.numPages}`);
                setOutput(lines.join('\n'));
                setBookmarks(nodes);
                const firstWithPage = nodes.find((node) => node.pageNumber);
                if (firstWithPage?.pageNumber) {
                    setActiveBookmarkId(firstWithPage.id);
                    setCurrentPage(firstWithPage.pageNumber);
                    setPageJump(String(firstWithPage.pageNumber));
                    setPreviewUrl(await renderPagePreview(doc, firstWithPage.pageNumber, 1.2));
                }
            } else {
                setSummary(`Pages: ${doc.numPages}`);
                setOutput('No bookmarks / outline entries found in this PDF.');
            }

            const pages = Array.from({ length: doc.numPages }, (_, index) => index + 1).slice(0, Math.min(doc.numPages, 8));
            const thumbs = await Promise.all(pages.map(async (pageNumber) => ({ pageNumber, url: await renderPagePreview(doc, pageNumber, 0.25) })));
            setThumbnails(thumbs);
        }
    };

    const previewBookmark = async (bookmark: BookmarkNode) => {
        if (!bookmark.pageNumber || !pdfDocRef) return;
        setActiveBookmarkId(bookmark.id);
        setCurrentPage(bookmark.pageNumber);
        setPageJump(String(bookmark.pageNumber));
        setPreviewUrl(await renderPagePreview(pdfDocRef, bookmark.pageNumber, 1.2));
    };

    const previewPage = async (pageNumber: number) => {
        if (!pdfDocRef) return;
        setCurrentPage(pageNumber);
        setPageJump(String(pageNumber));
        setPreviewUrl(await renderPagePreview(pdfDocRef, pageNumber, 1.2));
    };

    const loadMoreThumbnails = async () => {
        if (!pdfDocRef) return;
        const nextLimit = Math.min(thumbnailLimit + 8, pdfDocRef.numPages);
        const missingPages = Array.from({ length: nextLimit - thumbnails.length }, (_, index) => thumbnails.length + index + 1);
        const nextThumbs = await Promise.all(missingPages.map(async (pageNumber) => ({ pageNumber, url: await renderPagePreview(pdfDocRef, pageNumber, 0.25) })));
        setThumbnails((current) => [...current, ...nextThumbs]);
        setThumbnailLimit(nextLimit);
    };

    return (
        <div className={s.wrapper}>
            <div className={`${s.grid} ${slug === 'pdf-bookmark-viewer' ? s.gridSplit : ''}`}>
                <div className={s.panel}>
                    <div className={s.panelHeader}>
                        <h3 className={s.panelTitle}>{tool?.name}</h3>
                    </div>
                    <input
                        type="file"
                        accept={slug === 'local-zip-file-list-viewer' ? '.zip' : 'application/pdf'}
                        onChange={(event) => void handleFile(event)}
                        style={{ width: '100%', padding: '0.75rem', background: 'var(--bg-secondary)', color: 'inherit', border: '1px solid var(--border-color)', borderRadius: '8px' }}
                    />
                    {summary && <div style={{ color: 'var(--text-muted)', whiteSpace: 'pre-wrap', fontSize: '0.95rem' }}>{summary}</div>}
                    {slug === 'pdf-bookmark-viewer' && bookmarks.length > 0 && (
                        <>
                            <input
                                value={search}
                                onChange={(event) => setSearch(event.target.value)}
                                placeholder="Search bookmarks"
                                style={{ width: '100%', padding: '0.75rem', background: 'var(--bg-secondary)', color: 'inherit', border: '1px solid var(--border-color)', borderRadius: '8px' }}
                            />
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '0.5rem' }}>
                                <input
                                    value={pageJump}
                                    onChange={(event) => setPageJump(event.target.value)}
                                    placeholder="Jump to page"
                                    style={{ width: '100%', padding: '0.75rem', background: 'var(--bg-secondary)', color: 'inherit', border: '1px solid var(--border-color)', borderRadius: '8px' }}
                                />
                                <button className={s.btnSecondary} onClick={() => void previewPage(Math.max(1, Math.min(Number(pageJump) || 1, pdfDocRef?.numPages || 1)))}>
                                    Go
                                </button>
                            </div>
                            <div style={{ display: 'grid', gap: '0.5rem', maxHeight: 280, overflow: 'auto' }}>
                                {filteredBookmarks.map((bookmark) => (
                                    <button
                                        key={bookmark.id}
                                        onClick={() => void previewBookmark(bookmark)}
                                        style={{
                                            textAlign: 'left',
                                            padding: '0.6rem 0.75rem',
                                            marginLeft: `${bookmark.depth * 16}px`,
                                            borderRadius: '8px',
                                            border: activeBookmarkId === bookmark.id ? '1px solid var(--primary)' : '1px solid var(--border-color)',
                                            background: activeBookmarkId === bookmark.id ? 'var(--bg-secondary)' : 'transparent',
                                            color: 'inherit',
                                            cursor: bookmark.pageNumber ? 'pointer' : 'default',
                                        }}
                                    >
                                        {bookmark.title}
                                        {bookmark.pageNumber ? ` (page ${bookmark.pageNumber})` : ''}
                                    </button>
                                ))}
                            </div>
                        </>
                    )}
                    <div className={s.textContainer}>
                        <textarea className={`${s.textarea} ${s.readonly}`} value={output} readOnly />
                    </div>
                </div>

                {slug === 'pdf-bookmark-viewer' && (
                    <div className={s.panel}>
                        <div className={s.panelHeader}>
                            <h3 className={s.panelTitle}>Preview / Thumbnails</h3>
                        </div>
                        {previewUrl ? (
                            <div style={{ border: '1px solid var(--border-color)', borderRadius: '12px', overflow: 'hidden', background: '#fff' }}>
                                <img src={previewUrl} alt="Bookmark target preview" style={{ width: '100%', display: 'block' }} />
                            </div>
                        ) : (
                            <div style={{ color: 'var(--text-muted)' }}>Select a bookmark or thumbnail to preview it.</div>
                        )}
                        {thumbnails.length > 0 && (
                            <>
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.75rem', maxHeight: 320, overflow: 'auto' }}>
                                    {thumbnails.map((thumb) => (
                                        <button key={thumb.pageNumber} onClick={() => void previewPage(thumb.pageNumber)} style={{ border: currentPage === thumb.pageNumber ? '2px solid var(--primary)' : '1px solid var(--border-color)', borderRadius: '10px', background: 'var(--bg-secondary)', padding: '0.35rem', cursor: 'pointer' }}>
                                            <img src={thumb.url} alt={`Page ${thumb.pageNumber}`} style={{ width: '100%', display: 'block', borderRadius: 6, background: '#fff' }} />
                                            <div style={{ marginTop: '0.35rem', fontSize: '0.8rem', fontWeight: currentPage === thumb.pageNumber ? 700 : 400 }}>Page {thumb.pageNumber}</div>
                                        </button>
                                    ))}
                                </div>
                                {pdfDocRef && thumbnails.length < pdfDocRef.numPages && (
                                    <button className={s.generateBtn} onClick={() => void loadMoreThumbnails()}>
                                        Load More Thumbnails
                                    </button>
                                )}
                            </>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
