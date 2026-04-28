import { notFound } from 'next/navigation';
import { Metadata } from 'next';
import Header from '../../../components/Header';
import Footer from '../../../components/Footer';
import { getToolBySlug, getTools } from '../../../lib/tools';
import ToolRegistry from '../../../components/tools/ToolRegistry';
import styles from './page.module.css';

interface Props {
    params: Promise<{ slug: string }>;
}

export const dynamicParams = true;

export async function generateStaticParams() {
    const tools = getTools();
    return tools.map((tool) => ({
        slug: tool.slug,
    }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const resolvedParams = await params;
    const tool = getToolBySlug(resolvedParams.slug);
    if (!tool) {
        return { title: 'Tool Not Found' };
    }
    return {
        title: tool.seo.title,
        description: tool.seo.meta_description,
        keywords: tool.seo.keywords.join(', '),
    };
}

export default async function ToolPage({ params }: Props) {
    const resolvedParams = await params;
    const tool = getToolBySlug(resolvedParams.slug);

    if (!tool) {
        notFound();
    }

    return (
        <>
            <Header />
            <main className={styles.main}>
                {/* Hero Section */}
                <section className={styles.hero}>
                    <div className="container">
                        <div className={styles.heroContent}>
                            <span className={`animate-fade-in stagger-1 ${styles.category}`}>{tool.category}</span>
                            <h1 className={`animate-fade-in stagger-2 ${styles.title}`}>{tool.name}</h1>
                            <p className={`animate-fade-in stagger-3 ${styles.description}`}>
                                {tool.content.long_description.split('\n')[0]}
                            </p>
                        </div>
                    </div>
                </section>

                {/* Application UI Area */}
                <section className={`container animate-fade-in stagger-4 ${styles.appContainer}`}>
                    <div className={`glass ${styles.appInterface}`}>
                        <ToolRegistry slug={tool.slug} tool={tool} />
                    </div>
                </section>

                {/* Info Layout */}
                <section className={`container ${styles.infoSection}`}>
                    <div className={styles.grid}>
                        {/* Main Content */}
                        <div className={styles.mainContent}>
                            <article className={`glass ${styles.article}`}>
                                <h2>About {tool.name}</h2>
                                <div className={styles.prose}>
                                    {tool.content.long_description.split('\n\n').map((paragraph, idx) => (
                                        <p key={idx}>{paragraph}</p>
                                    ))}
                                </div>
                            </article>

                            {/* FAQs */}
                            {tool.content.faq && tool.content.faq.length > 0 && (
                                <article className={`glass ${styles.article}`}>
                                    <h2>Frequently Asked Questions</h2>
                                    <div className={styles.faqList}>
                                        {tool.content.faq.map((faq, idx) => (
                                            <div key={idx} className={styles.faqItem}>
                                                <h3>{faq.q}</h3>
                                                <p>{faq.a}</p>
                                            </div>
                                        ))}
                                    </div>
                                </article>
                            )}
                        </div>

                        {/* Sidebar sidebar */}
                        <aside className={styles.sidebar}>
                            {/* Features */}
                            <div className={`glass ${styles.sidebarWidget}`}>
                                <h3>Features</h3>
                                <ul className={styles.featureList}>
                                    {tool.content.features.map((feature, idx) => (
                                        <li key={idx}>
                                            <span className={styles.checkIcon}>✓</span>
                                            {feature}
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            {/* How to Use */}
                            <div className={`glass ${styles.sidebarWidget}`}>
                                <h3>How to Use</h3>
                                <ol className={styles.howToUseList}>
                                    {tool.content.how_to_use.map((step, idx) => (
                                        <li key={idx}><span>{idx + 1}</span>{step}</li>
                                    ))}
                                </ol>
                            </div>

                            {/* Use Cases */}
                            <div className={`glass ${styles.sidebarWidget}`}>
                                <h3>Use Cases</h3>
                                <ul className={styles.useCaseList}>
                                    {tool.content.use_cases.map((useCase, idx) => (
                                        <li key={idx}>• {useCase}</li>
                                    ))}
                                </ul>
                            </div>
                        </aside>
                    </div>
                </section>
            </main>
            <Footer />
        </>
    );
}
