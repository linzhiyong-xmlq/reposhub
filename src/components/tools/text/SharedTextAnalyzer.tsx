'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Tool } from '../../../lib/tools';
import s from './TextTools.module.css';

interface Props {
    tool?: Tool;
}

export default function SharedTextAnalyzer({ tool }: Props) {
    const [text, setText] = useState('');
    const [stats, setStats] = useState({
        words: 0,
        characters: 0,
        charactersNoSpaces: 0,
        sentences: 0,
        paragraphs: 0,
        readingTime: 0, // in minutes
    });

    const textareaRef = useRef<HTMLTextAreaElement>(null);

    // Dynamic Header based on the tool loaded
    const toolTitle = tool?.name || 'Text Analyzer';

    // Process text and update stats
    useEffect(() => {
        if (!text) {
            setStats({
                words: 0,
                characters: 0,
                charactersNoSpaces: 0,
                sentences: 0,
                paragraphs: 0,
                readingTime: 0,
            });
            return;
        }

        const trimmed = text.trim();

        // Character count
        const chars = text.length;
        const charsNoSpaces = text.replace(/\s+/g, '').length;

        // Word Count: matches word characters including unicode letters, numbers, and basic punctuation attached to letters.
        // A simple approach is split by whitespace and filter out empty.
        const wordsArray = trimmed ? trimmed.split(/\s+/) : [];
        const words = wordsArray.length;

        // Sentence Count: naive split by '.', '!', '?'
        const sentencesArray = text.split(/[.!?]+/).filter(sentence => sentence.trim().length > 0);
        const sentences = sentencesArray.length;

        // Paragraph Count: split by 2 or more newlines or just a newline. Let's do a standard realistic count.
        const paragraphsArray = text.split(/\n+/).filter(para => para.trim().length > 0);
        const paragraphs = paragraphsArray.length;

        // Reading Time: Assume 250 words per minute average reading speed.
        const rTime = words > 0 ? Math.ceil(words / 250) : 0;

        setStats({
            words,
            characters: chars,
            charactersNoSpaces: charsNoSpaces,
            sentences,
            paragraphs,
            readingTime: rTime,
        });
    }, [text]);

    const handleClear = () => {
        setText('');
        if (textareaRef.current) {
            textareaRef.current.focus();
        }
    };

    const handleCopy = () => {
        if (text) {
            navigator.clipboard.writeText(text);
        }
    };

    return (
        <div className={s.wrapper}>
            {/* Main Input Area */}
            <div className={s.inputPanel}>
                <div className={s.headerRow}>
                    <div className={s.actionRow}>
                        <button
                            onClick={handleCopy}
                            className={s.iconBtn}
                            title="Copy Text"
                            aria-label="Copy text to clipboard"
                        >
                            {/* Copy Icon */}
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                            </svg>
                        </button>
                        <button
                            onClick={handleClear}
                            className={s.iconBtn}
                            title="Clear Text"
                            aria-label="Clear all text"
                        >
                            {/* Trash/Clear Icon */}
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <polyline points="3 6 5 6 21 6"></polyline>
                                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                                <line x1="10" y1="11" x2="10" y2="17"></line>
                                <line x1="14" y1="11" x2="14" y2="17"></line>
                            </svg>
                        </button>
                    </div>
                </div>

                <div className={s.textareaWrapper}>
                    <textarea
                        ref={textareaRef}
                        className={s.textarea}
                        placeholder="Type or paste your text here to begin analysis..."
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                        autoFocus
                    />
                </div>
            </div>

            {/* Live Statistics Panel */}
            <div className={s.resultPanel}>
                <div className={s.resultPanelGlow} />

                {/* Top Metrics Grid */}
                <div className={s.statsGrid}>
                    <div className={s.statCard}>
                        <span className={`${s.statValue} ${s.statValueAccent}`}>{stats.words}</span>
                        <span className={s.statLabel}>Words</span>
                    </div>
                    <div className={s.statCard}>
                        <span className={s.statValue}>{stats.characters}</span>
                        <span className={s.statLabel}>Characters</span>
                    </div>
                    <div className={s.statCard}>
                        <span className={s.statValue}>{stats.sentences}</span>
                        <span className={s.statLabel}>Sentences</span>
                    </div>
                    <div className={s.statCard}>
                        <span className={s.statValue}>{stats.paragraphs}</span>
                        <span className={s.statLabel}>Paragraphs</span>
                    </div>
                </div>

                <hr className={s.divider} />

                {/* Additional Details */}
                <div className={s.detailRow}>
                    <span className={s.detailLabel}>Characters (no spaces)</span>
                    <span className={s.detailValue}>{stats.charactersNoSpaces}</span>
                </div>
                <div className={s.detailRow}>
                    <span className={s.detailLabel}>Estimated Reading Time</span>
                    <span className={s.detailValue}>
                        {stats.readingTime} {stats.readingTime === 1 ? 'min' : 'mins'}
                    </span>
                </div>
            </div>
        </div>
    );
}
