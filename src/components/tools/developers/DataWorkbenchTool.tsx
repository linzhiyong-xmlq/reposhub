'use client';

import React, { ChangeEvent, useEffect, useMemo, useState } from 'react';
import { Tool } from '../../../lib/tools';
import s from './DevTools.module.css';

interface Props {
    tool?: Tool;
}

type DiffKind = 'added' | 'removed' | 'changed' | 'same';
type DiffEntry = { path: string; kind: DiffKind; before?: string; after?: string };
type CsvData = { headers: string[]; body: string[][] };
type FilterCondition = { id: string; column: string; mode: 'contains' | 'equals' | 'min-max'; value: string; secondValue: string };
type JsonTreeNode = {
    id: string;
    label: string;
    path: string;
    kind: DiffKind;
    children: JsonTreeNode[];
};

function parseCsvLine(line: string) {
    const cells: string[] = [];
    let current = '';
    let insideQuotes = false;
    for (let i = 0; i < line.length; i += 1) {
        const char = line[i];
        const next = line[i + 1];
        if (char === '"' && insideQuotes && next === '"') {
            current += '"';
            i += 1;
            continue;
        }
        if (char === '"') {
            insideQuotes = !insideQuotes;
            continue;
        }
        if (char === ',' && !insideQuotes) {
            cells.push(current.trim());
            current = '';
            continue;
        }
        current += char;
    }
    cells.push(current.trim());
    return cells;
}

function parseCsv(text: string): CsvData {
    const rows = text.split(/\r?\n/).map((line) => line.trimEnd()).filter(Boolean).map(parseCsvLine);
    return { headers: rows[0] || [], body: rows.slice(1) };
}

function csvEscape(value: string) {
    if (/[",\n]/.test(value)) return `"${value.replace(/"/g, '""')}"`;
    return value;
}

function printable(value: unknown) {
    return typeof value === 'object' && value !== null ? JSON.stringify(value, null, 2) : String(value);
}

function diffEntries(left: unknown, right: unknown, path = '$'): DiffEntry[] {
    if (Array.isArray(left) && Array.isArray(right)) {
        const max = Math.max(left.length, right.length);
        return Array.from({ length: max }, (_, index) => diffEntries(left[index], right[index], `${path}[${index}]`)).flat();
    }
    if (typeof left === 'object' && left !== null && typeof right === 'object' && right !== null && !Array.isArray(left) && !Array.isArray(right)) {
        const keys = new Set([...Object.keys(left), ...Object.keys(right)]);
        return [...keys].flatMap((key) => diffEntries((left as Record<string, unknown>)[key], (right as Record<string, unknown>)[key], `${path}.${key}`));
    }
    if (typeof left === 'undefined') return [{ path, kind: 'added', after: printable(right) }];
    if (typeof right === 'undefined') return [{ path, kind: 'removed', before: printable(left) }];
    if (JSON.stringify(left) === JSON.stringify(right)) return [{ path, kind: 'same', before: printable(left), after: printable(right) }];
    return [{ path, kind: 'changed', before: printable(left), after: printable(right) }];
}

function buildTree(entries: DiffEntry[]) {
    const root: JsonTreeNode = { id: '$', label: '$', path: '$', kind: 'same', children: [] };
    entries.forEach((entry) => {
        const parts = entry.path.replace(/^\$\./, '').split('.').flatMap((part) => part.split(/(?=\[\d+\])/).filter(Boolean));
        let current = root;
        let currentPath = '$';
        parts.forEach((part) => {
            currentPath = currentPath === '$' ? `${currentPath}.${part}` : `${currentPath}.${part}`;
            let child = current.children.find((item) => item.label === part);
            if (!child) {
                child = { id: currentPath, label: part, path: currentPath, kind: 'same', children: [] };
                current.children.push(child);
            }
            current = child;
        });
        current.kind = entry.kind;
    });
    const bubble = (node: JsonTreeNode): DiffKind => {
        if (!node.children.length) return node.kind;
        const childKinds = node.children.map(bubble);
        if (childKinds.every((kind) => kind === 'same')) return node.kind;
        if (childKinds.includes('changed')) return 'changed';
        if (childKinds.includes('added') && childKinds.includes('removed')) return 'changed';
        if (childKinds.includes('added')) return 'added';
        if (childKinds.includes('removed')) return 'removed';
        return node.kind;
    };
    bubble(root);
    return root;
}

function pruneTree(node: JsonTreeNode): JsonTreeNode | null {
    const children = node.children.map(pruneTree).filter(Boolean) as JsonTreeNode[];
    if (node.path === '$') return { ...node, children };
    if (node.kind !== 'same' || children.length) return { ...node, children };
    return null;
}

function TreeNode({
    node,
    expanded,
    toggle,
    activePath,
    onSelect,
}: {
    node: JsonTreeNode;
    expanded: Set<string>;
    toggle: (id: string) => void;
    activePath: string;
    onSelect: (path: string) => void;
}) {
    const isExpanded = expanded.has(node.id);
    const color = node.kind === 'added' ? '#10B981' : node.kind === 'removed' ? '#EF4444' : node.kind === 'changed' ? '#F59E0B' : 'var(--text-muted)';
    return (
        <div style={{ marginLeft: node.path === '$' ? 0 : 12 }}>
            <button
                onClick={() => onSelect(node.path)}
                style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    padding: '0.4rem 0.5rem',
                    border: activePath === node.path ? '1px solid var(--primary)' : '1px solid transparent',
                    background: activePath === node.path ? 'var(--bg-secondary)' : 'transparent',
                    color: 'inherit',
                    borderRadius: 8,
                    cursor: 'pointer',
                    textAlign: 'left',
                }}
            >
                {node.children.length > 0 ? (
                    <span onClick={(event) => { event.stopPropagation(); toggle(node.id); }} style={{ width: 18, textAlign: 'center' }}>
                        {isExpanded ? '-' : '+'}
                    </span>
                ) : (
                    <span style={{ width: 18 }} />
                )}
                <span style={{ color, fontWeight: 700 }}>{node.kind === 'added' ? '+' : node.kind === 'removed' ? '-' : node.kind === 'changed' ? '~' : '='}</span>
                <span>{node.label}</span>
            </button>
            {isExpanded && node.children.map((child) => (
                <TreeNode key={child.id} node={child} expanded={expanded} toggle={toggle} activePath={activePath} onSelect={onSelect} />
            ))}
        </div>
    );
}

function matchesCondition(value: string, condition: FilterCondition) {
    if (condition.mode === 'contains') return value.toLowerCase().includes(condition.value.toLowerCase());
    if (condition.mode === 'equals') return value.toLowerCase() === condition.value.toLowerCase();
    const numeric = Number(value);
    if (Number.isNaN(numeric)) return false;
    const min = condition.value === '' ? Number.NEGATIVE_INFINITY : Number(condition.value);
    const max = condition.secondValue === '' ? Number.POSITIVE_INFINITY : Number(condition.secondValue);
    return numeric >= min && numeric <= max;
}

export default function DataWorkbenchTool({ tool }: Props) {
    const slug = tool?.slug || 'json-diff-viewer';
    const [leftInput, setLeftInput] = useState('');
    const [rightInput, setRightInput] = useState('');
    const [selectedColumns, setSelectedColumns] = useState<string[]>([]);
    const [columnLabels, setColumnLabels] = useState<Record<string, string>>({});
    const [conditions, setConditions] = useState<FilterCondition[]>([]);
    const [activePath, setActivePath] = useState('$');
    const [expandedNodes, setExpandedNodes] = useState<Set<string>>(new Set(['$', '$.user', '$.items']));
    const [showChangedOnly, setShowChangedOnly] = useState(true);
    const [presetName, setPresetName] = useState('');
    const [savedPresets, setSavedPresets] = useState<Array<{ name: string; conditions: FilterCondition[] }>>([]);
    const [jsonSearch, setJsonSearch] = useState('');

    const csvInfo = useMemo(() => parseCsv(leftInput || 'name,email,role,score\nAda,ada@example.com,Engineer,94\nLin,lin@example.com,Designer,81'), [leftInput]);

    useEffect(() => {
        if (slug !== 'csv-column-picker') return;
        setSelectedColumns(csvInfo.headers);
        setColumnLabels((current) => {
            const next = { ...current };
            csvInfo.headers.forEach((header) => {
                if (!next[header]) next[header] = header;
            });
            return next;
        });
        if (!conditions.length && csvInfo.headers[0]) {
            setConditions([{ id: crypto.randomUUID(), column: csvInfo.headers[0], mode: 'contains', value: '', secondValue: '' }]);
        }
    }, [conditions.length, csvInfo.headers, slug]);

    const parsedJson = useMemo(() => {
        if (slug !== 'json-diff-viewer') return { left: null, right: null, error: '' };
        try {
            return {
                left: JSON.parse(leftInput || '{ "user": { "name": "Ada" }, "items": [1,2] }'),
                right: JSON.parse(rightInput || '{ "user": { "name": "Ada Lovelace" }, "items": [1,3], "active": true }'),
                error: '',
            };
        } catch (error) {
            return { left: null, right: null, error: (error as Error).message };
        }
    }, [leftInput, rightInput, slug]);

    const allDiffs = useMemo(
        () => (parsedJson.left && parsedJson.right ? diffEntries(parsedJson.left, parsedJson.right) : []),
        [parsedJson.left, parsedJson.right],
    );
    const changedDiffs = allDiffs.filter((entry) => entry.kind !== 'same');
    const tree = useMemo(() => buildTree(allDiffs), [allDiffs]);
    const visibleTree = useMemo(() => (showChangedOnly ? pruneTree(tree) || tree : tree), [showChangedOnly, tree]);
    const searchedTree = useMemo(() => {
        if (!jsonSearch.trim()) return visibleTree;
        const query = jsonSearch.toLowerCase();
        const filterNode = (node: JsonTreeNode): JsonTreeNode | null => {
            const children = node.children.map(filterNode).filter(Boolean) as JsonTreeNode[];
            const match = node.label.toLowerCase().includes(query) || node.path.toLowerCase().includes(query);
            if (node.path === '$' || match || children.length) return { ...node, children };
            return null;
        };
        return filterNode(visibleTree) || visibleTree;
    }, [jsonSearch, visibleTree]);

    useEffect(() => {
        if (slug !== 'csv-column-picker') return;
        try {
            const raw = localStorage.getItem('csv-column-picker-presets');
            if (raw) {
                setSavedPresets(JSON.parse(raw));
            }
        } catch {
            setSavedPresets([]);
        }
    }, [slug]);

    useEffect(() => {
        if (slug === 'json-diff-viewer' && changedDiffs[0] && activePath === '$') {
            setActivePath(changedDiffs[0].path);
        }
    }, [activePath, changedDiffs, slug]);

    const activeDiff = changedDiffs.find((entry) => entry.path === activePath);

    const csvRows = useMemo(() => csvInfo.body.map((row) => Object.fromEntries(csvInfo.headers.map((header, index) => [header, row[index] || '']))), [csvInfo.body, csvInfo.headers]);
    const filteredRows = useMemo(() => {
        if (!conditions.length) return csvRows;
        return csvRows.filter((row) => conditions.every((condition) => matchesCondition(String(row[condition.column] || ''), condition)));
    }, [conditions, csvRows]);

    const selectedHeaders = selectedColumns.length ? selectedColumns : csvInfo.headers;
    const csvOutput = useMemo(
        () => [
            selectedHeaders.map((column) => csvEscape(columnLabels[column] || column)).join(','),
            ...filteredRows.map((row) => selectedHeaders.map((column) => csvEscape(String(row[column] || ''))).join(',')),
        ].join('\n'),
        [columnLabels, filteredRows, selectedHeaders],
    );

    const handleCsvUpload = async (event: ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;
        setLeftInput(await file.text());
    };

    const exportPresets = () => {
        const blob = new Blob([JSON.stringify(savedPresets, null, 2)], { type: 'application/json;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const anchor = document.createElement('a');
        anchor.href = url;
        anchor.download = 'csv-column-picker-presets.json';
        document.body.appendChild(anchor);
        anchor.click();
        document.body.removeChild(anchor);
        URL.revokeObjectURL(url);
    };

    const importPresets = async (event: ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;
        try {
            const imported = JSON.parse(await file.text()) as Array<{ name: string; conditions: FilterCondition[] }>;
            setSavedPresets(imported);
            localStorage.setItem('csv-column-picker-presets', JSON.stringify(imported));
        } catch {
            // ignore malformed preset files
        }
    };

    const downloadCsv = () => {
        const blob = new Blob([csvOutput], { type: 'text/csv;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const anchor = document.createElement('a');
        anchor.href = url;
        anchor.download = 'filtered-columns.csv';
        document.body.appendChild(anchor);
        anchor.click();
        document.body.removeChild(anchor);
        URL.revokeObjectURL(url);
    };

    if (slug === 'json-diff-viewer') {
        return (
            <div className={s.wrapper}>
                <div className={s.panel} style={{ gap: '1rem' }}>
                    <div style={{ display: 'grid', gap: '1rem', gridTemplateColumns: '1fr 1fr' }}>
                        <div className={s.textContainer}>
                            <textarea className={s.textarea} value={leftInput} onChange={(event) => setLeftInput(event.target.value)} placeholder="Paste original JSON" />
                        </div>
                        <div className={s.textContainer}>
                            <textarea className={s.textarea} value={rightInput} onChange={(event) => setRightInput(event.target.value)} placeholder="Paste updated JSON" />
                        </div>
                    </div>

                    {parsedJson.error ? (
                        <div style={{ color: '#EF4444' }}>JSON parse error: {parsedJson.error}</div>
                    ) : (
                        <div style={{ display: 'grid', gap: '1rem' }}>
                            <div style={{ display: 'flex', gap: '0.75rem' }}>
                                <button className={showChangedOnly ? s.generateBtn : s.btnSecondary} onClick={() => setShowChangedOnly(true)}>
                                    Show Changed Only
                                </button>
                                <button className={!showChangedOnly ? s.generateBtn : s.btnSecondary} onClick={() => setShowChangedOnly(false)}>
                                    Show All Nodes
                                </button>
                                <input
                                    value={jsonSearch}
                                    onChange={(event) => setJsonSearch(event.target.value)}
                                    placeholder="Search nodes"
                                    style={{ flex: 1, padding: '0.75rem', background: 'var(--bg-secondary)', color: 'inherit', border: '1px solid var(--border-color)', borderRadius: '8px' }}
                                />
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr 1fr', gap: '1rem' }}>
                            <div className={s.textContainer} style={{ minHeight: '460px' }}>
                                <div style={{ padding: '1rem', overflow: 'auto' }}>
                                    <TreeNode
                                        node={searchedTree}
                                        expanded={expandedNodes}
                                        toggle={(id) =>
                                            setExpandedNodes((current) => {
                                                const next = new Set(current);
                                                if (next.has(id)) next.delete(id);
                                                else next.add(id);
                                                return next;
                                            })
                                        }
                                        activePath={activePath}
                                        onSelect={setActivePath}
                                    />
                                </div>
                            </div>
                            <div className={s.textContainer} style={{ minHeight: '460px' }}>
                                <textarea className={`${s.textarea} ${s.readonly}`} readOnly value={activeDiff ? activeDiff.before || '(missing)' : JSON.stringify(parsedJson.left, null, 2)} />
                            </div>
                            <div className={s.textContainer} style={{ minHeight: '460px' }}>
                                <textarea className={`${s.textarea} ${s.readonly}`} readOnly value={activeDiff ? activeDiff.after || '(missing)' : JSON.stringify(parsedJson.right, null, 2)} />
                            </div>
                        </div>
                        </div>
                    )}
                </div>
            </div>
        );
    }

    return (
        <div className={s.wrapper}>
            <div className={`${s.grid} ${s.gridSplit}`}>
                <div className={s.panel}>
                    <div className={s.panelHeader}>
                        <h3 className={s.panelTitle}>CSV Input</h3>
                    </div>
                    <input
                        type="file"
                        accept=".csv,text/csv"
                        onChange={(event) => void handleCsvUpload(event)}
                        style={{ width: '100%', padding: '0.75rem', background: 'var(--bg-secondary)', color: 'inherit', border: '1px solid var(--border-color)', borderRadius: '8px' }}
                    />
                    <div className={s.textContainer}>
                        <textarea className={s.textarea} value={leftInput} onChange={(event) => setLeftInput(event.target.value)} placeholder="Paste CSV data" />
                    </div>
                    {csvInfo.headers.length > 0 && (
                        <>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                                {csvInfo.headers.map((header) => {
                                    const active = selectedHeaders.includes(header);
                                    return (
                                        <button
                                            key={header}
                                            className={s.iconBtn}
                                            style={{ width: 'auto', padding: '0.5rem 0.75rem', color: active ? 'var(--primary)' : undefined, borderColor: active ? 'var(--primary)' : undefined }}
                                            onClick={() =>
                                                setSelectedColumns((current) => (current.includes(header) ? current.filter((item) => item !== header) : [...current, header]))
                                            }
                                        >
                                            {header}
                                        </button>
                                    );
                                })}
                            </div>
                            <div style={{ display: 'grid', gap: '0.75rem' }}>
                                {selectedHeaders.map((column) => (
                                    <div key={column} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto auto', gap: '0.5rem', alignItems: 'center' }}>
                                        <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>{column}</div>
                                        <input
                                            value={columnLabels[column] || column}
                                            onChange={(event) => setColumnLabels((current) => ({ ...current, [column]: event.target.value }))}
                                            style={{ width: '100%', padding: '0.6rem', background: 'var(--bg-secondary)', color: 'inherit', border: '1px solid var(--border-color)', borderRadius: '8px' }}
                                        />
                                        <button className={s.iconBtn} onClick={() => setSelectedColumns((current) => {
                                            const index = current.indexOf(column);
                                            if (index <= 0) return current;
                                            const next = [...current];
                                            [next[index - 1], next[index]] = [next[index], next[index - 1]];
                                            return next;
                                        })}>Up</button>
                                        <button className={s.iconBtn} onClick={() => setSelectedColumns((current) => {
                                            const index = current.indexOf(column);
                                            if (index === -1 || index === current.length - 1) return current;
                                            const next = [...current];
                                            [next[index + 1], next[index]] = [next[index], next[index + 1]];
                                            return next;
                                        })}>Dn</button>
                                    </div>
                                ))}
                            </div>
                            <div style={{ display: 'grid', gap: '0.75rem' }}>
                                {conditions.map((condition) => (
                                    <div key={condition.id} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr auto', gap: '0.5rem', alignItems: 'center' }}>
                                        <select value={condition.column} onChange={(event) => setConditions((current) => current.map((item) => item.id === condition.id ? { ...item, column: event.target.value } : item))} style={{ width: '100%', padding: '0.75rem', background: 'var(--bg-secondary)', color: 'inherit', border: '1px solid var(--border-color)', borderRadius: '8px' }}>
                                            {csvInfo.headers.map((header) => <option key={header} value={header}>{header}</option>)}
                                        </select>
                                        <select value={condition.mode} onChange={(event) => setConditions((current) => current.map((item) => item.id === condition.id ? { ...item, mode: event.target.value as FilterCondition['mode'] } : item))} style={{ width: '100%', padding: '0.75rem', background: 'var(--bg-secondary)', color: 'inherit', border: '1px solid var(--border-color)', borderRadius: '8px' }}>
                                            <option value="contains">contains</option>
                                            <option value="equals">equals</option>
                                            <option value="min-max">range</option>
                                        </select>
                                        <input value={condition.value} onChange={(event) => setConditions((current) => current.map((item) => item.id === condition.id ? { ...item, value: event.target.value } : item))} placeholder={condition.mode === 'min-max' ? 'min' : 'value'} style={{ width: '100%', padding: '0.75rem', background: 'var(--bg-secondary)', color: 'inherit', border: '1px solid var(--border-color)', borderRadius: '8px' }} />
                                        <input value={condition.secondValue} onChange={(event) => setConditions((current) => current.map((item) => item.id === condition.id ? { ...item, secondValue: event.target.value } : item))} placeholder={condition.mode === 'min-max' ? 'max' : 'optional'} disabled={condition.mode !== 'min-max'} style={{ width: '100%', padding: '0.75rem', background: 'var(--bg-secondary)', color: 'inherit', border: '1px solid var(--border-color)', borderRadius: '8px', opacity: condition.mode === 'min-max' ? 1 : 0.6 }} />
                                        <button className={s.iconBtn} onClick={() => setConditions((current) => current.filter((item) => item.id !== condition.id))}>Del</button>
                                    </div>
                                ))}
                                <button className={s.btnSecondary} onClick={() => setConditions((current) => [...current, { id: crypto.randomUUID(), column: csvInfo.headers[0] || '', mode: 'contains', value: '', secondValue: '' }])}>
                                    Add Filter
                                </button>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr auto auto', gap: '0.5rem' }}>
                                    <input value={presetName} onChange={(event) => setPresetName(event.target.value)} placeholder="Preset name" style={{ width: '100%', padding: '0.75rem', background: 'var(--bg-secondary)', color: 'inherit', border: '1px solid var(--border-color)', borderRadius: '8px' }} />
                                    <button
                                        className={s.btnSecondary}
                                        onClick={() => {
                                            if (!presetName.trim()) return;
                                            const next = [...savedPresets.filter((item) => item.name !== presetName.trim()), { name: presetName.trim(), conditions }];
                                            setSavedPresets(next);
                                            localStorage.setItem('csv-column-picker-presets', JSON.stringify(next));
                                        }}
                                    >
                                        Save Preset
                                    </button>
                                    <select
                                        value=""
                                        onChange={(event) => {
                                            const found = savedPresets.find((item) => item.name === event.target.value);
                                            if (found) setConditions(found.conditions.map((condition) => ({ ...condition, id: crypto.randomUUID() })));
                                        }}
                                        style={{ width: '100%', padding: '0.75rem', background: 'var(--bg-secondary)', color: 'inherit', border: '1px solid var(--border-color)', borderRadius: '8px' }}
                                    >
                                        <option value="">Load preset</option>
                                        {savedPresets.map((preset) => <option key={preset.name} value={preset.name}>{preset.name}</option>)}
                                    </select>
                                </div>
                                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                                    <button className={s.btnSecondary} onClick={exportPresets}>Export Presets</button>
                                    <label className={s.btnSecondary} style={{ cursor: 'pointer' }}>
                                        Import Presets
                                        <input type="file" accept="application/json" onChange={(event) => void importPresets(event)} style={{ display: 'none' }} />
                                    </label>
                                </div>
                            </div>
                        </>
                    )}
                </div>

                <div className={s.panel}>
                    <div className={s.panelHeader}>
                        <h3 className={s.panelTitle}>Preview / Output</h3>
                    </div>
                    <button className={s.generateBtn} onClick={downloadCsv}>Download CSV</button>
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Rows after filters: {filteredRows.length}</div>
                    <div style={{ overflow: 'auto', border: '1px solid var(--border-color)', borderRadius: '12px' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.92rem' }}>
                            <thead>
                                <tr>
                                    {selectedHeaders.map((column) => (
                                        <th key={column} style={{ textAlign: 'left', padding: '0.75rem', borderBottom: '1px solid var(--border-color)', background: 'var(--bg-secondary)' }}>
                                            {columnLabels[column] || column}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {filteredRows.slice(0, 12).map((row, index) => (
                                    <tr key={index}>
                                        {selectedHeaders.map((column) => (
                                            <td key={column} style={{ padding: '0.75rem', borderBottom: '1px solid var(--border-color)' }}>
                                                {String(row[column] || '')}
                                            </td>
                                        ))}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    <div className={s.textContainer}>
                        <textarea className={`${s.textarea} ${s.readonly}`} value={csvOutput} readOnly />
                    </div>
                </div>
            </div>
        </div>
    );
}
