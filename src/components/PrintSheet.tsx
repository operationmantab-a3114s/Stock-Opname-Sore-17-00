import React from 'react';
import { X, Printer, CheckSquare } from 'lucide-react';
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
  if (!isOpen) return null;

  const summary = calculateSummaries(doc.categories);
  const formattedDate = formatIndonesianDate(doc.date);

  const handleTriggerPrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs no-print">
      <div className="relative w-full max-w-4xl bg-white dark:bg-neutral-900 rounded-xl shadow-2xl border border-neutral-200 dark:border-neutral-800 flex flex-col max-h-[95vh]">
        {/* Modal Controls Bar */}
        <div className="flex items-center justify-between px-6 py-3 border-b border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-850">
          <div className="flex items-center gap-2">
            <CheckSquare className="w-5 h-5 text-neutral-700 dark:text-neutral-300" />
            <span className="font-bold text-sm text-neutral-900 dark:text-neutral-100">
              Pratinjau Lembar Checklist Dapur (Siap Cetak / Print)
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleTriggerPrint}
              className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-neutral-900 hover:bg-neutral-800 dark:bg-neutral-100 dark:text-neutral-900 rounded-md transition-colors"
            >
              <Printer className="w-4 h-4" />
              <span>Cetak Sekarang (Ctrl+P)</span>
            </button>

            <button
              onClick={onClose}
              className="p-1.5 text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 rounded-md"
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
                  <div className="font-bold">{doc.outlet || 'Warung Soto & Sate'}</div>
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
