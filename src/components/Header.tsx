import React from 'react';
import { Calendar, Store, User, Clock, Moon, Sun, ChefHat, HelpCircle } from 'lucide-react';
import { StockOpnameDoc } from '../types/inventory';

interface HeaderProps {
  doc: StockOpnameDoc;
  onChangeDoc: (updated: Partial<StockOpnameDoc>) => void;
  isDark: boolean;
  onToggleTheme: () => void;
  onOpenHelp: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  doc,
  onChangeDoc,
  isDark,
  onToggleTheme,
  onOpenHelp,
}) => {
  return (
    <header className="border-b border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5">
        {/* Top Tag & Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-red-700 text-white rounded text-xs font-bold tracking-wide uppercase">
            <ChefHat className="w-4 h-4" />
            <span>Manajemen Dapur &amp; Stok Opname</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onOpenHelp}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-neutral-600 dark:text-neutral-300 bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 rounded-md transition-colors"
              title="Lihat rumus dan panduan"
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span>Panduan Rumus</span>
            </button>

            <button
              onClick={onToggleTheme}
              aria-label={isDark ? 'Beralih ke mode terang' : 'Beralih ke mode gelap'}
              className="p-2 text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-md transition-colors"
              title={isDark ? 'Mode Terang' : 'Mode Gelap'}
            >
              {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Title & Metadata Inputs */}
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-5 pb-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100">
              Stok Opname &amp; Prepare Bahan Baku H+1
            </h1>
            <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400 mt-1">
              Hitung sisa stok sebelum closing dan jumlah bahan baku yang wajib disiapkan untuk esok hari secara akurat.
            </p>
          </div>

          {/* Form Meta Controls */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 bg-neutral-50 dark:bg-neutral-800/60 p-3 rounded-lg border border-neutral-200 dark:border-neutral-700/60">
            {/* Tanggal */}
            <div className="flex flex-col gap-1">
              <label htmlFor="tgl-input" className="text-xs font-semibold text-neutral-600 dark:text-neutral-400 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" />
                <span>Tanggal</span>
              </label>
              <input
                id="tgl-input"
                type="date"
                value={doc.date}
                onChange={(e) => onChangeDoc({ date: e.target.value })}
                className="h-9 px-2.5 text-sm bg-white dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 rounded text-neutral-900 dark:text-neutral-100 font-medium focus:ring-2 focus:ring-red-600 focus:outline-none"
              />
            </div>

            {/* Cutoff Waktu */}
            <div className="flex flex-col gap-1">
              <label htmlFor="cutoff-input" className="text-xs font-semibold text-neutral-600 dark:text-neutral-400 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                <span>Jam Stok Opname</span>
              </label>
              <input
                id="cutoff-input"
                type="text"
                placeholder="17:00"
                value={doc.cutoffTime}
                onChange={(e) => onChangeDoc({ cutoffTime: e.target.value })}
                className="h-9 px-2.5 text-sm bg-white dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 rounded text-neutral-900 dark:text-neutral-100 font-medium focus:ring-2 focus:ring-red-600 focus:outline-none"
              />
            </div>

            {/* Outlet */}
            <div className="flex flex-col gap-1">
              <label htmlFor="outlet-input" className="text-xs font-semibold text-neutral-600 dark:text-neutral-400 flex items-center gap-1">
                <Store className="w-3.5 h-3.5" />
                <span>Outlet / Cabang</span>
              </label>
              <input
                id="outlet-input"
                type="text"
                placeholder="cth: Solo Slamet Riyadi"
                value={doc.outlet}
                onChange={(e) => onChangeDoc({ outlet: e.target.value })}
                className="h-9 px-2.5 text-sm bg-white dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 rounded text-neutral-900 dark:text-neutral-100 font-medium focus:ring-2 focus:ring-red-600 focus:outline-none"
              />
            </div>

            {/* PIC */}
            <div className="flex flex-col gap-1">
              <label htmlFor="pic-input" className="text-xs font-semibold text-neutral-600 dark:text-neutral-400 flex items-center gap-1">
                <User className="w-3.5 h-3.5" />
                <span>PIC / Shift</span>
              </label>
              <input
                id="pic-input"
                type="text"
                placeholder="cth: Shift Sore"
                value={doc.picName}
                onChange={(e) => onChangeDoc({ picName: e.target.value })}
                className="h-9 px-2.5 text-sm bg-white dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 rounded text-neutral-900 dark:text-neutral-100 font-medium focus:ring-2 focus:ring-red-600 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Legend & Formula Guide Bar */}
        <div className="pt-3 border-t border-neutral-100 dark:border-neutral-800 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-neutral-600 dark:text-neutral-400">
          <div className="flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded bg-[#FBE5D6] dark:bg-[#4A3426] border border-[#EFC6A8] dark:border-[#7A5038] inline-block shrink-0" />
            <span className="font-medium text-neutral-800 dark:text-neutral-200">Isi manual</span>
            <span className="text-neutral-400 dark:text-neutral-500">(Stok &amp; Kebutuhan)</span>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded bg-[#E2EFDA] dark:bg-[#1F3A26] border border-[#B7D6A3] dark:border-[#3D6B47] inline-block shrink-0" />
            <span className="font-medium text-neutral-800 dark:text-neutral-200">Dihitung otomatis</span>
            <span className="text-neutral-400 dark:text-neutral-500">(Sisa &amp; Prepare)</span>
          </div>

          <div className="hidden md:flex items-center gap-1.5 text-neutral-500 dark:text-neutral-400">
            <span>•</span>
            <span>Estimasi sisa = Stok Jam {doc.cutoffTime || '17.00'} − Kebutuhan Closing</span>
          </div>

          <div className="hidden md:flex items-center gap-1.5 text-neutral-500 dark:text-neutral-400">
            <span>•</span>
            <span>Prepare H+1 = Kebutuhan H+1 − Estimasi sisa (min. 0)</span>
          </div>
        </div>
      </div>
    </header>
  );
};
