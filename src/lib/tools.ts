import fs from 'fs';
import path from 'path';

const REMOVED_TOOL_SLUGS = new Set([
    'heic-converter',
    'gif-compressor',
    'image-watermark-remover-basic',
    'background-remover-basic',
    'convert-png-to-svg-basic',
    'animated-gif-maker-basic',
    'gif-frame-extractor',
    'video-to-gif-basic',
    'gif-to-mp4-basic',
    'panorama-stitcher-basic',
    'pdf-password-protect',
    'pdf-unlock-password-required',
    'http-status-checker',
    'whois-lookup-basic',
    'port-checker-basic',
    'traceroute-tool-basic',
    'webhook-tester-basic',
    'redirect-checker',
    'broken-link-checker-basic',
    'backlink-checker-basic',
    'domain-authority-checker-basic',
    'ssl-checker-basic',
    'http-https-redirect-tool',
    'ai-text-generator',
    'ai-blog-post-generator',
    'ai-article-rewriter',
    'ai-headline-generator',
    'ai-email-writer',
    'ai-social-media-caption-generator',
    'ai-ad-copy-generator',
    'ai-resume-writer',
    'ai-cover-letter-writer',
    'ai-business-plan-writer',
    'ai-code-generator',
    'ai-code-explainer',
    'ai-bug-fix-helper',
    'ai-sql-generator',
    'ai-story-generator',
    'ai-poem-generator',
    'ai-bio-generator',
    'ai-instagram-bio-generator',
    'ai-linkedin-summary-generator',
    'ai-tweet-generator',
    'ai-review-generator',
    'ai-faq-generator',
    'ai-chatbot-builder',
    'ai-name-generator',
    'ai-brand-voice-generator',
    'ai-content-improver',
    'ai-text-shortener',
    'ai-text-expander',
    'ai-paraphrase-tool',
    'ai-hook-generator',
    'ai-call-to-action-generator',
    'ai-newsletter-generator',
    'ai-press-release-generator',
]);

export interface ToolFAQ {
    q: string;
    a: string;
}

export interface ToolContent {
    short_description: string;
    long_description: string;
    features: string[];
    how_to_use: string[];
    use_cases: string[];
    faq: ToolFAQ[];
}

export interface ToolSEO {
    title: string;
    meta_description: string;
    keywords: string[];
}

export interface ToolUI {
    primary_action: string;
    input_type: string;
}

export interface Tool {
    id: number;
    name: string;
    slug: string;
    category: string;
    subcategory: string;
    language: string;
    ui: ToolUI;
    content: ToolContent;
    seo: ToolSEO;
    updated_at: string;
}

type SyntheticSeed = [string, string, string, string];

const SYNTHETIC_TOOL_SEEDS: SyntheticSeed[] = [
    ['Markdown Table Generator', 'markdown-table-generator', 'Text Tools', 'Generator'],
    ['JSON Diff Viewer', 'json-diff-viewer', 'Developer Tools', 'Comparer'],
    ['CSV Column Picker', 'csv-column-picker', 'Developer Tools', 'CSV'],
    ['Text Deduplicator by Sentence', 'text-deduplicator-by-sentence', 'Text Tools', 'Cleaner'],
    ['Keyword Cluster Grouper', 'keyword-cluster-grouper', 'SEO Tools', 'Keyword'],
    ['Readability Score Checker', 'readability-score-checker', 'Text Tools', 'Analyzer'],
    ['Invoice Tax Split Calculator', 'invoice-tax-split-calculator', 'Calculators', 'Business'],
    ['Unit Price Comparator', 'unit-price-comparator', 'Calculators', 'Shopping'],
    ['Time Zone Meeting Slot Finder', 'time-zone-meeting-slot-finder', 'Calculators', 'Time'],
    ['Habit Streak Tracker', 'habit-streak-tracker', 'Productivity', 'Tracker'],
    ['Color Contrast Checker', 'color-contrast-checker', 'Design Tools', 'Color'],
    ['Box Shadow Visual Editor', 'box-shadow-visual-editor', 'Design Tools', 'CSS'],
    ['QR Batch Generator', 'qr-batch-generator', 'Generators', 'QR'],
    ['Resume Bullet Rewriter Template Tool', 'resume-bullet-rewriter-template-tool', 'Text Tools', 'Career'],
    ['Screenshot Annotation Tool', 'screenshot-annotation-tool', 'Image Tools', 'Annotation'],
    ['Image Histogram Viewer', 'image-histogram-viewer', 'Image Tools', 'Analyzer'],
    ['Palette Accessibility Checker', 'palette-accessibility-checker', 'Design Tools', 'Accessibility'],
    ['Local ZIP File List Viewer', 'local-zip-file-list-viewer', 'Developer Tools', 'Archive'],
    ['PDF Bookmark Viewer', 'pdf-bookmark-viewer', 'PDF Tools', 'Viewer'],
    ['HTML Email Preview Helper', 'html-email-preview-helper', 'Developer Tools', 'Email'],
];

const SYNTHETIC_TOOL_COPY: Record<string, Partial<ToolContent> & { seoKeywords?: string[] }> = {
    'markdown-table-generator': {
        short_description: 'Build Markdown tables from plain text, CSV, or TSV data directly in the browser.',
        long_description: 'Markdown Table Generator helps turn rough rows of text into clean Markdown table syntax without installing anything. It is designed for documentation, README files, and quick content cleanup.',
        features: ['CSV and TSV friendly input', 'Clean Markdown output', 'Fast local processing', 'Copy-ready result'],
        use_cases: ['Preparing README tables', 'Writing technical docs', 'Converting spreadsheet snippets', 'Cleaning pasted content'],
        seoKeywords: ['markdown table', 'markdown table generator', 'csv to markdown table'],
    },
    'json-diff-viewer': {
        short_description: 'Compare two JSON payloads with path-level changes, tree navigation, and highlighted differences.',
        long_description: 'JSON Diff Viewer helps inspect API payloads, config files, and structured data changes side by side. It focuses on fast local comparison with a UI that makes nested differences easier to inspect.',
        features: ['Path-level diffing', 'Tree navigation', 'Search and filter', 'Changed-only or full-node view'],
        use_cases: ['API response comparison', 'Config review', 'Regression checks', 'Data change audits'],
        seoKeywords: ['json diff', 'json compare', 'json difference viewer'],
    },
    'csv-column-picker': {
        short_description: 'Select, reorder, rename, preview, and filter CSV columns in the browser.',
        long_description: 'CSV Column Picker is built for quick spreadsheet cleanup tasks. It lets you keep only the columns you want, apply lightweight filters, preview the result, and export a new CSV without leaving the browser.',
        features: ['Column selection and reordering', 'Column renaming', 'Preview table', 'Saved filter presets'],
        use_cases: ['Preparing exports', 'Cleaning CRM lists', 'Reducing data before sharing', 'Filtering large CSV snapshots'],
        seoKeywords: ['csv column picker', 'csv filter', 'csv column selector'],
    },
    'pdf-bookmark-viewer': {
        short_description: 'Inspect PDF bookmarks, search the outline, and preview target pages locally.',
        long_description: 'PDF Bookmark Viewer helps you inspect document outlines in large PDFs without uploading files anywhere. It is useful for navigation checks, structural review, and quick document QA.',
        features: ['Bookmark tree inspection', 'Search bookmarks', 'Page preview', 'Thumbnail navigation'],
        use_cases: ['Reviewing long reports', 'Checking exported PDFs', 'Inspecting ebook structure', 'Navigating manuals faster'],
        seoKeywords: ['pdf bookmark viewer', 'pdf outline viewer', 'pdf bookmarks'],
    },
};

function buildSyntheticTool(name: string, slug: string, category: string, subcategory: string, index: number): Tool {
    const copy = SYNTHETIC_TOOL_COPY[slug] || {};
    const shortDescription = copy.short_description || `${name} runs locally in your browser with instant output.`;
    const longDescription = copy.long_description || `${name} is a browser-based utility focused on fast local processing, clear output, and a simple interface for everyday work.`;

    return {
        id: 100000 + index,
        name,
        slug,
        category,
        subcategory,
        language: 'en',
        ui: {
            primary_action: 'Run Tool',
            input_type: 'mixed',
        },
        content: {
            short_description: shortDescription,
            long_description: longDescription,
            features: copy.features || ['Browser-based processing', 'Instant output', 'Copyable results', 'Responsive layout'],
            how_to_use: ['Open the tool page.', 'Paste text or upload a file as needed.', 'Adjust options.', 'Use or download the generated result.'],
            use_cases: copy.use_cases || ['Daily workflow support', 'Quick validation and analysis', 'Content and file preparation', 'Developer and design utilities'],
            faq: [
                { q: 'Does this run locally?', a: 'Yes. Processing happens in your browser for this tool set.' },
                { q: 'Can I copy the result?', a: 'Yes. Outputs are designed to be easy to copy or download.' },
            ],
        },
        seo: {
            title: `${name} | Free Online Tool`,
            meta_description: shortDescription,
            keywords: copy.seoKeywords || [name, category, subcategory],
        },
        updated_at: '2026-03-10',
    };
}

const SYNTHETIC_TOOLS: Tool[] = SYNTHETIC_TOOL_SEEDS.map(([name, slug, category, subcategory], index) =>
    buildSyntheticTool(name, slug, category, subcategory, index),
);

let toolsCache: Tool[] | null = null;
let categoryCache: string[] | null = null;

function filterSupportedTools(tools: Tool[]) {
    return tools.filter((tool) => !REMOVED_TOOL_SLUGS.has(tool.slug));
}

function loadTools(): Tool[] {
    if (toolsCache) return toolsCache;
    const filePath = path.join(process.cwd(), 'src/data/tools.json');
    const fileContents = fs.readFileSync(filePath, 'utf8');
    const tools: Tool[] = JSON.parse(fileContents);
    toolsCache = filterSupportedTools([...tools, ...SYNTHETIC_TOOLS]);
    return toolsCache;
}

export function getTools(): Tool[] {
    return loadTools();
}

export function getCategories(): string[] {
    if (categoryCache) return categoryCache;
    categoryCache = Array.from(new Set(loadTools().map((tool) => tool.category))).sort();
    return categoryCache;
}

export function getToolsByCategory(category: string): Tool[] {
    return loadTools().filter((tool) => tool.category.toLowerCase() === category.toLowerCase());
}

export function getToolBySlug(slug: string): Tool | undefined {
    const tools = loadTools();
    try {
        const decodedSlug = decodeURIComponent(slug).toLowerCase();
        return tools.find((tool) => tool.slug.toLowerCase() === decodedSlug);
    } catch {
        return tools.find((tool) => tool.slug === slug);
    }
}
