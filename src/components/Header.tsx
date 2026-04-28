import Link from 'next/link';
import { getCategories, getTools } from '../lib/tools';
import styles from './Header.module.css';

export default function Header() {
    const tools = getTools();
    const featuredCategories = getCategories()
        .map((category) => ({
            category,
            count: tools.filter((tool) => tool.category === category).length,
        }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 6);

    return (
        <header className={styles.header}>
            <div className={`container ${styles.container}`}>
                <div className={styles.topRow}>
                    <div className={styles.leftGroup}>
                        <Link href="/" className={styles.logo}>
                            <div className={styles.logoMark}>
                                <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M12 2L2 7L12 12L22 7L12 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                    <path d="M2 17L12 22L22 17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                    <path d="M2 12L12 17L22 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                            </div>
                            <span className={styles.logoText}>Tools<span className={styles.logoHighlight}>Hub</span></span>
                        </Link>
                        <nav className={styles.nav}>
                            <Link href="/" className={styles.navLink}>Home</Link>
                            <Link href="/#highlights" className={styles.navLink}>Categories</Link>
                            <Link href="/#ecosystem" className={styles.navLink}>Tool Finder</Link>
                        </nav>
                    </div>

                    <div className={styles.rightGroup}>
                        <form action="/" className={styles.searchForm}>
                            <label htmlFor="header-search" className={styles.searchLabel}>Search tools</label>
                            <svg className={styles.searchIcon} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="1.8" />
                                <path d="M20 20L16.65 16.65" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                            </svg>
                            <input
                                id="header-search"
                                name="q"
                                type="search"
                                placeholder="Search tools, tasks, or formats"
                                className={styles.searchInput}
                            />
                            <button type="submit" className={styles.searchButton}>Search</button>
                        </form>
                    </div>
                </div>

                <div className={styles.categoryRow}>
                    <span className={styles.categoryLabel}>Top categories</span>
                    <nav className={styles.categoryNav} aria-label="Top categories">
                        {featuredCategories.map((item) => (
                            <Link
                                key={item.category}
                                href={`/?category=${encodeURIComponent(item.category)}#ecosystem`}
                                className={styles.categoryLink}
                            >
                                <span>{item.category}</span>
                                <span className={styles.categoryCount}>{item.count}</span>
                            </Link>
                        ))}
                    </nav>
                </div>
            </div>
        </header>
    );
}
