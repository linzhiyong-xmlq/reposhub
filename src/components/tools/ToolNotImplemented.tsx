import React from 'react';
import s from './NotImplemented.module.css';

export default function ToolNotImplemented({ slug }: { slug: string }) {
    // Format the slug for display
    const displayName = slug.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());

    return (
        <div className={s.wrapper}>
            <h3 className={s.title}>{displayName} <br /> 🚧 Under Construction</h3>
            <p className={s.description}>
                We are currently building an authentic, fully-functional experience for <strong>{displayName}</strong>.
                Our engineers are actively working on it as part of our phased rollout.
            </p>
            <div className={s.placeholder}>
                <span className={s.placeholderText}>&lt;InteractiveWorkspace /&gt;</span>
            </div>
        </div>
    );
}
