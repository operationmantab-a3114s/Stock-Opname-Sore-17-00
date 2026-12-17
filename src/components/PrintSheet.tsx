import React, { useRef, useState } from 'react';
import { X, Printer, CheckSquare, Download, Loader2 } from 'lucide-react';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { StockOpnameDoc } from '../types/inventory';
import { calculateItem, calculateSummaries, formatIndonesianDate, formatNum } from '../utils/calculations';

interface PrintSheetProps {
  isOpen: boolean;
  onClose: () => void;
  doc: StockOpnameDoc;
}

export const PrintSheet: React.FC<PrintSheetProps> = ({
  isOpen,
  onClose,
  doc,
}) => {
  const printRef = useRef<HTMLDivElement>(null);
  const [isExportingPDF, setIsExportingPDF] = useState(false);

  // Auto trigger download PDF when modal opens
  React.useEffect(() => {
    if (isOpen && printRef.current) {
      const timer = setTimeout(() => {
        handleDownloadPDF();
      }, 400);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const summary = calculateSummaries(doc.categories);
  const formattedDate = formatIndonesianDate(doc.date);

  const handleTriggerPrint = () => {
    const element = printRef.current;
    if (!element) {
      window.print();
      return;
    }
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      window.print();
      return;
    }
    printWindow.document.write(`
      <!doctype html>
      <html>
        <head>
          <title>Lembar Kerja Prepare Bahan Baku H+1</title>
          <style>
            body { font-family: 'Plus Jakarta Sans', sans-serif; padding: 20px; color: #000; }
            table { width: 100%; border-collapse: collapse; margin-bottom: 16px; }
            th, td { border: 1px solid #000; padding: 6px 8px; text-align: left; font-size: 12px; }
            th { background-color: #e5e5e5; }
            .text-right { text-align: right; }
            .text-center { text-align: center; }
            .font-bold { font-weight: bold; }
            .uppercase { text-transform: uppercase; }
            .border-b-2 { border-bottom: 2px solid #000; }
            .pb-3 { padding-bottom: 12px; }
            .mb-4 { margin-bottom: 16px; }
            .flex { display: flex; }
            .justify-between { justify-content: space-between; }
            .items-start { align-items: flex-start; }
            .grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
            .grid-cols-2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 32px; }
            .mt-3 { margin-top: 12px; }
            .pt-2 { padding-top: 8px; }
            .border-t { border-top: 1px solid #999; }
            .text-xs { font-size: 11px; }
            .text-neutral-500 { color: #666; }
            .p-2 { padding: 8px; }
            .bg-neutral-50 { background-color: #f9f9f9; }
            .border { border: 1px solid #ccc; }
            .rounded { border-radius: 4px; }
          </style>
        </head>
        <body>
          ${element.innerHTML}
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
      printWindow.close();
    }, 250);
  };

  const handleDownloadPDF = async () => {
    const element = printRef.current;
    if (!element) return;

    try {
      setIsExportingPDF(true);

      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff',
      });

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      });

      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      
      const imgWidth = pageWidth;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;

      if (imgHeight <= pageHeight) {
        pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);
      } else {
        // If content is slightly longer, fit it to one page or scale down
        const ratio = pageHeight / imgHeight;
        const scaledWidth = imgWidth * ratio;
        const scaledHeight = pageHeight;
        const xOffset = (pageWidth - scaledWidth) / 2;
        pdf.addImage(imgData, 'PNG', xOffset, 0, scaledWidth, scaledHeight);
      }

      const cleanDate = doc.date ? doc.date.replace(/[^\w-]/g, '_') : 'Checklist';
      pdf.save(`Checklist_Prepare_${cleanDate}.pdf`);
    } catch (error) {
      console.error('PDF export error:', error);
      window.print();
    } finally {
      setIsExportingPDF(false);
    }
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
          <div
            ref={printRef}
            className="max-w-[210mm] mx-auto bg-white text-black p-8 shadow-md rounded-xs border border-neutral-300 print-page text-[12px] leading-normal font-sans"
          >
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
                  <span className="font-bold">{formattedDate || doc.date || '-'}</span>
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
