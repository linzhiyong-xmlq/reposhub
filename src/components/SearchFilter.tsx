'use client';

import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Tool } from '../lib/tools';
import ToolCard from './ToolCard';
import styles from './SearchFilter.module.css';

interface SearchFilterProps {
    initialTools: Tool[];
    categories: string[];
}

export default function SearchFilter({ initialTools, categories }: SearchFilterProps) {
    const searchParams = useSearchParams();
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState<string>('All');
    const activeFilterCount = (searchQuery.trim() ? 1 : 0) + (selectedCategory !== 'All' ? 1 : 0);

    useEffect(() => {
        const queryFromUrl = searchParams.get('q')?.trim() ?? '';
        const categoryFromUrl = searchParams.get('category')?.trim() ?? 'All';
        const resolvedCategory = categoryFromUrl !== 'All' && categories.includes(categoryFromUrl)
            ? categoryFromUrl
            : 'All';

        setSearchQuery(queryFromUrl);
        setSelectedCategory(resolvedCategory);
    }, [categories, searchParams]);

    const filteredTools = useMemo(() => {
        return initialTools.filter((tool) => {
            const matchesCategory = selectedCategory === 'All' || tool.category === selectedCategory;

            const query = searchQuery.toLowerCase().trim();
            const matchesSearch = query === '' ||
                tool.name.toLowerCase().includes(query) ||
                tool.content.short_description.toLowerCase().includes(query) ||
                tool.seo.keywords.some((keyword) => keyword.toLowerCase().includes(query));

            return matchesCategory && matchesSearch;
        });
    }, [initialTools, selectedCategory, searchQuery]);

    return (
        <div className={styles.container}>
            <div className={styles.controlIntro}>
                <div>
                    <h3 className={styles.controlTitle}>Search by intent</h3>
                    <p className={styles.controlText}>Try keywords like `merge pdf`, `crop image`, `json diff`, `timezone`, `invoice`, `extract text`.</p>
                </div>
                {activeFilterCount > 0 && (
                    <button
                        className={styles.quickReset}
                        onClick={() => {
                            setSearchQuery('');
                            setSelectedCategory('All');
                        }}
                    >
                        Reset {activeFilterCount} filter{activeFilterCount > 1 ? 's' : ''}
                    </button>
                )}
            </div>

            <div className={styles.searchWrapper}>
                <div className={`glass ${styles.searchBox}`}>
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="20"
                        height="20"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className={styles.searchIcon}
                    >
                        <circle cx="11" cy="11" r="8"></circle>
                        <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                    </svg>
                    <input
                        type="text"
                        placeholder="Search tools by name, description, or keyword..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className={styles.searchInput}
                    />
                    {searchQuery && (
                        <button
                            onClick={() => setSearchQuery('')}
                            className={styles.clearBtn}
                            aria-label="Clear search"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                        </button>
                    )}
                </div>
            </div>

            <div className={styles.categoriesWrapper}>
                <div className={styles.categoriesScroll}>
                    <button
                        className={`${styles.categoryPill} ${selectedCategory === 'All' ? styles.active : ''}`}
                        onClick={() => setSelectedCategory('All')}
                    >
                        All
                    </button>
                    {categories.map((category) => (
                        <button
                            key={category}
                            className={`${styles.categoryPill} ${selectedCategory === category ? styles.active : ''}`}
                            onClick={() => setSelectedCategory(category)}
                        >
                            {category}
                        </button>
                    ))}
                </div>
            </div>

            <div className={styles.resultsHeader}>
                <p>Showing {filteredTools.length} {filteredTools.length === 1 ? 'tool' : 'tools'}</p>
                <span className={styles.resultsMeta}>
                    {selectedCategory === 'All' ? 'All categories' : selectedCategory}
                    {searchQuery.trim() ? ` - "${searchQuery.trim()}"` : ''}
                </span>
            </div>

            {filteredTools.length > 0 ? (
                <div className={styles.grid}>
                    {filteredTools.map((tool, index) => (
                        <ToolCard key={tool.id} tool={tool} index={index} />
                    ))}
                </div>
            ) : (
                <div className={styles.emptyState}>
                    <div className={styles.emptyIcon}>No match</div>
                    <h3>No tools found</h3>
                    <p>We could not find any tools matching your current search and category filters.</p>
                    <button
                        className={`btn btn-secondary ${styles.resetBtn}`}
                        onClick={() => {
                            setSearchQuery('');
                            setSelectedCategory('All');
                        }}
                    >
                        Clear filters
                    </button>
                </div>
            )}
        </div>
    );
}
