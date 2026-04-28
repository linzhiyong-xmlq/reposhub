import Link from 'next/link';
import { Tool } from '../lib/tools';
import styles from './ToolCard.module.css';

interface ToolCardProps {
    tool: Tool;
    index: number;
}

export default function ToolCard({ tool, index }: ToolCardProps) {
    // Stagger animation based on index
    const staggerClass = `stagger-${(index % 4) + 1}`;

    return (
        <Link
            href={`/tool/${tool.slug}`}
            className={`glass animate-fade-in ${staggerClass} ${styles.card}`}
        >
            <div className={styles.categoryBadge}>{tool.category}</div>
            <h3 className={styles.title}>{tool.name}</h3>
            <p className={styles.description}>{tool.content.short_description}</p>
            <div className={styles.action}>
                <span className={styles.actionText}>{tool.ui.primary_action}</span>
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="5" y1="12" x2="19" y2="12"></line>
                    <polyline points="12 5 19 12 12 19"></polyline>
                </svg>
            </div>
        </Link>
    );
}
