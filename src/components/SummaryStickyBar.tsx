import React from 'react';
import { Send, RotateCcw, Printer, History, AlertTriangle, Sparkles, Filter, Search } from 'lucide-react';
import { OverallSummary } from '../types/inventory';
import { formatNum } from '../utils/calculations';

interface SummaryStickyBarProps {
  summary: OverallSummary;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  activeFilter: 'all' | 'prepOnly' | 'deficitOnly';
  onFilterChange: (f: 'all' | 'prepOnly' | 'deficitOnly') => void;
  onOpenWhatsApp: () => void;
  onResetNumbers: () => void;
  onPrint: () => void;
  onOpenHistory: () => void;
  onSaveToHistory: () => void;
}

export const SummaryStickyBar: React.FC<SummaryStickyBarProps> = ({
  summary,
  searchQuery,
  onSearchChange,
  activeFilter,
  onFilterChange,
  onOpenWhatsApp,
  onResetNumbers,
  onPrint,
  onOpenHistory,
  onSaveToHistory,
}) => {
  return (
    <div className="sticky top-0 z-20 bg-neutral-100/95 dark:bg-neutral-900/95 backdrop-blur-md border-b border-neutral-300 dark:border-neutral-800 shadow-sm transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* Metrics summary cluster */}
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            {/* Grand Total */}
            <div className="flex items-baseline gap-2">
              <span className="text-2xl sm:text-3xl font-extrabold tracking-tight text-neutral-900 dark:text-neutral-50 font-mono tabular-nums leading-none">
                {formatNum(summary.totalPrep)}
              </span>
              <div className="flex flex-col">
                <span className="text-xs font-bold uppercase tracking-wider text-neutral-800 dark:text-neutral-200 leading-none">
                  Total Prepare H+1
                </span>
                <span className="text-[11px] text-neutral-500 dark:text-neutral-400">
                  {summary.itemsNeedingPrep} dari {summary.totalItems} item perlu dibuat
                </span>
              </div>
            </div>

            {/* Category breakdown chips */}
            <div className="hidden sm:flex items-center gap-3 border-l border-neutral-300 dark:border-neutral-700 pl-4 py-0.5 text-xs">
              {summary.categorySummaries.map((cat) => (
                <div key={cat.categoryId} className="flex flex-col">
                  <span className="font-semibold text-neutral-900 dark:text-neutral-100 font-mono tabular-nums">
                    {formatNum(cat.totalPrep)}
                  </span>
                  <span className="text-[11px] text-neutral-500 dark:text-neutral-400 truncate max-w-[90px]">
                    {cat.categoryName}
                  </span>
                </div>
              ))}
            </div>

            {/* Deficit warning tag if any */}
            {summary.totalDeficitItems > 0 && (
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-red-100 dark:bg-red-950/60 border border-red-300 dark:border-red-800 rounded text-red-800 dark:text-red-300 text-xs font-semibold">
                <AlertTriangle className="w-3.5 h-3.5 text-red-600 dark:text-red-400 shrink-0" />
                <span>{summary.totalDeficitItems} Defisit Closing</span>
              </div>
            )}
          </div>

          {/* Action buttons */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={onOpenWhatsApp}
              className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-600 dark:hover:bg-emerald-500 rounded-md shadow-sm transition-colors whitespace-nowrap"
              title="Kirim atau salin laporan ke WhatsApp"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Laporan WhatsApp</span>
            </button>

            <button
              onClick={onPrint}
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-neutral-700 dark:text-neutral-200 bg-white dark:bg-neutral-800 hover:bg-neutral-50 dark:hover:bg-neutral-700 border border-neutral-300 dark:border-neutral-700 rounded-md transition-colors whitespace-nowrap"
              title="Cetak lembar checklist untuk tim dapur"
            >
              <Printer className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Cetak Checklist</span>
              <span className="sm:hidden">Cetak</span>
            </button>

            <button
              onClick={onSaveToHistory}
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-neutral-700 dark:text-neutral-200 bg-white dark:bg-neutral-800 hover:bg-neutral-50 dark:hover:bg-neutral-700 border border-neutral-300 dark:border-neutral-700 rounded-md transition-colors whitespace-nowrap"
              title="Simpan arsip hari ini ke riwayat"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span className="hidden sm:inline">Simpan Arsip</span>
              <span className="sm:hidden">Simpan</span>
            </button>

            <button
              onClick={onOpenHistory}
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-neutral-700 dark:text-neutral-200 bg-white dark:bg-neutral-800 hover:bg-neutral-50 dark:hover:bg-neutral-700 border border-neutral-300 dark:border-neutral-700 rounded-md transition-colors whitespace-nowrap"
              title="Lihat riwayat hari sebelumnya dan cadangan"
            >
              <History className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Riwayat</span>
            </button>

            <button
              onClick={onResetNumbers}
              className="flex items-center gap-1 px-2.5 py-2 text-xs font-medium text-neutral-500 hover:text-red-700 dark:text-neutral-400 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 rounded-md transition-colors whitespace-nowrap"
              title="Kosongkan angka isian (bisa dibatalkan via Undo)"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden lg:inline">Kosongkan Angka</span>
            </button>
          </div>
        </div>

        {/* Filter and Search Secondary Strip */}
        <div className="mt-2 pt-2 border-t border-neutral-200/80 dark:border-neutral-800 flex flex-wrap items-center justify-between gap-2">
          {/* Quick Filter tabs */}
          <div className="flex items-center gap-1 p-0.5 bg-neutral-200/70 dark:bg-neutral-800/80 rounded-lg text-xs font-medium">
            <button
              onClick={() => onFilterChange('all')}
              className={`px-3 py-1 rounded-md transition-colors whitespace-nowrap ${
                activeFilter === 'all'
                  ? 'bg-white dark:bg-neutral-700 text-neutral-900 dark:text-white shadow-xs font-semibold'
                  : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900'
              }`}
            >
              Semua ({summary.totalItems})
            </button>
            <button
              onClick={() => onFilterChange('prepOnly')}
              className={`px-3 py-1 rounded-md transition-colors whitespace-nowrap flex items-center gap-1.5 ${
                activeFilter === 'prepOnly'
                  ? 'bg-white dark:bg-neutral-700 text-emerald-700 dark:text-emerald-400 shadow-xs font-semibold'
                  : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900'
              }`}
            >
              <span>Perlu Prepare</span>
              <span className="font-mono text-[11px] px-1 bg-emerald-100 dark:bg-emerald-950/60 rounded">
                {summary.itemsNeedingPrep}
              </span>
            </button>
            <button
              onClick={() => onFilterChange('deficitOnly')}
              className={`px-3 py-1 rounded-md transition-colors whitespace-nowrap flex items-center gap-1.5 ${
                activeFilter === 'deficitOnly'
                  ? 'bg-white dark:bg-neutral-700 text-red-700 dark:text-red-400 shadow-xs font-semibold'
                  : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900'
              }`}
            >
              <span>Defisit Closing</span>
              <span className="font-mono text-[11px] px-1 bg-red-100 dark:bg-red-950/60 rounded">
                {summary.totalDeficitItems}
              </span>
            </button>
          </div>

          {/* Search box */}
          <div className="relative flex-1 max-w-xs">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-neutral-400" />
            <input
              type="text"
              placeholder="Cari item soto, sate, gorengan..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full h-8 pl-8 pr-3 text-xs bg-white dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 rounded-md text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 focus:outline-none focus:ring-1 focus:ring-neutral-400"
            />
            {searchQuery && (
              <button
                onClick={() => onSearchChange('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200"
              >
                ×
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
