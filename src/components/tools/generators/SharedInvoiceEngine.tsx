'use client';

import React, { useState, useEffect } from 'react';
import { Tool } from '../../../lib/tools';
import s from '../calculators/Calculator.module.css';

interface Props {
    tool?: Tool;
}

interface LineItem {
    id: string;
    description: string;
    quantity: number;
    price: number;
}

export default function SharedInvoiceEngine({ tool }: Props) {
    const slug = tool?.slug || 'invoice-generator';
    const toolTitle = tool?.name || 'Document Generator';

    // Determines document type based on slug
    const docType = slug.split('-')[0].charAt(0).toUpperCase() + slug.split('-')[0].slice(1);

    const isQuote = slug.includes('quotation') || slug.includes('estimate');
    const isReceipt = slug.includes('receipt');

    // Form Data
    const [companyName, setCompanyName] = useState('My Business Inc.');
    const [companyDetails, setCompanyDetails] = useState('123 Business Rd.\nCity, State 12345');

    const [clientName, setClientName] = useState('Client Name');
    const [clientDetails, setClientDetails] = useState('456 Client St.\nCity, State 67890');

    const [docNumber, setDocNumber] = useState('INV-001');
    const [docDate, setDocDate] = useState(new Date().toISOString().split('T')[0]);
    const [dueDate, setDueDate] = useState('');

    const [currency, setCurrency] = useState('$');
    const [taxRate, setTaxRate] = useState(0);
    const [discountRate, setDiscountRate] = useState(0);

    const [items, setItems] = useState<LineItem[]>([
        { id: '1', description: 'Web Design Services', quantity: 1, price: 1500 },
        { id: '2', description: 'Hosting (1 Year)', quantity: 1, price: 120 }
    ]);

    // Computed totals
    const [subtotal, setSubtotal] = useState(0);
    const [taxAmt, setTaxAmt] = useState(0);
    const [discountAmt, setDiscountAmt] = useState(0);
    const [total, setTotal] = useState(0);

    useEffect(() => {
        const sub = items.reduce((acc, item) => acc + (item.quantity * item.price), 0);
        const disc = sub * (discountRate / 100);
        const afterDisc = sub - disc;
        const tax = afterDisc * (taxRate / 100);

        setSubtotal(sub);
        setDiscountAmt(disc);
        setTaxAmt(tax);
        setTotal(afterDisc + tax);
    }, [items, taxRate, discountRate]);

    const addItem = () => {
        setItems([...items, { id: crypto.randomUUID(), description: '', quantity: 1, price: 0 }]);
    };

    const updateItem = (id: string, field: keyof LineItem, value: string | number) => {
        setItems(items.map(item => item.id === id ? { ...item, [field]: value } : item));
    };

    const removeItem = (id: string) => {
        if (items.length > 1) {
            setItems(items.filter(item => item.id !== id));
        }
    };

    const handlePrint = () => {
        window.print();
    };

    return (
        <div className={s.container}>
            {/* We will use a split layout: Form on left, Live Preview on right */}
            <div className={s.wrapper} style={{ display: 'flex', flexDirection: 'column', gap: '2rem', padding: '1rem', maxWidth: '1200px' }}>

                {/* Print Styles */}
                <style dangerouslySetInnerHTML={{
                    __html: `
                    @media print {
                        body * { visibility: hidden; }
                        #printable-document, #printable-document * { visibility: visible; }
                        #printable-document { position: absolute; left: 0; top: 0; width: 100%; border: none !important; box-shadow: none !important; margin: 0 !important; padding: 0 !important; }
                        .no-print { display: none !important; }
                    }
                `}} />

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', alignItems: 'start' }}>

                    {/* LEFT PANEL: Form Inputs */}
                    <div className={`${s.inputPanel} no-print`} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', maxHeight: '80vh', overflowY: 'auto', paddingRight: '1rem' }}>
                        <h3 className={s.resultTitle}>Document Details</h3>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                            <div className={s.formGroup}>
                                <label className={s.label}>Company Name</label>
                                <input className={s.input} value={companyName} onChange={e => setCompanyName(e.target.value)} />
                            </div>
                            <div className={s.formGroup}>
                                <label className={s.label}>Company Details</label>
                                <textarea className={s.input} value={companyDetails} onChange={e => setCompanyDetails(e.target.value)} rows={2} />
                            </div>
                            <div className={s.formGroup}>
                                <label className={s.label}>Client Name</label>
                                <input className={s.input} value={clientName} onChange={e => setClientName(e.target.value)} />
                            </div>
                            <div className={s.formGroup}>
                                <label className={s.label}>Client Details</label>
                                <textarea className={s.input} value={clientDetails} onChange={e => setClientDetails(e.target.value)} rows={2} />
                            </div>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
                            <div className={s.formGroup}>
                                <label className={s.label}>{docType} #</label>
                                <input className={s.input} value={docNumber} onChange={e => setDocNumber(e.target.value)} />
                            </div>
                            <div className={s.formGroup}>
                                <label className={s.label}>Date</label>
                                <input type="date" className={s.input} value={docDate} onChange={e => setDocDate(e.target.value)} />
                            </div>
                            {!isReceipt && (
                                <div className={s.formGroup}>
                                    <label className={s.label}>Due Date</label>
                                    <input type="date" className={s.input} value={dueDate} onChange={e => setDueDate(e.target.value)} />
                                </div>
                            )}
                        </div>

                        <hr style={{ border: '1px solid var(--border-color)', margin: '0.5rem 0' }} />

                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <h3 className={s.resultTitle} style={{ margin: 0 }}>Line Items</h3>
                            <button onClick={addItem} style={{ background: 'var(--primary)', color: '#fff', border: 'none', padding: '0.4rem 0.8rem', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 600 }}>
                                + Add Item
                            </button>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            {items.map((item, index) => (
                                <div key={item.id} style={{ display: 'grid', gridTemplateColumns: '3fr 1fr 1.5fr min-content', gap: '0.5rem', alignItems: 'end', background: 'var(--background-alt)', padding: '1rem', borderRadius: 'var(--radius-md)', border: '1px dashed var(--border-color)' }}>
                                    <div className={s.formGroup} style={{ margin: 0 }}>
                                        <label className={s.label} style={{ fontSize: '0.7rem' }}>Description</label>
                                        <input className={s.input} value={item.description} onChange={e => updateItem(item.id, 'description', e.target.value)} placeholder="Item description" />
                                    </div>
                                    <div className={s.formGroup} style={{ margin: 0 }}>
                                        <label className={s.label} style={{ fontSize: '0.7rem' }}>Qty</label>
                                        <input type="number" min="1" className={s.input} value={item.quantity || ''} onChange={e => updateItem(item.id, 'quantity', Number(e.target.value))} />
                                    </div>
                                    <div className={s.formGroup} style={{ margin: 0 }}>
                                        <label className={s.label} style={{ fontSize: '0.7rem' }}>Price</label>
                                        <input type="number" min="0" className={s.input} value={item.price === 0 ? '' : item.price} onChange={e => updateItem(item.id, 'price', Number(e.target.value))} />
                                    </div>
                                    <button
                                        onClick={() => removeItem(item.id)}
                                        style={{ height: '42px', width: '42px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'transparent', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', color: '#ef4444', cursor: 'pointer' }}
                                        title="Remove Item"
                                    >
                                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6L6 18M6 6l12 12" /></svg>
                                    </button>
                                </div>
                            ))}
                        </div>

                        <hr style={{ border: '1px solid var(--border-color)', margin: '0.5rem 0' }} />

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
                            <div className={s.formGroup}>
                                <label className={s.label}>Currency Symbol</label>
                                <input className={s.input} value={currency} onChange={e => setCurrency(e.target.value)} />
                            </div>
                            <div className={s.formGroup}>
                                <label className={s.label}>Tax (%)</label>
                                <input type="number" className={s.input} value={taxRate || ''} onChange={e => setTaxRate(Number(e.target.value))} />
                            </div>
                            <div className={s.formGroup}>
                                <label className={s.label}>Discount (%)</label>
                                <input type="number" className={s.input} value={discountRate || ''} onChange={e => setDiscountRate(Number(e.target.value))} />
                            </div>
                        </div>

                    </div>

                    {/* RIGHT PANEL: Live Document Preview */}
                    <div style={{ position: 'sticky', top: '2rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }} className="no-print">
                            <h3 className={s.resultTitle} style={{ margin: 0 }}>Live Preview</h3>
                            <button onClick={handlePrint} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'var(--foreground)', color: 'var(--background)', border: 'none', padding: '0.5rem 1rem', borderRadius: 'var(--radius-md)', cursor: 'pointer', fontWeight: 600 }}>
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 6 2 18 2 18 9"></polyline><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path><rect x="6" y="14" width="12" height="8"></rect></svg>
                                Print / Save PDF
                            </button>
                        </div>

                        {/* The Actual Document Canvas */}
                        <div id="printable-document" style={{
                            background: '#ffffff',
                            color: '#000000',
                            padding: '40px',
                            borderRadius: '8px',
                            boxShadow: '0 10px 30px rgba(0,0,0,0.1)',
                            fontFamily: 'system-ui, -apple-system, sans-serif',
                            minHeight: '600px',
                            fontSize: '14px'
                        }}>
                            {/* Header */}
                            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '2px solid #f0f0f0', paddingBottom: '20px', marginBottom: '30px' }}>
                                <div>
                                    <h1 style={{ margin: '0 0 10px 0', color: '#111', fontSize: '28px', textTransform: 'uppercase', letterSpacing: '1px' }}>{docType}</h1>
                                    <div style={{ color: '#666' }}>
                                        <strong>{docType} #:</strong> {docNumber}<br />
                                        <strong>Date:</strong> {docDate}<br />
                                        {!isReceipt && dueDate && <><strong>Due Date:</strong> {dueDate}</>}
                                    </div>
                                </div>
                                <div style={{ textAlign: 'right', maxWidth: '40%' }}>
                                    <h2 style={{ margin: '0 0 5px 0', fontSize: '18px', color: '#111' }}>{companyName}</h2>
                                    <div style={{ color: '#666', whiteSpace: 'pre-line', lineHeight: '1.4' }}>{companyDetails}</div>
                                </div>
                            </div>

                            {/* Bill To */}
                            <div style={{ marginBottom: '30px' }}>
                                <h3 style={{ margin: '0 0 5px 0', fontSize: '14px', color: '#888', textTransform: 'uppercase' }}>Bill To:</h3>
                                <h4 style={{ margin: '0 0 5px 0', fontSize: '16px', color: '#111' }}>{clientName}</h4>
                                <div style={{ color: '#666', whiteSpace: 'pre-line', lineHeight: '1.4' }}>{clientDetails}</div>
                            </div>

                            {/* Table */}
                            <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '30px' }}>
                                <thead>
                                    <tr style={{ borderBottom: '2px solid #111', backgroundColor: '#f9f9f9' }}>
                                        <th style={{ padding: '12px 10px', textAlign: 'left', fontWeight: 600, color: '#111' }}>Description</th>
                                        <th style={{ padding: '12px 10px', textAlign: 'center', fontWeight: 600, color: '#111', width: '80px' }}>Qty</th>
                                        <th style={{ padding: '12px 10px', textAlign: 'right', fontWeight: 600, color: '#111', width: '120px' }}>Price</th>
                                        <th style={{ padding: '12px 10px', textAlign: 'right', fontWeight: 600, color: '#111', width: '120px' }}>Amount</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {items.map(item => (
                                        <tr key={item.id} style={{ borderBottom: '1px solid #f0f0f0' }}>
                                            <td style={{ padding: '12px 10px', color: '#333' }}>{item.description || '-'}</td>
                                            <td style={{ padding: '12px 10px', textAlign: 'center', color: '#666' }}>{item.quantity}</td>
                                            <td style={{ padding: '12px 10px', textAlign: 'right', color: '#666' }}>{currency}{(item.price).toFixed(2)}</td>
                                            <td style={{ padding: '12px 10px', textAlign: 'right', color: '#111', fontWeight: 500 }}>{currency}{(item.quantity * item.price).toFixed(2)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>

                            {/* Totals Box */}
                            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                                <div style={{ width: '300px' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', color: '#666' }}>
                                        <span>Subtotal:</span>
                                        <span>{currency}{subtotal.toFixed(2)}</span>
                                    </div>
                                    {discountRate > 0 && (
                                        <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', color: '#ef4444' }}>
                                            <span>Discount ({discountRate}%):</span>
                                            <span>-{currency}{discountAmt.toFixed(2)}</span>
                                        </div>
                                    )}
                                    {taxRate > 0 && (
                                        <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', color: '#666' }}>
                                            <span>Tax ({taxRate}%):</span>
                                            <span>{currency}{taxAmt.toFixed(2)}</span>
                                        </div>
                                    )}
                                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '15px 0', borderTop: '2px solid #111', marginTop: '5px', fontSize: '18px', fontWeight: 'bold', color: '#111' }}>
                                        <span>Total:</span>
                                        <span>{currency}{total.toFixed(2)}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
