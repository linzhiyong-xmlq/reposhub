'use client';

import React, { useState, useEffect } from 'react';
import { Tool } from '../../../lib/tools';
import s from './Generator.module.css';

interface Props {
    tool?: Tool;
}

export default function SharedGenerator({ tool }: Props) {
    const slug = tool?.slug || 'random-password-generator';
    const toolTitle = tool?.name || 'Random Generator';

    // Output State
    const [result, setResult] = useState<string>('');
    const [colorBlock, setColorBlock] = useState<string | null>(null);

    // Configuration States (Merged for all generator types)
    // For Passwords
    const [length, setLength] = useState<number>(slug === 'random-password-generator' ? 16 : 8);
    const [incUppercase, setIncUppercase] = useState<boolean>(true);
    const [incLowercase, setIncLowercase] = useState<boolean>(true);
    const [incNumbers, setIncNumbers] = useState<boolean>(true);
    const [incSymbols, setIncSymbols] = useState<boolean>(true);

    // For Number Generators
    const [minNum, setMinNum] = useState<number>(1);
    const [maxNum, setMaxNum] = useState<number>(100);

    // Detection
    const isPassword = slug === 'random-password-generator';
    const isNumber = slug === 'random-number-generator';
    const isColor = slug === 'random-color-generator';
    const isUsername = slug === 'random-username-generator';

    const handleGenerate = () => {
        if (isPassword) {
            let charset = '';
            if (incLowercase) charset += 'abcdefghijklmnopqrstuvwxyz';
            if (incUppercase) charset += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
            if (incNumbers) charset += '0123456789';
            if (incSymbols) charset += '!@#$%^&*()_+~`|}{[]:;?><,./-=';

            if (charset === '') {
                setResult('Please select at least one character type');
                return;
            }

            let newPassword = '';
            const array = new Uint32Array(length);
            crypto.getRandomValues(array);

            for (let i = 0; i < length; i++) {
                newPassword += charset[array[i] % charset.length];
            }
            setResult(newPassword);
            setColorBlock(null);
            return;
        }

        if (isNumber) {
            if (minNum > maxNum) {
                setResult('Min cannot be greater than Max');
                return;
            }
            // Math.random is okay for general random numbers, but let's do safe
            const min = Math.ceil(minNum);
            const max = Math.floor(maxNum);
            const random = Math.floor(Math.random() * (max - min + 1)) + min;
            setResult(random.toString());
            setColorBlock(null);
            return;
        }

        if (isColor) {
            const randomColor = Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0');
            const hex = `#${randomColor.toUpperCase()}`;
            setResult(hex);
            setColorBlock(hex);
            return;
        }

        if (slug === 'icebreaker-question-generator') {
            const questions = [
                // ...existing questions...
                "If you could have dinner with any historical figure, who would it be and why?",
                "What is the most unusual food you've ever eaten?",
                "If you had to sing karaoke right now, what song would you pick?",
                "What is your favorite book or movie of all time?",
                "If you could instantly become an expert in any subject, what would it be?",
                "What's the best piece of advice you've ever received?",
                "If you could travel anywhere in the world right now, where would you go?",
                "What is a hidden talent you have that most people don't know about?",
                "If you had a time machine, would you go to the past or the future?",
                "What is your favorite way to spend a day off?",
                "If you could only eat one meal for the rest of your life, what would it be?",
                "What was your favorite childhood toy or game?",
                "If you had to live in a different country for a year, where would you choose?",
                "What's the most beautiful place you've ever seen?",
                "If you could meet any fictional character, who would it be?",
                "What's the best concert you've ever been to?",
                "If you were a superhero, what would your superpower be?",
                "What's your go-to comfort food?",
                "Would you rather explore the deep ocean or outer space?",
                "What's a hobby you've always wanted to pick up but haven't yet?"
            ];
            const q = questions[Math.floor(Math.random() * questions.length)];
            setResult(q);
            setColorBlock(null);
            return;
        }

        if (slug === 'random-quote-generator' || slug.includes('quote')) {
            const quotes = [
                "\"The only way to do great work is to love what you do.\" — Steve Jobs",
                "\"Life is what happens when you're busy making other plans.\" — John Lennon",
                "\"Get busy living or get busy dying.\" — Stephen King",
                "\"You only live once, but if you do it right, once is enough.\" — Mae West",
                "\"Many of life's failures are people who did not realize how close they were to success when they gave up.\" — Thomas A. Edison",
                "\"If you want to live a happy life, tie it to a goal, not to people or things.\" — Albert Einstein",
                "\"Never let the fear of striking out keep you from playing the game.\" — Babe Ruth",
                "\"Money and success don't change people; they merely amplify what is already there.\" — Will Smith",
                "\"Your time is limited, so don't waste it living someone else's life.\" — Steve Jobs",
                "\"Not how long, but how well you have lived is the main thing.\" — Seneca"
            ];
            const q = quotes[Math.floor(Math.random() * quotes.length)];
            setResult(q);
            setColorBlock(null);
            return;
        }

        if (isUsername) {
            const adjs = ['Cool', 'Super', 'Funky', 'Happy', 'Dark', 'Light', 'Cosmic', 'Swift', 'Brave', 'Tech'];
            const nouns = ['Panda', 'Tiger', 'Ninja', 'Wizard', 'Dragon', 'Coder', 'Hacker', 'Falcon', 'Wolf', 'Bear'];
            const adj = adjs[Math.floor(Math.random() * adjs.length)];
            const noun = nouns[Math.floor(Math.random() * nouns.length)];
            let name = `${adj}${noun}`;
            if (incNumbers) {
                name += Math.floor(Math.random() * 1000);
            }
            setResult(name);
            setColorBlock(null);
            return;
        }

        if (slug.includes('tarot')) {
            const cards = ["The Fool", "The Magician", "The High Priestess", "The Empress", "The Emperor", "The Hierophant", "The Lovers", "The Chariot", "Strength", "The Hermit", "Wheel of Fortune", "Justice", "The Hanged Man", "Death", "Temperance", "The Devil", "The Tower", "The Star", "The Moon", "The Sun", "Judgement", "The World"];
            setResult(`Your card: ${cards[Math.floor(Math.random() * cards.length)]}`);
            setColorBlock(null);
            return;
        }

        if (slug.includes('horoscope') || slug.includes('zodiac')) {
            const signs = ["Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo", "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"];
            const fortunes = ["A surprise is waiting for you today.", "Finances are looking up.", "Take a leap of faith.", "Beware of false friends.", "A new romance is on the horizon.", "Your hard work will pay off.", "Take time to rest today."];
            setResult(`${signs[Math.floor(Math.random() * signs.length)]} - ${fortunes[Math.floor(Math.random() * fortunes.length)]}`);
            setColorBlock(null);
            return;
        }

        if (slug.includes('qr') || slug.includes('barcode')) {
            const val = "https://tools.example.com/" + Math.floor(Math.random() * 1000);
            setResult(`[IMAGE_PREVIEW]https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(val)}`);
            setColorBlock(null);
            return;
        }

        if (slug.includes('coin-flip')) {
            setResult(Math.random() > 0.5 ? 'Heads' : 'Tails');
            return;
        }

        if (slug.includes('dice-roller')) {
            setResult(`You rolled: ${Math.floor(Math.random() * 6) + 1}`);
            return;
        }

        if (slug.includes('magic-8-ball')) {
            const answers = ["It is certain.", "It is decidedly so.", "Without a doubt.", "Yes - definitely.", "You may rely on it.", "As I see it, yes.", "Most likely.", "Outlook good.", "Yes.", "Signs point to yes.", "Reply hazy, try again.", "Ask again later.", "Better not tell you now.", "Cannot predict now.", "Concentrate and ask again.", "Don't count on it.", "My reply is no.", "My sources say no.", "Outlook not so good.", "Very doubtful."];
            setResult(answers[Math.floor(Math.random() * answers.length)]);
            return;
        }

        // Fallback
        setResult('Ready to generate!');
    };

    // Auto-generate on mount
    useEffect(() => {
        handleGenerate();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [slug]);

    const handleCopy = () => {
        if (result && !result.includes('Please')) {
            navigator.clipboard.writeText(result);
        }
    };

    return (
        <div className={s.wrapper}>
            <div className={s.panel}>

                {/* Result Billboard */}
                <div className={s.resultBox}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flex: 1, overflow: 'hidden' }}>
                        {colorBlock && (
                            <div className={s.colorPreview} style={{ backgroundColor: colorBlock }}></div>
                        )}
                        <span className={s.resultValue}>{result}</span>
                    </div>

                    <button
                        onClick={handleCopy}
                        className={s.iconBtn}
                        title="Copy to clipboard"
                        aria-label="Copy result"
                    >
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                        </svg>
                    </button>
                </div>

                {/* Configuration / Options */}
                <div className={s.configSection}>

                    {/* Password Config */}
                    {isPassword && (
                        <>
                            <div className={s.configRow}>
                                <span className={s.configLabel}>Password Length</span>
                                <div className={s.rangeWrapper}>
                                    <input
                                        type="range"
                                        min="4" max="64"
                                        value={length}
                                        onChange={(e) => setLength(Number(e.target.value))}
                                        className={s.styledRange}
                                    />
                                    <span className={s.rangeValueBox}>{length}</span>
                                </div>
                            </div>
                            <hr className={s.divider} />
                            <div className={s.configRow}>
                                <span className={s.configLabel}>Include Uppercase Letters (A-Z)</span>
                                <label className={s.switch}>
                                    <input type="checkbox" checked={incUppercase} onChange={(e) => setIncUppercase(e.target.checked)} />
                                    <span className={s.slider}></span>
                                </label>
                            </div>
                            <div className={s.configRow}>
                                <span className={s.configLabel}>Include Lowercase Letters (a-z)</span>
                                <label className={s.switch}>
                                    <input type="checkbox" checked={incLowercase} onChange={(e) => setIncLowercase(e.target.checked)} />
                                    <span className={s.slider}></span>
                                </label>
                            </div>
                            <div className={s.configRow}>
                                <span className={s.configLabel}>Include Numbers (0-9)</span>
                                <label className={s.switch}>
                                    <input type="checkbox" checked={incNumbers} onChange={(e) => setIncNumbers(e.target.checked)} />
                                    <span className={s.slider}></span>
                                </label>
                            </div>
                            <div className={s.configRow}>
                                <span className={s.configLabel}>Include Symbols (!@#$)</span>
                                <label className={s.switch}>
                                    <input type="checkbox" checked={incSymbols} onChange={(e) => setIncSymbols(e.target.checked)} />
                                    <span className={s.slider}></span>
                                </label>
                            </div>
                        </>
                    )}

                    {/* Number Config */}
                    {isNumber && (
                        <>
                            <div className={s.configRow}>
                                <span className={s.configLabel}>Minimum Number</span>
                                <input
                                    type="number"
                                    value={minNum}
                                    onChange={(e) => setMinNum(Number(e.target.value))}
                                    style={{ background: 'var(--background)', color: 'var(--foreground)', border: '1px solid var(--border-color)', padding: '0.5rem', borderRadius: 'var(--radius-sm)', width: '100px' }}
                                />
                            </div>
                            <div className={s.configRow}>
                                <span className={s.configLabel}>Maximum Number</span>
                                <input
                                    type="number"
                                    value={maxNum}
                                    onChange={(e) => setMaxNum(Number(e.target.value))}
                                    style={{ background: 'var(--background)', color: 'var(--foreground)', border: '1px solid var(--border-color)', padding: '0.5rem', borderRadius: 'var(--radius-sm)', width: '100px' }}
                                />
                            </div>
                        </>
                    )}

                    {/* Username Config */}
                    {isUsername && (
                        <>
                            <div className={s.configRow}>
                                <span className={s.configLabel}>Include Numbers</span>
                                <label className={s.switch}>
                                    <input type="checkbox" checked={incNumbers} onChange={(e) => setIncNumbers(e.target.checked)} />
                                    <span className={s.slider}></span>
                                </label>
                            </div>
                        </>
                    )}

                </div>

                <button className={s.generateBtn} onClick={handleGenerate}>
                    Generate
                </button>
            </div>
        </div>
    );
}
