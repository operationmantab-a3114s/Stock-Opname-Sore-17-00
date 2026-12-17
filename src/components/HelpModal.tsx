import React from 'react';
import { X, HelpCircle, CheckCircle2, AlertTriangle, Calculator } from 'lucide-react';

interface HelpModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const HelpModal: React.FC<HelpModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="relative w-full max-w-xl bg-white dark:bg-neutral-900 rounded-xl shadow-2xl border border-neutral-200 dark:border-neutral-800 flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-200 dark:border-neutral-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-blue-100 dark:bg-blue-950/80 text-blue-600 dark:text-blue-400 rounded-lg">
              <Calculator className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-neutral-900 dark:text-neutral-100">
                Panduan Rumus &amp; Cara Kerja
              </h3>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                Memahami logika perhitungan sisa stok dan target prepare dapur.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5 overflow-y-auto flex-1 text-xs sm:text-sm text-neutral-700 dark:text-neutral-300">
          {/* Rumus 1: Sisa Stok */}
          <div className="p-4 rounded-lg bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-200 dark:border-neutral-700 space-y-2">
            <div className="flex items-center gap-2 font-bold text-neutral-900 dark:text-white">
              <span className="w-5 h-5 rounded-full bg-amber-500 text-white flex items-center justify-center text-xs">1</span>
              <span>Rumus Estimasi Sisa Stok Closing</span>
            </div>
            <div className="p-2.5 bg-white dark:bg-neutral-900 font-mono text-xs rounded border border-neutral-200 dark:border-neutral-800 text-amber-700 dark:text-amber-400">
              Estimasi Sisa = Stok Jam 17:00 − Kebutuhan Sampai Closing
            </div>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed">
              Jika hasilnya positif, maka stok akan tersisa saat toko tutup malam ini. Jika negatif, sistem otomatis menandai <b className="text-red-600 dark:text-red-400">Defisit</b> karena stok tidak mencukupi hingga jam tutup.
            </p>
          </div>

          {/* Rumus 2: Prepare H+1 */}
          <div className="p-4 rounded-lg bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-200 dark:border-neutral-700 space-y-2">
            <div className="flex items-center gap-2 font-bold text-neutral-900 dark:text-white">
              <span className="w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center text-xs">2</span>
              <span>Rumus Prepare Bahan Baku H+1</span>
            </div>
            <div className="p-2.5 bg-white dark:bg-neutral-900 font-mono text-xs rounded border border-neutral-200 dark:border-neutral-800 text-emerald-700 dark:text-emerald-400">
              Prepare H+1 = Kebutuhan H+1 − Estimasi Sisa (minimal 0)
            </div>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed">
              Jumlah bahan baku mentah yang harus dimasak atau disiapkan oleh tim dapur malam ini atau subuh besok untuk memenuhi kuota penjualan esok hari.
            </p>
          </div>

          {/* Contoh Nyata */}
          <div className="space-y-2">
            <h4 className="font-bold text-neutral-900 dark:text-neutral-100 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Contoh Kasus Riil di Dapur</span>
            </h4>
            <div className="p-3 bg-neutral-50 dark:bg-neutral-800/40 rounded-lg border border-neutral-200 dark:border-neutral-700 space-y-1.5 text-xs">
              <div>
                <b>Contoh 1 (Soto Ayam):</b>
              </div>
              <ul className="list-disc list-inside space-y-1 text-neutral-600 dark:text-neutral-300">
                <li>Stok jam 17:00 = <b>4 porsi</b></li>
                <li>Perkiraan habis s/d closing = <b>2 porsi</b></li>
                <li>Estimasi sisa stok malam ini = <b>2 porsi</b></li>
                <li>Target kuota penjualan besok (H+1) = <b>14 porsi</b></li>
                <li>👉 <b>Prepare H+1:</b> 14 − 2 = <b className="text-emerald-600 dark:text-emerald-400">12 porsi</b></li>
              </ul>
            </div>
          </div>

          {/* Warna Indikator */}
          <div className="space-y-2 pt-2 border-t border-neutral-200 dark:border-neutral-800">
            <h4 className="font-bold text-neutral-900 dark:text-neutral-100">Arti Kode Warna Sel:</h4>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="p-2.5 rounded bg-[#FBE5D6] dark:bg-[#4A3426] border border-[#EFC6A8] dark:border-[#7A5038] text-neutral-900 dark:text-neutral-100 font-medium">
                <b>Sel Oranye Muda:</b> Wajib diisi manual oleh staf dapur (Stok &amp; Kebutuhan).
              </div>
              <div className="p-2.5 rounded bg-[#E2EFDA] dark:bg-[#1F3A26] border border-[#B7D6A3] dark:border-[#3D6B47] text-neutral-900 dark:text-neutral-100 font-medium">
                <b>Sel Hijau Muda:</b> Dihitung otomatis oleh aplikasi (tidak perlu diisi).
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-neutral-50 dark:bg-neutral-800/50 border-t border-neutral-200 dark:border-neutral-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900 rounded-lg hover:bg-neutral-800"
          >
            Mengerti
          </button>
        </div>
      </div>
    </div>
  );
};
