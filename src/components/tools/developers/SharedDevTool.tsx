'use client';

import React, { useState, useEffect } from 'react';
import { Tool } from '../../../lib/tools';
import s from './DevTools.module.css';
import CryptoJS from 'crypto-js';

interface Props {
    tool?: Tool;
}

export default function SharedDevTool({ tool }: Props) {
    const slug = tool?.slug || 'uuid-generator';
    const toolTitle = tool?.name || 'Developer Tool';

    // Determine the layout mode based on slug type
    const isGenerator = slug.includes('generator') && !slug.includes('hash');
    const isEncoder = slug.includes('encoder') || slug.includes('decoder');
    const isHasher = slug.includes('hash') || slug.includes('md5') || slug.includes('sha');

    const [input, setInput] = useState('');
    const [output, setOutput] = useState('');

    // Processor for encoding/decoding/hashing
    const processContent = (text: string): string => {
        if (!text) return '';
        try {
            if (slug.includes('base64-encode') || slug === 'base64-encoder') {
                return btoa(unescape(encodeURIComponent(text)));
            }
            if (slug.includes('base64-decode') || slug === 'base64-decoder') {
                return decodeURIComponent(escape(atob(text)));
            }
            if (slug.includes('url-encode') || slug === 'url-encoder') {
                return encodeURIComponent(text);
            }
            if (slug.includes('url-decode') || slug === 'url-decoder') {
                return decodeURIComponent(text);
            }
            if (slug.includes('html-encode') || slug === 'html-entity-encoder' || slug === 'html-encoder') {
                return text.replace(/[\u00A0-\u9999<>\&]/g, (i) => `&#${i.charCodeAt(0)};`);
            }
            if (slug.includes('html-decode') || slug === 'html-entity-decoder' || slug === 'html-decoder') {
                const doc = new DOMParser().parseFromString(text, 'text/html');
                return doc.documentElement.textContent || '';
            }
            if (slug.includes('unicode-escape-encode')) {
                return text.replace(/[\s\S]/g, (c) => '\\u' + ('0000' + c.charCodeAt(0).toString(16)).toUpperCase().slice(-4));
            }
            if (slug.includes('unicode-escape-decode') || slug.includes('unicode')) {
                return text.replace(/\\u[\dA-F]{4}/gi, (m) => String.fromCharCode(parseInt(m.replace(/\\u/g, ''), 16)));
            }

            // Hashes
            if (slug.includes('md5')) return CryptoJS.MD5(text).toString();
            if (slug.includes('sha1')) return CryptoJS.SHA1(text).toString();
            if (slug.includes('sha256') || slug === 'sha-hash-generator-text') return CryptoJS.SHA256(text).toString();
            if (slug.includes('sha512')) return CryptoJS.SHA512(text).toString();
            if (slug.includes('sha3')) return CryptoJS.SHA3(text).toString();
            if (slug.includes('ripemd160')) return CryptoJS.RIPEMD160(text).toString();
            if (slug.includes('hash-generator')) return `MD5: ${CryptoJS.MD5(text).toString()}\nSHA1: ${CryptoJS.SHA1(text).toString()}\nSHA256: ${CryptoJS.SHA256(text).toString()}`;
            if (slug.includes('hmac')) return CryptoJS.HmacSHA256(text, 'secret').toString(); // Simple fallback

            if (slug.includes('text-to-binary') || slug.includes('binary-encode')) {
                return text.split('').map(c => c.charCodeAt(0).toString(2).padStart(8, '0')).join(' ');
            }
            if (slug.includes('binary-to-text') || slug.includes('binary-decode')) {
                return text.replace(/\s+/g, '').match(/.{1,8}/g)?.map(b => String.fromCharCode(parseInt(b, 2))).join('') || '';
            }

            if (slug.includes('text-to-ascii')) return text.split('').map(c => c.charCodeAt(0)).join(' ');
            if (slug.includes('ascii-to-text')) return text.split(' ').map(c => String.fromCharCode(parseInt(c, 10))).join('');

            if (slug.includes('text-to-hex')) return text.split('').map(c => c.charCodeAt(0).toString(16).padStart(2, '0')).join(' ');
            if (slug.includes('hex-to-text') || slug.includes('hex-decoder')) return text.replace(/\s+/g, '').match(/.{1,2}/g)?.map(h => String.fromCharCode(parseInt(h, 16))).join('') || '';

            return text;
        } catch (e) {
            return `Error processing input: ${(e as Error).message}`;
        }
    };

    // Generator logic
    const handleGenerate = () => {
        if (slug === 'uuid-generator' || slug === 'guid-generator') {
            setOutput(crypto.randomUUID());
        } else if (slug === 'random-string-generator') {
            const arr = new Uint8Array(16);
            crypto.getRandomValues(arr);
            setOutput(Array.from(arr, byte => byte.toString(16).padStart(2, '0')).join(''));
        } else {
            // Default UUID
            setOutput(crypto.randomUUID());
        }
    };

    // Live sync for input-based tools
    useEffect(() => {
        if (!isGenerator) {
            setOutput(processContent(input));
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [input, slug]);

    // Initial load for generator
    useEffect(() => {
        if (isGenerator) {
            handleGenerate();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [slug]);

    const handleCopy = () => {
        if (output) {
            navigator.clipboard.writeText(output);
        }
    };

    const handleClear = () => {
        setInput('');
        if (isGenerator) handleGenerate();
    };

    return (
        <div className={s.wrapper}>

            <div className={`${s.grid} ${!isGenerator ? s.gridSplit : ''}`}>

                {/* Input Panel (Hidden for sheer Generators) */}
                {!isGenerator && (
                    <div className={s.panel}>
                        <div className={s.panelHeader}>
                            <h3 className={s.panelTitle}>Input</h3>
                            <button
                                onClick={handleClear}
                                className={s.iconBtn}
                                title="Clear Input"
                                aria-label="Clear all text"
                            >
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <polyline points="3 6 5 6 21 6"></polyline>
                                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                                    <line x1="10" y1="11" x2="10" y2="17"></line>
                                    <line x1="14" y1="11" x2="14" y2="17"></line>
                                </svg>
                            </button>
                        </div>
                        <div className={s.textContainer}>
                            <textarea
                                className={s.textarea}
                                placeholder="Type or paste your input here..."
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                autoFocus
                            />
                        </div>
                    </div>
                )}

                {/* Output Panel */}
                <div className={s.panel}>
                    <div className={s.panelHeader}>
                        <h3 className={s.panelTitle}>{isGenerator ? 'Generated Result' : 'Output'}</h3>
                        <button
                            onClick={handleCopy}
                            className={s.iconBtn}
                            title="Copy Output"
                            aria-label="Copy result to clipboard"
                        >
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                            </svg>
                        </button>
                    </div>

                    <div className={s.textContainer}>
                        <textarea
                            className={`${s.textarea} ${s.readonly}`}
                            placeholder="Your result will appear here..."
                            value={output}
                            readOnly
                        />
                    </div>

                    {isGenerator && (
                        <button
                            className={s.generateBtn}
                            onClick={handleGenerate}
                        >
                            Generate New
                        </button>
                    )}
                </div>

            </div>
        </div>
    );
}
