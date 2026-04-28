import styles from './Footer.module.css';

export default function Footer() {
    return (
        <footer className={styles.footer}>
            <div className={`container ${styles.container}`}>
                <p>&copy; {new Date().getFullYear()} ToolsHub. All rights reserved.</p>
                <p className={styles.tagline}>Premium tools for everyday tasks.</p>
            </div>
        </footer>
    );
}
