import React, { useEffect, useRef, useState } from 'react';
import { X, Printer, CheckSquare, Download, Loader2 } from 'lucide-react';
import { StockOpnameDoc } from '../types/inventory';
import { calculateItem, calculateSummaries, formatIndonesianDate, formatNum } from '../utils/calculations';
import { downloadChecklistPDF } from '../utils/pdfExport';

interface PrintSheetProps {
  isOpen: boolean;
  onClose: () => void;
  doc: StockOpnameDoc;
  onShowToast?: (message: string) => void;
}

const escapeHtml = (value: string): string =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

export const PrintSheet: React.FC<PrintSheetProps> = ({
  isOpen,
  onClose,
  doc,
  onShowToast,
}) => {
  const [isExportingPDF, setIsExportingPDF] = useState(false);
  const autoDownloadedRef = useRef(false);

  const handleDownloadPDF = () => {
    try {
      setIsExportingPDF(true);
      const filename = downloadChecklistPDF(doc);
      onShowToast?.(`PDF "${filename}" berhasil didownload!`);
    } catch (error) {
      console.error('PDF export error:', error);
      onShowToast?.('Gagal mengekspor PDF. Silakan coba lagi.');
    } finally {
      setIsExportingPDF(false);
    }
  };

  // Auto trigger direct vector PDF download when modal opens
  useEffect(() => {
    if (isOpen) {
      if (!autoDownloadedRef.current) {
        autoDownloadedRef.current = true;
        const timer = setTimeout(() => {
          handleDownloadPDF();
        }, 180);
        return () => clearTimeout(timer);
      }
    } else {
      autoDownloadedRef.current = false;
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const summary = calculateSummaries(doc.categories);
  const formattedDate = formatIndonesianDate(doc.date) || doc.date || '-';

  const handleTriggerPrint = () => {
    const rowsHtml = doc.categories
      .map((cat) => {
        const itemRows = cat.items
          .map((it) => {
            const res = calculateItem(it);
            const needsPrep = res.prep !== null && res.prep > 0;
            const prepStr = res.prep !== null ? `${formatNum(res.prep)} ${escapeHtml(it.unit)}` : '-';
            const sisaStr =
              res.sisa !== null
                ? res.sisa < 0
                  ? `Defisit ${-res.sisa}`
                  : formatNum(res.sisa)
                : '-';
            const h1Str = it.h1 !== '' ? escapeHtml(String(it.h1)) : '-';

            return `
              <tr class="${needsPrep ? 'row-active' : 'row-muted'}">
                <td class="col-cek"><span class="checkbox-box"></span></td>
                <td class="col-name">${escapeHtml(it.name)} <span class="unit">(${escapeHtml(it.unit)})</span></td>
                <td class="col-num bold">${prepStr}</td>
                <td class="col-num">${escapeHtml(sisaStr)}</td>
                <td class="col-num">${h1Str}</td>
                <td class="col-paraf"></td>
              </tr>
            `;
          })
          .join('');

        return `
          <tr class="cat-row">
            <td colspan="6">${escapeHtml(cat.name)}</td>
          </tr>
          ${itemRows}
        `;
      })
      .join('');

    const htmlContent = `
      <!doctype html>
      <html lang="id">
        <head>
          <meta charset="utf-8" />
          <title>Lembar Kerja Prepare Bahan Baku H+1</title>
          <style>
            @page {
              size: A4 portrait;
              margin: 12mm;
            }
            * {
              box-sizing: border-box;
              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
            }
            body {
              margin: 0;
              padding: 0;
              font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif;
              font-size: 11px;
              line-height: 1.4;
              color: #000000;
              background: #ffffff;
            }
            .header-wrap {
              border-bottom: 2px solid #000000;
              padding-bottom: 10px;
              margin-bottom: 14px;
            }
            .header-top {
              display: flex;
              justify-content: space-between;
              align-items: flex-start;
              gap: 16px;
            }
            .title {
              margin: 0;
              font-size: 18px;
              font-weight: 800;
              text-transform: uppercase;
              letter-spacing: -0.02em;
              color: #000000;
            }
            .subtitle {
              margin: 2px 0 0 0;
              font-size: 11px;
              color: #525252;
              font-weight: 500;
            }
            .header-right {
              text-align: right;
              font-size: 11px;
              white-space: nowrap;
            }
            .header-right .outlet {
              font-weight: 700;
            }
            .meta-grid {
              display: grid;
              grid-template-columns: repeat(3, minmax(0, 1fr));
              gap: 8px;
              margin-top: 10px;
              padding-top: 8px;
              border-top: 1px solid #d4d4d4;
              font-size: 11px;
            }
            .meta-label {
              color: #737373;
            }
            .meta-val {
              font-weight: 700;
              color: #000000;
            }
            .meta-right {
              text-align: right;
            }
            table {
              width: 100%;
              border-collapse: collapse;
              margin-bottom: 14px;
              border: 1px solid #000000;
            }
            th, td {
              border: 1px solid #000000;
              padding: 5px 7px;
              vertical-align: middle;
            }
            thead th {
              background-color: #e5e5e5;
              font-weight: 700;
              color: #000000;
              text-align: left;
            }
            th.col-cek, td.col-cek {
              width: 34px;
              text-align: center;
            }
            th.col-num, td.col-num {
              text-align: right;
              font-family: 'JetBrains Mono', ui-monospace, SFMono-Regular, monospace;
              white-space: nowrap;
            }
            th.col-prep { width: 88px; }
            th.col-sisa { width: 68px; }
            th.col-h1 { width: 68px; }
            th.col-paraf, td.col-paraf {
              width: 78px;
              text-align: center;
            }
            .cat-row td {
              background-color: #f5f5f5;
              font-weight: 700;
              text-transform: uppercase;
              font-size: 10.5px;
              color: #000000;
            }
            .row-active td {
              font-weight: 600;
              color: #000000;
            }
            .row-muted td {
              color: #737373;
            }
            .unit {
              font-size: 10px;
              font-weight: 400;
              color: #737373;
            }
            .bold {
              font-weight: 700;
            }
            .checkbox-box {
              display: inline-block;
              width: 14px;
              height: 14px;
              border: 1px solid #000000;
              border-radius: 2px;
              vertical-align: middle;
            }
            .notes-box {
              margin-bottom: 14px;
              padding: 7px 9px;
              border: 1px solid #d4d4d4;
              border-radius: 4px;
              background-color: #fafafa;
              font-size: 11px;
            }
            .signatures {
              display: grid;
              grid-template-columns: repeat(2, minmax(0, 1fr));
              gap: 32px;
              padding-top: 12px;
              border-top: 1px solid #a3a3a3;
              text-align: center;
              font-size: 11px;
              page-break-inside: avoid;
            }
            .sig-label {
              margin: 0 0 46px 0;
              color: #525252;
            }
            .sig-line {
              border-bottom: 1px solid #000000;
              width: 140px;
              margin: 0 auto;
            }
            .sig-name {
              margin: 4px 0 0 0;
              font-weight: 600;
            }
          </style>
        </head>
        <body>
          <div class="header-wrap">
            <div class="header-top">
              <div>
                <h1 class="title">Lembar Kerja Prepare Bahan Baku H+1</h1>
                <p class="subtitle">Panduan Produksi &amp; Persiapan Dapur</p>
              </div>
              <div class="header-right">
                ${doc.outlet ? `<div class="outlet">${escapeHtml(doc.outlet)}</div>` : ''}
                <div>Shift / Cutoff: Jam ${escapeHtml(doc.cutoffTime || '17:00')} WIB</div>
              </div>
            </div>
            <div class="meta-grid">
              <div>
                <span class="meta-label">Tanggal Target:</span>
                <span class="meta-val">${escapeHtml(formattedDate)}</span>
              </div>
              <div>
                <span class="meta-label">PIC / Shift:</span>
                <span class="meta-val">${escapeHtml(doc.picName || '-')}</span>
              </div>
              <div class="meta-right">
                <span class="meta-label">Total Prepare:</span>
                <span class="meta-val">${escapeHtml(formatNum(summary.totalPrep))} Qty</span> (${summary.itemsNeedingPrep} item)
              </div>
            </div>
          </div>

          <table>
            <thead>
              <tr>
                <th class="col-cek">Cek</th>
                <th>Kategori &amp; Nama Item</th>
                <th class="col-num col-prep">Target<br/>Prepare</th>
                <th class="col-num col-sisa">Sisa Stok</th>
                <th class="col-num col-h1">Kebutuhan</th>
                <th class="col-paraf">Paraf Cook</th>
              </tr>
            </thead>
            <tbody>
              ${rowsHtml}
            </tbody>
          </table>

          ${
            doc.notes?.trim()
              ? `<div class="notes-box"><span class="bold">Catatan Produksi:</span> ${escapeHtml(doc.notes.trim())}</div>`
              : ''
          }

          <div class="signatures">
            <div>
              <p class="sig-label">Disiapkan Oleh (Tim Cook/Shift):</p>
              <div class="sig-line"></div>
              <p class="sig-name">${escapeHtml(doc.picName || '(..........................)')}</p>
            </div>
            <div>
              <p class="sig-label">Diverifikasi Oleh (Head Kitchen/Manager):</p>
              <div class="sig-line"></div>
              <p class="sig-name">(..........................)</p>
            </div>
          </div>
        </body>
      </html>
    `;

    // Use a hidden iframe to print reliably with exact inline CSS
    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    document.body.appendChild(iframe);

    const frameDoc = iframe.contentWindow?.document;
    if (!frameDoc || !iframe.contentWindow) {
      document.body.removeChild(iframe);
      onShowToast?.('Tidak dapat membuka dialog cetak.');
      return;
    }

    frameDoc.open();
    frameDoc.write(htmlContent);
    frameDoc.close();

    setTimeout(() => {
      try {
        iframe.contentWindow?.focus();
        iframe.contentWindow?.print();
      } finally {
        setTimeout(() => {
          if (iframe.parentNode) {
            iframe.parentNode.removeChild(iframe);
          }
        }, 1000);
      }
    }, 250);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs no-print">
      <div className="relative w-full max-w-4xl bg-white dark:bg-neutral-900 rounded-xl shadow-2xl border border-neutral-200 dark:border-neutral-800 flex flex-col max-h-[95vh]">
        {/* Modal Controls Bar */}
        <div className="flex items-center justify-between px-6 py-3 border-b border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-850">
          <div className="flex items-center gap-2">
            <CheckSquare className="w-5 h-5 text-neutral-700 dark:text-neutral-300" />
            <span className="font-bold text-sm text-neutral-900 dark:text-neutral-100">
              Pratinjau Lembar Checklist Dapur (PDF &amp; Cetak)
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleDownloadPDF}
              disabled={isExportingPDF}
              className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 rounded-md shadow-sm transition-colors cursor-pointer"
            >
              {isExportingPDF ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Memproses PDF...</span>
                </>
              ) : (
                <>
                  <Download className="w-4 h-4" />
                  <span>Download PDF</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleTriggerPrint}
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-neutral-700 bg-white hover:bg-neutral-50 border border-neutral-300 rounded-md transition-colors cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Cetak</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 text-neutral-400 hover:text-neutral-700 rounded-md cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Paper Canvas Preview */}
        <div className="p-8 overflow-y-auto flex-1 bg-neutral-100 dark:bg-neutral-950">
          <div className="max-w-[210mm] mx-auto bg-white text-black p-8 shadow-md rounded-xs border border-neutral-300 print-page text-[12px] leading-normal font-sans">
            {/* Header Document */}
            <div className="border-b-2 border-black pb-3 mb-4">
              <div className="flex justify-between items-start">
                <div>
                  <h1 className="text-xl font-extrabold uppercase tracking-tight">
                    Lembar Kerja Prepare Bahan Baku H+1
                  </h1>
                  <p className="text-xs text-neutral-600 font-medium">
                    Panduan Produksi &amp; Persiapan Dapur
                  </p>
                </div>
                <div className="text-right text-xs">
                  {doc.outlet && <div className="font-bold">{doc.outlet}</div>}
                  <div>Shift / Cutoff: Jam {doc.cutoffTime || '17:00'} WIB</div>
                </div>
              </div>

              {/* Meta Grid */}
              <div className="grid grid-cols-3 gap-2 mt-3 pt-2 border-t border-neutral-300 text-xs">
                <div>
                  <span className="text-neutral-500">Tanggal Target:</span>{' '}
                  <span className="font-bold">{formattedDate}</span>
                </div>
                <div>
                  <span className="text-neutral-500">PIC / Shift:</span>{' '}
                  <span className="font-bold">{doc.picName || '-'}</span>
                </div>
                <div className="text-right">
                  <span className="text-neutral-500">Total Prepare:</span>{' '}
                  <span className="font-bold">{formatNum(summary.totalPrep)} Qty</span> ({summary.itemsNeedingPrep} item)
                </div>
              </div>
            </div>

            {/* Checklist Table */}
            <table className="w-full border-collapse border border-black text-left mb-4">
              <thead>
                <tr className="bg-neutral-200 font-bold border-b border-black">
                  <th className="border border-black p-1.5 text-center w-8">Cek</th>
                  <th className="border border-black p-1.5">Kategori &amp; Nama Item</th>
                  <th className="border border-black p-1.5 text-right w-24">Target Prepare</th>
                  <th className="border border-black p-1.5 text-right w-20">Sisa Stok</th>
                  <th className="border border-black p-1.5 text-right w-20">Kebutuhan</th>
                  <th className="border border-black p-1.5 text-center w-24">Paraf Cook</th>
                </tr>
              </thead>
              <tbody>
                {doc.categories.map((cat) => (
                  <React.Fragment key={cat.id}>
                    <tr className="bg-neutral-100 font-bold">
                      <td colSpan={6} className="border border-black p-1.5 uppercase text-xs">
                        {cat.name}
                      </td>
                    </tr>
                    {cat.items.map((it) => {
                      const res = calculateItem(it);
                      const needsPrep = res.prep !== null && res.prep > 0;
                      return (
                        <tr
                          key={it.id}
                          className={`border-b border-neutral-300 ${needsPrep ? 'font-semibold' : 'text-neutral-500'}`}
                        >
                          <td className="border border-black p-1.5 text-center">
                            <span className="inline-block w-4 h-4 border border-black rounded-xs"></span>
                          </td>
                          <td className="border border-black p-1.5">
                            {it.name} <span className="text-[10px] text-neutral-500">({it.unit})</span>
                          </td>
                          <td className="border border-black p-1.5 text-right font-mono font-bold">
                            {res.prep !== null ? (
                              <span>
                                {formatNum(res.prep)} {it.unit}
                              </span>
                            ) : (
                              '-'
                            )}
                          </td>
                          <td className="border border-black p-1.5 text-right font-mono">
                            {res.sisa !== null ? (
                              res.sisa < 0 ? `Defisit ${-res.sisa}` : formatNum(res.sisa)
                            ) : (
                              '-'
                            )}
                          </td>
                          <td className="border border-black p-1.5 text-right font-mono">
                            {it.h1 !== '' ? `${it.h1}` : '-'}
                          </td>
                          <td className="border border-black p-1.5"></td>
                        </tr>
                      );
                    })}
                  </React.Fragment>
                ))}
              </tbody>
            </table>

            {/* Kitchen Notes & Signatures */}
            {doc.notes && (
              <div className="mb-4 p-2 border border-neutral-300 rounded text-xs bg-neutral-50">
                <span className="font-bold">Catatan Produksi:</span> {doc.notes}
              </div>
            )}

            <div className="grid grid-cols-2 gap-8 pt-4 border-t border-neutral-400 text-center text-xs">
              <div>
                <p className="mb-12 text-neutral-600">Disiapkan Oleh (Tim Cook/Shift):</p>
                <div className="border-b border-black w-36 mx-auto"></div>
                <p className="mt-1 font-semibold">{doc.picName || '(..........................)'}</p>
              </div>
              <div>
                <p className="mb-12 text-neutral-600">Diverifikasi Oleh (Head Kitchen/Manager):</p>
                <div className="border-b border-black w-36 mx-auto"></div>
                <p className="mt-1 font-semibold">(..........................)</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
