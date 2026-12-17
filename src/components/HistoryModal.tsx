import React, { useState } from 'react';
import { X, Calendar, Trash2, ArrowRightCircle, RefreshCcw, FileSpreadsheet, Archive, Lock } from 'lucide-react';
import { SavedReportArchive, StockOpnameDoc } from '../types/inventory';
import { exportToCSV, formatIndonesianDate, formatNum } from '../utils/calculations';

interface HistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  archives: SavedReportArchive[];
  currentDoc: StockOpnameDoc;
  onRestoreArchive: (archive: SavedReportArchive) => void;
  onDeleteArchive: (id: string) => void;
  onResetToDefault: () => void;
  onShowToast: (msg: string) => void;
}

export const HistoryModal: React.FC<HistoryModalProps> = ({
  isOpen,
  onClose,
  archives,
  currentDoc,
  onRestoreArchive,
  onDeleteArchive,
  onResetToDefault,
  onShowToast,
}) => {
  const [targetDeleteArchive, setTargetDeleteArchive] = useState<SavedReportArchive | null>(null);
  const [passwordInput, setPasswordInput] = useState('');
  const [passwordError, setPasswordError] = useState('');

  if (!isOpen) return null;

  const handleDownloadCSV = () => {
    const csvContent = exportToCSV(currentDoc.categories, currentDoc);
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `Stok_Opname_${currentDoc.date || 'Laporan'}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    onShowToast('File CSV berhasil diunduh!');
  };

  const handleConfirmDelete = () => {
    if (passwordInput.trim().toLowerCase() !== 'deleted') {
      setPasswordError('Sandi salah! Sandinya adalah "deleted".');
      return;
    }

    if (targetDeleteArchive) {
      onDeleteArchive(targetDeleteArchive.id);
      onShowToast(`Arsip ${targetDeleteArchive.date} berhasil dihapus.`);
    }

    setTargetDeleteArchive(null);
    setPasswordInput('');
    setPasswordError('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="relative w-full max-w-3xl bg-white dark:bg-neutral-900 rounded-xl shadow-2xl border border-neutral-200 dark:border-neutral-800 flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-200 dark:border-neutral-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-amber-100 dark:bg-amber-950/80 text-amber-700 dark:text-amber-400 rounded-lg">
              <Archive className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-neutral-900 dark:text-neutral-100">
                Riwayat Arsip Harian
              </h3>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                Kelola arsip stok opname harian dan ekspor lembar kerja ke spreadsheet.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 rounded-lg transition-colors cursor-pointer"
            aria-label="Tutup"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6 overflow-y-auto flex-1">
          {/* Export to CSV Strip */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 bg-neutral-50 dark:bg-neutral-800/60 rounded-lg border border-neutral-200 dark:border-neutral-700">
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 rounded-md">
                <FileSpreadsheet className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-neutral-900 dark:text-neutral-100">
                  Ekspor Lembar Kerja ke Spreadsheet
                </div>
                <div className="text-[11px] text-neutral-500 dark:text-neutral-400">
                  Format .CSV yang kompatibel dengan Microsoft Excel dan Google Sheets
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleDownloadCSV}
              className="flex items-center justify-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-md text-xs font-bold transition-colors shadow-2xs shrink-0 cursor-pointer"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>Unduh CSV / Excel</span>
            </button>
          </div>

          {/* Archived Records List */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
                Arsip Tersimpan ({archives.length})
              </h4>
              <span className="text-xs text-neutral-400">
                Tersimpan otomatis di browser
              </span>
            </div>

            {archives.length === 0 ? (
              <div className="p-8 text-center bg-neutral-50 dark:bg-neutral-800/40 border border-dashed border-neutral-200 dark:border-neutral-800 rounded-lg text-xs text-neutral-500">
                Belum ada arsip harian yang disimpan. Klik tombol &quot;Simpan Arsip&quot; di bilah atas untuk menyimpan data hari ini.
              </div>
            ) : (
              <div className="space-y-2.5">
                {archives.map((arc) => (
                  <div
                    key={arc.id}
                    className="flex flex-wrap items-center justify-between gap-3 p-3.5 bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-200 dark:border-neutral-700/70 rounded-lg hover:border-neutral-300 dark:hover:border-neutral-600 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-neutral-200/80 dark:bg-neutral-700 text-neutral-700 dark:text-neutral-300 rounded">
                        <Calendar className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-sm font-bold text-neutral-900 dark:text-neutral-100">
                          {formatIndonesianDate(arc.date) || arc.date}
                        </div>
                        <div className="text-xs text-neutral-500 dark:text-neutral-400">
                          {arc.outlet || 'Cabang'} {arc.picName ? `• PIC: ${arc.picName}` : ''}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <div className="text-sm font-bold font-mono text-emerald-700 dark:text-emerald-400">
                          {formatNum(arc.totalPrep)} Qty Prepare
                        </div>
                        <div className="text-xs text-neutral-500">
                          {arc.itemsNeedingPrepCount} item dibuat
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 border-l border-neutral-300 dark:border-neutral-700 pl-3">
                        <button
                          type="button"
                          onClick={() => {
                            onRestoreArchive(arc);
                            onClose();
                          }}
                          className="flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 rounded transition-colors cursor-pointer"
                          title="Buka data arsip ini"
                        >
                          <ArrowRightCircle className="w-4 h-4" />
                          <span>Buka</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setTargetDeleteArchive(arc);
                            setPasswordInput('');
                            setPasswordError('');
                          }}
                          className="p-2 text-neutral-500 hover:text-red-600 dark:text-neutral-400 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/50 rounded-md transition-colors cursor-pointer"
                          title="Hapus rekaman ini (membutuhkan sandi)"
                          aria-label="Hapus rekaman ini"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Reset Template */}
          <div className="pt-4 border-t border-neutral-200 dark:border-neutral-800 flex items-center justify-between">
            <div>
              <div className="text-xs font-semibold text-neutral-800 dark:text-neutral-200">
                Template Default Warung
              </div>
              <div className="text-[11px] text-neutral-500">
                Kembalikan daftar item ke daftar awal (Soto, Sate &amp; Gorengan).
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                onResetToDefault();
                onClose();
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-neutral-600 dark:text-neutral-400 hover:text-red-600 border border-neutral-300 dark:border-neutral-700 hover:border-red-300 rounded-md transition-colors cursor-pointer"
            >
              <RefreshCcw className="w-3.5 h-3.5" />
              <span>Reset ke Contoh Bawaan</span>
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-neutral-50 dark:bg-neutral-800/50 border-t border-neutral-200 dark:border-neutral-800 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900 rounded-lg hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-colors cursor-pointer"
          >
            Tutup
          </button>
        </div>
      </div>

      {/* Password Confirmation Modal */}
      {targetDeleteArchive && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="relative w-full max-w-sm bg-white dark:bg-neutral-900 rounded-xl shadow-2xl border border-neutral-300 dark:border-neutral-700 p-5 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-red-100 dark:bg-red-950/80 rounded-lg text-red-600 dark:text-red-400">
                <Lock className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-neutral-900 dark:text-neutral-100">
                  Konfirmasi Sandi Hapus
                </h4>
                <p className="text-[11px] text-neutral-500">
                  Arsip: {formatIndonesianDate(targetDeleteArchive.date) || targetDeleteArchive.date}
                </p>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                Masukkan kata sandi untuk menghapus:
              </label>
              <input
                type="password"
                value={passwordInput}
                onChange={(e) => {
                  setPasswordInput(e.target.value);
                  setPasswordError('');
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    handleConfirmDelete();
                  }
                }}
                placeholder="Ketik kata sandi..."
                autoFocus
                className="w-full h-9 px-3 text-xs bg-neutral-50 dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 rounded-md text-neutral-900 dark:text-neutral-100 focus:outline-none focus:ring-2 focus:ring-red-600"
              />
              {passwordError && (
                <p className="text-[11px] font-semibold text-red-600 dark:text-red-400">
                  {passwordError}
                </p>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-neutral-200 dark:border-neutral-800">
              <button
                type="button"
                onClick={() => {
                  setTargetDeleteArchive(null);
                  setPasswordInput('');
                  setPasswordError('');
                }}
                className="px-3 py-1.5 text-xs font-semibold text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white cursor-pointer"
              >
                Batal
              </button>

              <button
                type="button"
                onClick={handleConfirmDelete}
                className="px-3.5 py-1.5 text-xs font-bold text-white bg-red-600 hover:bg-red-700 rounded-md shadow-xs transition-colors cursor-pointer"
              >
                Hapus Arsip
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
