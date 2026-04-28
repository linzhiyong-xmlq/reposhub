import { Suspense } from 'react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { getTools, getCategories, Tool } from '../lib/tools';
import SearchFilter from '../components/SearchFilter';
import styles from './page.module.css';

export default function Home() {
  const tools = getTools();
  const categories = getCategories();
  const featuredCategories = categories
    .map((category) => ({
      category,
      count: tools.filter((tool) => tool.category === category).length,
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 4);
  const latestTools = [...tools]
    .sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime())
    .slice(0, 6);
  const hotToolSlugs = [
    'pdf-merger',
    'pdf-to-html',
    'json-diff-viewer',
    'csv-column-picker',
    'image-compressor',
    'color-contrast-checker',
  ];
  const hotTools = hotToolSlugs
    .map((slug) => tools.find((tool) => tool.slug === slug))
    .filter((tool): tool is Tool => Boolean(tool))
    .slice(0, 6)
    .map((tool) => ({
      tool,
      icon:
        tool.slug.includes('pdf') ? 'PDF' :
        tool.slug.includes('json') ? 'JSON' :
        tool.slug.includes('csv') ? 'CSV' :
        tool.slug.includes('image') ? 'IMG' :
        tool.slug.includes('color') ? 'UI' :
        'TOOL',
      tag:
        tool.updated_at === '2026-03-10' ? 'New' :
        tool.category.includes('PDF') ? 'Core' :
        'Popular',
    }));
  const taskJourneys = [
    {
      title: 'Process PDF',
      description: 'Merge, split, extract text, export pages as images, inspect bookmarks, and handle common PDF tasks quickly.',
      verbs: 'merge / split / extract / preview / convert',
      links: ['pdf-merger', 'pdf-splitter', 'pdf-text-extractor', 'pdf-bookmark-viewer'],
    },
    {
      title: 'Organize Data',
      description: 'Compare JSON, filter CSV, format structured content, and clean up fields without leaving the browser.',
      verbs: 'diff / filter / format / validate / export',
      links: ['json-diff-viewer', 'csv-column-picker', 'json-formatter', 'json-to-csv'],
    },
    {
      title: 'Handle Images',
      description: 'Compress, crop, annotate, inspect color accessibility, run OCR, and complete everyday image workflows.',
      verbs: 'compress / crop / annotate / inspect / OCR',
      links: ['image-compressor', 'image-cropper', 'screenshot-annotation-tool', 'palette-accessibility-checker'],
    },
    {
      title: 'Developer Tasks',
      description: 'Encode and decode values, test regex, validate payloads, and handle small developer jobs with less friction.',
      verbs: 'encode / decode / test / validate / inspect',
      links: ['regex-tester', 'json-validator', 'base64-encoder', 'url-decoder'],
    },
  ].map((journey) => ({
    ...journey,
    tools: journey.links.map((slug) => tools.find((tool) => tool.slug === slug)).filter((tool): tool is Tool => Boolean(tool)),
  }));

  return (
    <div className={styles.pageLayout}>
      <Header />
      <main className={styles.main}>
        <div className={styles.bgGlow1}></div>
        <div className={styles.bgGlow2}></div>
        <div className={styles.bgGlow3}></div>

        <section className={styles.hero}>
          <div className={`container ${styles.heroContainer}`}>
            <div className={`animate-fade-in stagger-1 ${styles.badge}`}>
              <span className={styles.badgePulse}></span>
              Local-first tools for everyday work
            </div>

            <h1 className={`animate-fade-in stagger-1 ${styles.title}`}>
              Find the right tool fast.
              <br />
              <span className={styles.gradientText}>Run it directly in your browser.</span>
            </h1>

            <p className={`animate-fade-in stagger-2 ${styles.subtitle}`}>
              A focused workspace for calculators, converters, PDF utilities, image tools,
              developer helpers, and quick productivity workflows.
              Built to reduce friction, not add it.
            </p>

            <div className={`animate-fade-in stagger-3 ${styles.heroActions}`}>
              <a href="#ecosystem" className={styles.primaryBtn}>
                Open Tool Finder
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"></path><path d="m12 5 7 7-7 7"></path></svg>
              </a>
              <a href="#highlights" className={styles.secondaryBtn}>
                See Categories
              </a>
            </div>

            <div className={`animate-fade-in stagger-4 ${styles.metricRow}`}>
              <div className={styles.metricCard}>
                <strong>{tools.length}+</strong>
                <span>tools available</span>
              </div>
              <div className={styles.metricCard}>
                <strong>{categories.length}</strong>
                <span>core categories</span>
              </div>
              <div className={styles.metricCard}>
                <strong>Browser-first</strong>
                <span>many tools run locally</span>
              </div>
            </div>

            <div className={`animate-fade-in stagger-4 ${styles.heroPanel}`}>
              <div className={styles.heroPanelHeader}>
                <h2>Start from the task, not the category</h2>
                <p>Use search when you know the tool name, or scan the most active areas below.</p>
              </div>
              <div className={styles.heroPanelGrid}>
                <div className={styles.heroPanelItem}>
                  <span className={styles.heroPanelLabel}>Popular Workflows</span>
                  <p>PDF editing, image cleanup, JSON/CSV handling, text utilities, and fast calculators.</p>
                </div>
                <div className={styles.heroPanelItem}>
                  <span className={styles.heroPanelLabel}>Theme</span>
                  <p>Practical, privacy-aware, no-install tools that help you finish small jobs quickly.</p>
                </div>
                <div className={styles.heroPanelItem}>
                  <span className={styles.heroPanelLabel}>Best Way To Browse</span>
                  <p>Search by verb: merge, convert, crop, compare, validate, extract, compress.</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="highlights" className={`container ${styles.highlightSection}`}>
          <div className={styles.searchHeaderWrapper}>
            <h2 className={styles.sectionTitle}>High-Use Areas</h2>
            <p className={styles.sectionSubtitle}>The largest tool groups in the current workspace. Use them as quick entry points when you are not sure what to search.</p>
          </div>
          <div className={styles.highlightGrid}>
            {featuredCategories.map((item) => (
              <a key={item.category} href={`/?category=${encodeURIComponent(item.category)}#ecosystem`} className={styles.highlightCard}>
                <span className={styles.highlightCount}>{item.count}</span>
                <h3>{item.category}</h3>
                <p>Browse {item.category.toLowerCase()} tools and narrow further from the finder below.</p>
              </a>
            ))}
          </div>
        </section>

        <section id="ecosystem" className={`container ${styles.searchSection}`}>
          <div className={styles.searchHeaderWrapper}>
            <h2 className={styles.sectionTitle}>Tool Finder</h2>
            <p className={styles.sectionSubtitle}>Search by job-to-be-done, filter by category, and jump straight into the tool page. This area is optimized for fast scanning and quick selection.</p>
          </div>
          <Suspense fallback={null}>
            <SearchFilter initialTools={tools} categories={categories} />
          </Suspense>
        </section>

        <section className={`container ${styles.discoverySection}`}>
          <div className={styles.discoveryGrid}>
            <div className={styles.discoveryColumn}>
              <div className={styles.searchHeaderWrapper}>
                <h2 className={styles.sectionTitle}>Recent Additions</h2>
                <p className={styles.sectionSubtitle}>The latest tools and recently upgraded workflows. This is the fastest way to see what is new and ready to use.</p>
              </div>
              <div className={styles.toolList}>
                {latestTools.map((tool) => (
                  <a key={tool.slug} href={`/tool/${tool.slug}`} className={styles.toolListCard}>
                    <div>
                      <h3>{tool.name}</h3>
                      <p>{tool.content.short_description}</p>
                    </div>
                    <span>{tool.updated_at}</span>
                  </a>
                ))}
              </div>
            </div>

            <div className={styles.discoveryColumn}>
              <div className={styles.searchHeaderWrapper}>
                <h2 className={styles.sectionTitle}>Popular Tools</h2>
                <p className={styles.sectionSubtitle}>A focused set of high-traffic tools that represent the core strengths of the site and work well as a starting point.</p>
              </div>
              <div className={styles.toolList}>
                {hotTools.map(({ tool, icon, tag }) => (
                  <a key={tool.slug} href={`/tool/${tool.slug}`} className={styles.toolListCard}>
                    <div>
                      <div className={styles.toolListMeta}>
                        <span className={styles.toolIcon}>{icon}</span>
                        <span className={styles.toolTag}>{tag}</span>
                      </div>
                      <h3>{tool.name}</h3>
                      <p>{tool.content.short_description}</p>
                    </div>
                    <span>{tool.category}</span>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className={`container ${styles.taskSection}`}>
          <div className={styles.searchHeaderWrapper}>
            <h2 className={styles.sectionTitle}>Browse by Task</h2>
            <p className={styles.sectionSubtitle}>If you think in terms of jobs to finish rather than tool names, these paths get you there faster.</p>
          </div>
          <div className={styles.taskGrid}>
            {taskJourneys.map((journey) => (
              <div key={journey.title} className={styles.taskCard}>
                <h3>{journey.title}</h3>
                <p>{journey.description}</p>
                <div className={styles.taskVerbRow}>
                  <span className={styles.taskVerbLabel}>Typical action verbs</span>
                  <span className={styles.taskVerbText}>{journey.verbs}</span>
                </div>
                <div className={styles.taskLinks}>
                  {journey.tools.map((tool) => (
                    <a key={tool.slug} href={`/tool/${tool.slug}`} className={styles.taskLink}>
                      {tool.name}
                    </a>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
