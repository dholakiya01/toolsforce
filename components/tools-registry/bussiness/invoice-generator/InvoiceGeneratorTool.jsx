'use client';
import { useState, useCallback } from 'react';
import DragDropZone from '@/components/tool/DragDropZone';
import DownloadButton from '@/components/tool/DownloadButton';
import ResetButton from '@/components/tool/ResetButton';
import { useFileUpload } from '@/hooks/useFileUpload';
import { useInvoiceItems } from '@/hooks/useInvoiceItems';
import { IMAGE_MIME_TYPES } from '@/utils/mimeTypes';
import { CURRENCIES, formatCurrency } from '@/utils/currency';
import { generateInvoiceNumber, todayISO, addDaysISO } from '@/utils/invoiceHelpers';
import autoTable from 'jspdf-autotable';

const inputClass =
    'w-full rounded-md border border-line bg-surface p-2.5 text-sm text-ink placeholder:text-ink/40 focus:outline-none focus:ring-2 focus:ring-accent';
const labelClass = 'block text-xs font-mono uppercase tracking-wide text-ink/40 mb-1';

export default function InvoiceGeneratorTool() {
    const [fromInfo, setFromInfo] = useState({ name: '', email: '', phone: '', address: '' });
    const [toInfo, setToInfo] = useState({ name: '', email: '', address: '' });
    const [invoiceNumber, setInvoiceNumber] = useState(() => generateInvoiceNumber());
    const [issueDate, setIssueDate] = useState(() => todayISO());
    const [dueDate, setDueDate] = useState(() => addDaysISO(14));
    const [currencyCode, setCurrencyCode] = useState('USD');
    const [taxPercent, setTaxPercent] = useState(0);
    const [discountPercent, setDiscountPercent] = useState(0);
    const [notes, setNotes] = useState('Thank you for your business. Payment is due within 14 days.');
    const [logoDataUrl, setLogoDataUrl] = useState('');

    const { items, addItem, removeItem, updateItem, reset: resetItems, subtotal } = useInvoiceItems();
    const { handleFile: handleLogoFile } = useFileUpload({ allowedTypes: IMAGE_MIME_TYPES });

    const processLogo = useCallback(
        (selected) => {
            handleLogoFile(selected);
            const reader = new FileReader();
            reader.onload = () => setLogoDataUrl(reader.result);
            reader.readAsDataURL(selected);
        },
        [handleLogoFile]
    );

    const currency = CURRENCIES.find((c) => c.code === currencyCode) || CURRENCIES[0];
    const discountAmount = (subtotal * (Number(discountPercent) || 0)) / 100;
    const taxableAmount = subtotal - discountAmount;
    const taxAmount = (taxableAmount * (Number(taxPercent) || 0)) / 100;
    const total = taxableAmount + taxAmount;

    const handleDownloadPdf = useCallback(async () => {
        // Client-only libraries — dynamically imported so PDF generation never
        // touches the server bundle or a server round trip.
        const { jsPDF } = await import('jspdf');
        await import('jspdf-autotable');
        const doc = new jsPDF({ unit: 'pt', format: 'a4' });

        if (logoDataUrl) {
            try {
                doc.addImage(logoDataUrl, 'PNG', 40, 30, 64, 64);
            } catch {
                // Unsupported image format for addImage — skip the logo, keep the PDF going.
            }
        }

        doc.setFontSize(22);
        doc.setFont(undefined, 'bold');
        doc.text('INVOICE', 555, 50, { align: 'right' });
        doc.setFont(undefined, 'normal');
        doc.setFontSize(10);
        doc.text(`Invoice #: ${invoiceNumber}`, 555, 68, { align: 'right' });
        doc.text(`Issue date: ${issueDate}`, 555, 82, { align: 'right' });
        doc.text(`Due date: ${dueDate}`, 555, 96, { align: 'right' });

        const infoY = logoDataUrl ? 130 : 110;
        doc.setFontSize(11);
        doc.setFont(undefined, 'bold');
        doc.text('From', 40, infoY);
        doc.text('Bill To', 320, infoY);
        doc.setFont(undefined, 'normal');
        doc.setFontSize(10);

        // Wrap each address block to a fixed column width so long text never
        // spills into the other column — this was the cause of the overlapping
        // text in long addresses/descriptions.
        const fromColX = 40;
        const toColX = 320;
        const colWidth = 220; // leaves a clear gutter between the two columns
        const lineHeight = 14;

        const wrapField = (text) => doc.splitTextToSize(String(text), colWidth);
        const buildLines = (fields) =>
            fields.filter(Boolean).flatMap((text) => wrapField(text));

        const fromLines = buildLines([fromInfo.name, fromInfo.email, fromInfo.phone, fromInfo.address]);
        const toLines = buildLines([toInfo.name, toInfo.email, toInfo.address]);

        fromLines.forEach((line, i) => doc.text(line, fromColX, infoY + 16 + i * lineHeight));
        toLines.forEach((line, i) => doc.text(line, toColX, infoY + 16 + i * lineHeight));

        const tableStartY = infoY + 16 + Math.max(fromLines.length, toLines.length, 1) * lineHeight + 20;

        const rows = items.map((item) => [
            item.description || '-',
            String(item.quantity || 0),
            formatCurrency(item.rate, currency.symbol),
            formatCurrency((Number(item.quantity) || 0) * (Number(item.rate) || 0), currency.symbol),
        ]);

        autoTable(doc, {
            startY: tableStartY,
            head: [['Description', 'Qty', 'Rate', 'Amount']],
            body: rows,
            theme: 'grid',
            headStyles: { fillColor: [52, 72, 255] },
            margin: { left: 40, right: 40 },
            styles: { fontSize: 10, cellPadding: 6, overflow: 'linebreak', valign: 'top' },
            // Fixed widths for Qty/Rate/Amount so long descriptions get the
            // remaining space and wrap within their own cell instead of
            // squeezing or overflowing the other columns.
            columnStyles: {
                0: { cellWidth: 'auto' },
                1: { cellWidth: 45, halign: 'right' },
                2: { cellWidth: 70, halign: 'right' },
                3: { cellWidth: 70, halign: 'right' },
            },
        });

        const finalY = doc.lastAutoTable.finalY + 24;
        doc.setFontSize(10);
        doc.setFont(undefined, 'normal');
        doc.text(`Subtotal: ${formatCurrency(subtotal, currency.symbol)}`, 555, finalY, { align: 'right' });
        doc.text(`Discount (${discountPercent || 0}%): -${formatCurrency(discountAmount, currency.symbol)}`, 555, finalY + 16, { align: 'right' });
        doc.text(`Tax (${taxPercent || 0}%): ${formatCurrency(taxAmount, currency.symbol)}`, 555, finalY + 32, { align: 'right' });
        doc.setFontSize(13);
        doc.setFont(undefined, 'bold');
        doc.text(`Total: ${formatCurrency(total, currency.symbol)}`, 555, finalY + 56, { align: 'right' });

        if (notes.trim()) {
            doc.setFontSize(10);
            doc.setFont(undefined, 'bold');
            doc.text('Notes', 40, finalY + 56);
            doc.setFont(undefined, 'normal');
            doc.text(doc.splitTextToSize(notes, 350), 40, finalY + 72);
        }

        doc.save(`invoice-${invoiceNumber}.pdf`);
    }, [
        logoDataUrl,
        invoiceNumber,
        issueDate,
        dueDate,
        fromInfo,
        toInfo,
        items,
        currency,
        subtotal,
        discountPercent,
        discountAmount,
        taxPercent,
        taxAmount,
        total,
        notes,
    ]);

    const handleReset = () => {
        setFromInfo({ name: '', email: '', phone: '', address: '' });
        setToInfo({ name: '', email: '', address: '' });
        setInvoiceNumber(generateInvoiceNumber());
        setIssueDate(todayISO());
        setDueDate(addDaysISO(14));
        setCurrencyCode('USD');
        setTaxPercent(0);
        setDiscountPercent(0);
        setNotes('');
        setLogoDataUrl('');
        resetItems();
    };

    return (
        <div>
            {/* Logo */}
            <div className="mb-6">
                <p className="text-sm font-medium text-ink mb-2 font-body">Company logo (optional)</p>
                {logoDataUrl ? (
                    <div className="flex items-center gap-3">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        {logoDataUrl && <img
                            src={logoDataUrl}
                            alt="Logo preview"
                            className="h-14 w-14 rounded-md border border-line bg-white object-contain p-1"
                        />}
                        <button
                            type="button"
                            onClick={() => setLogoDataUrl('')}
                            className="text-sm text-ink/50 hover:text-red-600 transition-colors"
                        >
                            Remove logo
                        </button>
                    </div>
                ) : (
                    <DragDropZone onFile={processLogo} accept="image/*" hint="PNG or JPG — square logos work best" />
                )}
            </div>

            {/* Invoice meta */}
            <div className="mb-6 grid gap-4 sm:grid-cols-4">
                <div>
                    <label className={labelClass} htmlFor="inv-number">Invoice #</label>
                    <input id="inv-number" value={invoiceNumber} onChange={(e) => setInvoiceNumber(e.target.value)} className={inputClass} />
                </div>
                <div>
                    <label className={labelClass} htmlFor="inv-issue">Issue date</label>
                    <input id="inv-issue" type="date" value={issueDate} onChange={(e) => setIssueDate(e.target.value)} className={inputClass} />
                </div>
                <div>
                    <label className={labelClass} htmlFor="inv-due">Due date</label>
                    <input id="inv-due" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className={inputClass} />
                </div>
                <div>
                    <label className={labelClass} htmlFor="inv-currency">Currency</label>
                    <select id="inv-currency" value={currencyCode} onChange={(e) => setCurrencyCode(e.target.value)} className={inputClass}>
                        {CURRENCIES.map((c) => (
                            <option key={c.code} value={c.code}>{c.code} ({c.symbol})</option>
                        ))}
                    </select>
                </div>
            </div>

            {/* From / Bill To */}
            <div className="grid gap-4 md:grid-cols-2">
                <fieldset className="rounded-lg border border-line bg-surface p-4">
                    <legend className="px-1 font-mono text-xs uppercase tracking-wider text-ink/40">From (your business)</legend>
                    <div className="space-y-3">
                        <input placeholder="Your name / company" value={fromInfo.name} onChange={(e) => setFromInfo({ ...fromInfo, name: e.target.value })} className={inputClass} />
                        <input placeholder="Email" value={fromInfo.email} onChange={(e) => setFromInfo({ ...fromInfo, email: e.target.value })} className={inputClass} />
                        <input placeholder="Phone" value={fromInfo.phone} onChange={(e) => setFromInfo({ ...fromInfo, phone: e.target.value })} className={inputClass} />
                        <textarea placeholder="Address" value={fromInfo.address} onChange={(e) => setFromInfo({ ...fromInfo, address: e.target.value })} rows={2} className={`${inputClass} resize-none`} />
                    </div>
                </fieldset>

                <fieldset className="rounded-lg border border-line bg-surface p-4">
                    <legend className="px-1 font-mono text-xs uppercase tracking-wider text-ink/40">Bill to (client)</legend>
                    <div className="space-y-3">
                        <input placeholder="Client name / company" value={toInfo.name} onChange={(e) => setToInfo({ ...toInfo, name: e.target.value })} className={inputClass} />
                        <input placeholder="Email" value={toInfo.email} onChange={(e) => setToInfo({ ...toInfo, email: e.target.value })} className={inputClass} />
                        <textarea placeholder="Address" value={toInfo.address} onChange={(e) => setToInfo({ ...toInfo, address: e.target.value })} rows={2} className={`${inputClass} resize-none`} />
                    </div>
                </fieldset>
            </div>

            {/* Line items */}
            <div className="mt-6">
                <div className="flex items-center justify-between">
                    <h3 className="font-display text-base text-ink">Line items</h3>
                    <button
                        type="button"
                        onClick={addItem}
                        className="rounded-md border border-line px-3 py-1.5 text-sm font-medium text-ink hover:border-accent hover:text-accent transition-colors"
                    >
                        + Add item
                    </button>
                </div>

                <div className="mt-3 overflow-x-auto rounded-lg border border-line">
                    <table className="w-full text-sm">
                        <thead className="bg-base text-left text-xs uppercase tracking-wider text-ink/50">
                            <tr>
                                <th className="p-3">Description</th>
                                <th className="p-3 w-20">Qty</th>
                                <th className="p-3 w-28">Rate</th>
                                <th className="p-3 w-28">Amount</th>
                                <th className="p-3 w-10" />
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-line">
                            {items.map((item) => (
                                <tr key={item.id}>
                                    <td className="p-2">
                                        <input
                                            value={item.description}
                                            onChange={(e) => updateItem(item.id, 'description', e.target.value)}
                                            placeholder="Item or service description"
                                            className={inputClass}
                                        />
                                    </td>
                                    <td className="p-2">
                                        <input
                                            type="number"
                                            min="0"
                                            value={item.quantity}
                                            onChange={(e) => updateItem(item.id, 'quantity', e.target.value)}
                                            className={inputClass}
                                        />
                                    </td>
                                    <td className="p-2">
                                        <input
                                            type="number"
                                            min="0"
                                            step="0.01"
                                            value={item.rate}
                                            onChange={(e) => updateItem(item.id, 'rate', e.target.value)}
                                            className={inputClass}
                                        />
                                    </td>
                                    <td className="p-2 font-mono text-ink/70 whitespace-nowrap">
                                        {formatCurrency((Number(item.quantity) || 0) * (Number(item.rate) || 0), currency.symbol)}
                                    </td>
                                    <td className="p-2 text-center">
                                        <button
                                            type="button"
                                            onClick={() => removeItem(item.id)}
                                            className="text-ink/40 hover:text-red-600 transition-colors"
                                            aria-label="Remove item"
                                        >
                                            ✕
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Discount / Tax / Notes */}
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div>
                    <label className={labelClass} htmlFor="inv-discount">Discount (%)</label>
                    <input id="inv-discount" type="number" min="0" max="100" value={discountPercent} onChange={(e) => setDiscountPercent(e.target.value)} className={inputClass} />
                </div>
                <div>
                    <label className={labelClass} htmlFor="inv-tax">Tax (%)</label>
                    <input id="inv-tax" type="number" min="0" max="100" value={taxPercent} onChange={(e) => setTaxPercent(e.target.value)} className={inputClass} />
                </div>
            </div>

            <div className="mt-4">
                <label className={labelClass} htmlFor="inv-notes">Notes / payment terms</label>
                <textarea id="inv-notes" value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} className={`${inputClass} resize-none`} />
            </div>

            {/* Totals */}
            <div className="mt-6 flex justify-end">
                <div className="w-full max-w-xs space-y-1.5 rounded-lg border border-line bg-surface p-4 text-sm">
                    <div className="flex justify-between text-ink/70">
                        <span>Subtotal</span>
                        <span className="font-mono">{formatCurrency(subtotal, currency.symbol)}</span>
                    </div>
                    <div className="flex justify-between text-ink/70">
                        <span>Discount ({discountPercent || 0}%)</span>
                        <span className="font-mono">-{formatCurrency(discountAmount, currency.symbol)}</span>
                    </div>
                    <div className="flex justify-between text-ink/70">
                        <span>Tax ({taxPercent || 0}%)</span>
                        <span className="font-mono">{formatCurrency(taxAmount, currency.symbol)}</span>
                    </div>
                    <div className="flex justify-between border-t border-line pt-2 font-semibold text-ink">
                        <span>Total</span>
                        <span className="font-mono text-accent">{formatCurrency(total, currency.symbol)}</span>
                    </div>
                </div>
            </div>

            <div className="mt-6 flex gap-2">
                <DownloadButton onDownload={handleDownloadPdf} label="Download PDF" />
                <ResetButton onReset={handleReset} label="Start over" />
            </div>
        </div>
    );
}