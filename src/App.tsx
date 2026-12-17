/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Plus, FolderPlus, ArrowUp } from 'lucide-react';
import { Category, InventoryItem, SavedReportArchive, StockOpnameDoc } from './types/inventory';
import {
  calculateItem,
  calculateSummaries,
  generateSeedData,
  STORAGE_KEY,
  ARCHIVE_KEY,
  SETTINGS_KEY,
  uid,
} from './utils/calculations';
import { Header } from './components/Header';
import { SummaryStickyBar } from './components/SummaryStickyBar';
import { CategorySection } from './components/CategorySection';
import { WhatsAppModal } from './components/WhatsAppModal';
import { HistoryModal } from './components/HistoryModal';
import { PrintSheet } from './components/PrintSheet';
import { HelpModal } from './components/HelpModal';
import { Toast, ToastData } from './components/Toast';

export default function App() {
  // 1. Theme State
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(SETTINGS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (typeof parsed.isDark === 'boolean') return parsed.isDark;
      }
    } catch {}
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify({ isDark }));
    } catch {}
  }, [isDark]);

  // 2. Document State
  const [doc, setDoc] = useState<StockOpnameDoc>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && Array.isArray(parsed.categories)) {
          return parsed;
        }
      }
    } catch {}
    return generateSeedData();
  });

  // Save doc to localStorage on changes
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(doc));
    } catch (e) {
      console.error('Failed to save to localStorage', e);
    }
  }, [doc]);

  // 3. Archives State
  const [archives, setArchives] = useState<SavedReportArchive[]>(() => {
    try {
      const saved = localStorage.getItem(ARCHIVE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {}
    return [];
  });

  const saveArchives = (updated: SavedReportArchive[]) => {
    setArchives(updated);
    try {
      localStorage.setItem(ARCHIVE_KEY, JSON.stringify(updated));
    } catch {}
  };

  // 4. UI Filters & Search
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<'all' | 'prepOnly' | 'deficitOnly'>('all');
  const [toast, setToast] = useState<ToastData | null>(null);

  // 5. Modals State
  const [isWhatsAppOpen, setIsWhatsAppOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isPrintOpen, setIsPrintOpen] = useState(false);
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [isAddCatModalOpen, setIsAddCatModalOpen] = useState(false);
  const [newCatName, setNewCatName] = useState('');

  // Undo Snapshot Ref
  const undoRef = useRef<StockOpnameDoc | null>(null);

  const showToast = (message: string, onUndo?: () => void) => {
    setToast({
      id: String(Date.now()),
      message,
      onUndo,
      undoLabel: onUndo ? 'Batalkan' : undefined,
    });
  };

  // Document meta changer
  const handleDocChange = (updated: Partial<StockOpnameDoc>) => {
    setDoc((prev) => ({ ...prev, ...updated }));
  };

  // Category Actions
  const handleAddCategory = () => {
    if (!newCatName.trim()) return;
    const newCategory: Category = {
      id: uid(),
      name: newCatName.trim(),
      defaultUnit: 'porsi',
      items: [],
    };
    undoRef.current = JSON.parse(JSON.stringify(doc));
    setDoc((prev) => ({
      ...prev,
      categories: [...prev.categories, newCategory],
    }));
    setNewCatName('');
    setIsAddCatModalOpen(false);
    showToast(`Kategori "${newCategory.name}" ditambahkan`);
  };

  const handleUpdateCategoryName = (catId: string, newName: string) => {
    setDoc((prev) => ({
      ...prev,
      categories: prev.categories.map((c) => (c.id === catId ? { ...c, name: newName } : c)),
    }));
  };

  const handleDeleteCategory = (catId: string) => {
    const target = doc.categories.find((c) => c.id === catId);
    if (!target) return;
    const snap = JSON.parse(JSON.stringify(doc));
    setDoc((prev) => ({
      ...prev,
      categories: prev.categories.filter((c) => c.id !== catId),
    }));
    showToast(`Kategori "${target.name}" dihapus`, () => {
      setDoc(snap);
    });
  };

  // Item Actions
  const handleAddItem = (catId: string, item: InventoryItem) => {
    setDoc((prev) => ({
      ...prev,
      categories: prev.categories.map((c) =>
        c.id === catId ? { ...c, items: [...c.items, item] } : c
      ),
    }));
  };

  const handleUpdateItem = (catId: string, itemId: string, updated: Partial<InventoryItem>) => {
    setDoc((prev) => ({
      ...prev,
      categories: prev.categories.map((c) => {
        if (c.id !== catId) return c;
        return {
          ...c,
          items: c.items.map((it) => (it.id === itemId ? { ...it, ...updated } : it)),
        };
      }),
    }));
  };

  const handleDeleteItem = (catId: string, itemId: string) => {
    const targetCat = doc.categories.find((c) => c.id === catId);
    const targetItem = targetCat?.items.find((it) => it.id === itemId);
    const snap = JSON.parse(JSON.stringify(doc));

    setDoc((prev) => ({
      ...prev,
      categories: prev.categories.map((c) => {
        if (c.id !== catId) return c;
        return {
          ...c,
          items: c.items.filter((it) => it.id !== itemId),
        };
      }),
    }));

    showToast(`"${targetItem?.name || 'Item'}" dihapus`, () => {
      setDoc(snap);
    });
  };

  // Reset all numbers
  const handleResetNumbers = () => {
    const snap = JSON.parse(JSON.stringify(doc));
    setDoc((prev) => ({
      ...prev,
      categories: prev.categories.map((c) => ({
        ...c,
        items: c.items.map((it) => ({
          ...it,
          stok: '',
          closing: '',
          h1: '',
        })),
      })),
    }));
    showToast('Semua angka isian telah dikosongkan', () => {
      setDoc(snap);
    });
  };

  // Save current document to archive
  const handleSaveToHistory = () => {
    const summary = calculateSummaries(doc.categories);
    const newArchive: SavedReportArchive = {
      id: `arc_${Date.now()}`,
      savedAt: new Date().toISOString(),
      date: doc.date,
      outlet: doc.outlet,
      picName: doc.picName,
      totalPrep: summary.totalPrep,
      itemsNeedingPrepCount: summary.itemsNeedingPrep,
      data: JSON.parse(JSON.stringify(doc)),
    };

    saveArchives([newArchive, ...archives]);
    showToast('Laporan berhasil disimpan ke arsip riwayat!');
  };

  const handleRestoreArchive = (archive: SavedReportArchive) => {
    setDoc(JSON.parse(JSON.stringify(archive.data)));
    showToast(`Data tanggal ${archive.date} berhasil dimuat.`);
  };

  const handleDeleteArchive = (id: string) => {
    const target = archives.find((a) => a.id === id);
    const prevArchives = [...archives];
    const updated = archives.filter((a) => a.id !== id);
    saveArchives(updated);
    showToast(`Arsip ${target?.date || ''} berhasil dihapus.`, () => {
      saveArchives(prevArchives);
    });
  };

  const handleResetToDefault = () => {
    const prevDoc = JSON.parse(JSON.stringify(doc));
    setDoc(generateSeedData());
    showToast('Kembali ke template default.', () => {
      setDoc(prevDoc);
    });
  };

  // Summary calculations
  const summary = useMemo(() => calculateSummaries(doc.categories), [doc.categories]);

  // Filtered categories for display
  const displayCategories = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return doc.categories
      .map((cat) => {
        const filteredItems = cat.items.filter((it) => {
          // 1. Search Query Check
          if (query && !it.name.toLowerCase().includes(query)) {
            return false;
          }

          // 2. Active Filter Check
          if (activeFilter === 'prepOnly') {
            const res = calculateItem(it);
            return res.prep !== null && res.prep > 0;
          }
          if (activeFilter === 'deficitOnly') {
            const res = calculateItem(it);
            return res.isDeficit;
          }

          return true;
        });

        return {
          ...cat,
          items: filteredItems,
        };
      })
      .filter((cat) => {
        // If there is an active filter or search, hide empty categories
        if (searchQuery || activeFilter !== 'all') {
          return cat.items.length > 0;
        }
        return true;
      });
  }, [doc.categories, searchQuery, activeFilter]);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-neutral-100 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100 transition-colors flex flex-col font-sans">
      {/* 1. Header with Metadata Inputs */}
      <Header
        doc={doc}
        onChangeDoc={handleDocChange}
        isDark={isDark}
        onToggleTheme={() => setIsDark(!isDark)}
        onOpenHelp={() => setIsHelpOpen(true)}
      />

      {/* 2. Sticky Summary & Actions Bar */}
      <SummaryStickyBar
        summary={summary}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        activeFilter={activeFilter}
        onFilterChange={setActiveFilter}
        onOpenWhatsApp={() => setIsWhatsAppOpen(true)}
        onResetNumbers={handleResetNumbers}
        onPrint={() => setIsPrintOpen(true)}
        onOpenHistory={() => setIsHistoryOpen(true)}
        onSaveToHistory={handleSaveToHistory}
      />

      {/* 3. Main Spreadsheet Workspace */}
      <main className="max-w-7xl mx-auto w-full px-4 sm:px-6 py-6 flex-1 space-y-6">
        {/* Notes banner if any */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 bg-white dark:bg-neutral-900 rounded-lg border border-neutral-200 dark:border-neutral-800 text-xs">
          <div className="flex items-center gap-2 text-neutral-600 dark:text-neutral-400">
            <span className="font-semibold text-neutral-800 dark:text-neutral-200">Catatan Khusus Produksi:</span>
            <input
              type="text"
              placeholder="Tambahkan catatan khusus untuk tim kitchen / shift..."
              value={doc.notes || ''}
              onChange={(e) => handleDocChange({ notes: e.target.value })}
              className="flex-1 bg-transparent border-0 focus:outline-none focus:ring-1 focus:ring-neutral-400 rounded px-1.5 py-0.5 text-neutral-900 dark:text-neutral-100"
            />
          </div>
          <span className="text-[11px] text-neutral-400 shrink-0">
            Data tersimpan otomatis di browser ini
          </span>
        </div>

        {/* Category Sections */}
        {displayCategories.length === 0 ? (
          <div className="py-16 text-center bg-white dark:bg-neutral-900 rounded-xl border border-neutral-200 dark:border-neutral-800 p-8 space-y-3">
            <p className="text-sm font-semibold text-neutral-700 dark:text-neutral-300">
              Tidak ada item yang cocok dengan pencarian atau filter saat ini.
            </p>
            <div className="flex justify-center gap-2">
              <button
                onClick={() => {
                  setSearchQuery('');
                  setActiveFilter('all');
                }}
                className="px-3.5 py-1.5 text-xs font-semibold bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900 rounded-md"
              >
                Reset Filter &amp; Pencarian
              </button>
            </div>
          </div>
        ) : (
          displayCategories.map((cat) => (
            <CategorySection
              key={cat.id}
              category={cat}
              cutoffTime={doc.cutoffTime}
              onUpdateCategoryName={(newName) => handleUpdateCategoryName(cat.id, newName)}
              onDeleteCategory={() => handleDeleteCategory(cat.id)}
              onAddItem={(item) => handleAddItem(cat.id, item)}
              onUpdateItem={(itemId, updated) => handleUpdateItem(cat.id, itemId, updated)}
              onDeleteItem={(itemId) => handleDeleteItem(cat.id, itemId)}
            />
          ))
        )}

        {/* Add New Category Button */}
        <div className="pt-2">
          {isAddCatModalOpen ? (
            <div className="p-4 bg-white dark:bg-neutral-900 rounded-xl border border-neutral-300 dark:border-neutral-700 max-w-md space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-700 dark:text-neutral-300">
                Tambah Kategori Baru
              </h4>
              <input
                type="text"
                placeholder="cth: Minuman, Bumbu & Kuah, Daging Mentah..."
                value={newCatName}
                onChange={(e) => setNewCatName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAddCategory()}
                autoFocus
                className="w-full h-9 px-3 text-xs bg-neutral-50 dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 rounded-md focus:outline-none focus:ring-2 focus:ring-red-600"
              />
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleAddCategory}
                  className="px-4 py-2 text-xs font-bold text-white bg-red-700 hover:bg-red-800 rounded-md"
                >
                  Simpan Kategori
                </button>
                <button
                  type="button"
                  onClick={() => setIsAddCatModalOpen(false)}
                  className="px-3 py-2 text-xs font-medium text-neutral-600 dark:text-neutral-400 hover:text-neutral-900"
                >
                  Batal
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setIsAddCatModalOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-bold text-neutral-700 dark:text-neutral-300 hover:text-red-700 dark:hover:text-red-400 bg-white dark:bg-neutral-900 hover:bg-neutral-50 dark:hover:bg-neutral-800 border border-dashed border-neutral-300 dark:border-neutral-700 rounded-lg shadow-xs transition-colors"
            >
              <FolderPlus className="w-4 h-4" />
              <span>+ Tambah Kategori Baru</span>
            </button>
          )}
        </div>
      </main>

      {/* 4. Footer */}
      <footer className="border-t border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 py-6 text-xs text-neutral-500 dark:text-neutral-400 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold text-neutral-800 dark:text-neutral-200">
              Stok Opname &amp; Prepare H+1
            </span>
            <span>·</span>
            <span>Kalkulator Kebutuhan Produksi Dapur</span>
            <span>·</span>
            <span>Formula Akurat &amp; Auto Save</span>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsHelpOpen(true)}
              className="hover:underline text-neutral-600 dark:text-neutral-300"
            >
              Panduan Rumus
            </button>
            <span>·</span>
            <button
              onClick={() => setIsPrintOpen(true)}
              className="hover:underline text-neutral-600 dark:text-neutral-300"
            >
              Cetak Form
            </button>
            <span>·</span>
            <button
              onClick={scrollToTop}
              className="p-1 hover:text-neutral-900 dark:hover:text-white"
              title="Kembali ke atas"
            >
              <ArrowUp className="w-4 h-4" />
            </button>
          </div>
        </div>
      </footer>

      {/* 5. Modals & Dialogs */}
      <WhatsAppModal
        isOpen={isWhatsAppOpen}
        onClose={() => setIsWhatsAppOpen(false)}
        doc={doc}
        onShowToast={(msg) => showToast(msg)}
      />

      <HistoryModal
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        archives={archives}
        currentDoc={doc}
        onRestoreArchive={handleRestoreArchive}
        onDeleteArchive={handleDeleteArchive}
        onResetToDefault={handleResetToDefault}
        onShowToast={(msg) => showToast(msg)}
      />

      <PrintSheet
        isOpen={isPrintOpen}
        onClose={() => setIsPrintOpen(false)}
        doc={doc}
      />

      <HelpModal
        isOpen={isHelpOpen}
        onClose={() => setIsHelpOpen(false)}
      />

      {/* 6. Toast Notification */}
      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
