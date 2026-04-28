'use client';

import React from 'react';
import { Tool } from '../../../lib/tools';
import s from '../developers/DevTools.module.css';

interface Props {
    tool?: Tool;
}

function buildGuidance(slug: string, name: string) {
    if (slug.includes('ai-')) {
        return [
            `${name} is no longer exposed as a fake local AI workflow.`,
            'The current frontend stack does not include an on-device LLM or an API-backed generation service.',
            'To make this tool real, it needs either a server-side model call or an explicitly configured third-party API.',
        ];
    }

    if (slug.includes('pdf')) {
        return [
            `${name} has been removed from the generic media placeholder path.`,
            'If this slug should be a PDF tool, it needs to be mapped into UnifiedPdfTool instead of SharedMediaEngine.',
            'Until that mapping exists, this page is intentionally marked as unsupported instead of pretending the file was processed.',
        ];
    }

    return [
        `${name} does not have a reliable browser-only implementation in the current stack.`,
        'This page now reports that limitation directly instead of simulating a successful output.',
        'Add a dedicated frontend codec/library or move the workflow to a server-backed pipeline before re-enabling it.',
    ];
}

export default function SharedMediaEngine({ tool }: Props) {
    const slug = tool?.slug || 'shared-media-tool';
    const toolTitle = tool?.name || 'Media Tool';
    const guidance = buildGuidance(slug, toolTitle);

    return (
        <div className={s.wrapper}>
            <div className={s.panel}>
                <div className={s.panelHeader}>
                    <h3 className={s.panelTitle}>{toolTitle}</h3>
                </div>
                <div className={s.textContainer}>
                    <textarea
                        className={`${s.textarea} ${s.readonly}`}
                        readOnly
                        value={guidance.join('\n\n')}
                    />
                </div>
            </div>
        </div>
    );
}
