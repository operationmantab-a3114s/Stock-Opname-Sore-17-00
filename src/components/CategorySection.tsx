import React, { useState } from 'react';
import { Plus, ChevronDown, ChevronRight, MoreVertical, Trash2, Edit2, UtensilsCrossed } from 'lucide-react';
import { Category, InventoryItem } from '../types/inventory';
import { SpreadsheetRow } from './SpreadsheetRow';
import { calculateSummaries, formatNum, uid } from '../utils/calculations';

interface CategorySectionProps {
  category: Category;
  cutoffTime: string;
  rowOffset: number;
  onUpdateCategoryName: (newName: string) => void;
  onDeleteCategory: () => void;
  onAddItem: (item: InventoryItem) => void;
  onUpdateItem: (itemId: string, updated: Partial<InventoryItem>) => void;
  onDeleteItem: (itemId: string) => void;
}

export const CategorySection: React.FC<CategorySectionProps> = ({
  category,
  cutoffTime,
  rowOffset,
  onUpdateCategoryName,
  onDeleteCategory,
  onAddItem,
  onUpdateItem,
  onDeleteItem,
}) => {
  const [isExpanded, setIsExpanded] = useState(true);
  const [isEditingName, setIsEditingName] = useState(false);
  const [editedName, setEditedName] = useState(category.name);
  const [showMenu, setShowMenu] = useState(false);

  // Compute category totals
  const summary = calculateSummaries([category]);
  const catSummary = summary.categorySummaries[0] || { totalPrep: 0, itemsNeedingPrep: 0, totalItems: 0, deficitItems: 0 };

  const handleAddNewItem = () => {
    const newItem: InventoryItem = {
      id: uid(),
      name: '',
      unit: category.defaultUnit || (category.name.toLowerCase().includes('soto') ? 'paket' : 'pack'),
      stok: '',
      closing: '',
      h1: '',
    };
    onAddItem(newItem);
    if (!isExpanded) setIsExpanded(true);
  };

  const handleSaveName = () => {
    if (editedName.trim()) {
      onUpdateCategoryName(editedName.trim());
    }
    setIsEditingName(false);
  };

  return (
    <section className="bg-white dark:bg-neutral-900 rounded-xl border border-neutral-200 dark:border-neutral-800 overflow-hidden shadow-xs transition-colors">
      {/* Category Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 bg-neutral-50 dark:bg-neutral-800/80 border-b border-neutral-200 dark:border-neutral-800">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-1 text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200 rounded transition-colors"
            aria-label={isExpanded ? 'Tutup kategori' : 'Buka kategori'}
          >
            {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
          </button>

          <UtensilsCrossed className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0" />

          {isEditingName ? (
            <div className="flex items-center gap-1.5">
              <input
                type="text"
                value={editedName}
                onChange={(e) => setEditedName(e.target.value)}
                onBlur={handleSaveName}
                onKeyDown={(e) => e.key === 'Enter' && handleSaveName()}
                autoFocus
                className="text-base font-bold text-neutral-900 dark:text-white bg-white dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 rounded px-2 py-0.5 focus:outline-none focus:ring-2 focus:ring-red-600"
              />
              <button
                type="button"
                onClick={handleSaveName}
                className="text-xs font-semibold px-2 py-1 bg-red-600 text-white rounded"
              >
                Simpan
              </button>
            </div>
          ) : (
            <div className="flex items-baseline gap-2">
              <h2
                onClick={() => setIsEditingName(true)}
                className="text-base sm:text-lg font-bold text-neutral-900 dark:text-neutral-100 cursor-pointer hover:underline decoration-dashed underline-offset-4"
                title="Klik untuk mengubah nama kategori"
              >
                {category.name}
              </h2>
              <span className="text-xs text-neutral-500 dark:text-neutral-400">
                ({category.items.length} item)
              </span>
            </div>
          )}
        </div>

        {/* Subtotal indicator & Category Actions */}
        <div className="flex items-center gap-3">
          <div className="text-xs text-neutral-600 dark:text-neutral-300">
            {catSummary.itemsNeedingPrep > 0 ? (
              <span className="font-medium">
                <b className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                  {catSummary.itemsNeedingPrep}
                </b>{' '}
                item perlu disiapkan · Total{' '}
                <b className="font-mono font-bold text-neutral-900 dark:text-neutral-100">
                  {formatNum(catSummary.totalPrep)}
                </b>
              </span>
            ) : (
              <span className="text-neutral-400 dark:text-neutral-500 italic">
                Belum ada yang perlu disiapkan
              </span>
            )}
          </div>

          {/* Quick Menu */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowMenu(!showMenu)}
              className="p-1 text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 rounded"
              aria-label="Menu kategori"
            >
              <MoreVertical className="w-4 h-4" />
            </button>

            {showMenu && (
              <div
                className="absolute right-0 top-full mt-1 z-30 bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-md shadow-lg py-1 w-44"
                onMouseLeave={() => setShowMenu(false)}
              >
                <button
                  type="button"
                  onClick={() => {
                    setIsEditingName(true);
                    setShowMenu(false);
                  }}
                  className="w-full flex items-center gap-2 px-3 py-1.5 text-xs text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-700"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                  <span>Ubah Nama</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onDeleteCategory();
                    setShowMenu(false);
                  }}
                  className="w-full flex items-center gap-2 px-3 py-1.5 text-xs text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Hapus Kategori</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Spreadsheet Content */}
      {isExpanded && (
        <div>
          {/* Desktop Table Header */}
          <div className="hidden md:grid grid-cols-[minmax(220px,2fr)_repeat(5,minmax(110px,1fr))_50px] bg-neutral-100/80 dark:bg-neutral-800/50 border-b border-neutral-200 dark:border-neutral-800 text-xs font-bold text-neutral-600 dark:text-neutral-400 select-none">
            <div className="px-3 py-2 text-left">Nama Item &amp; Satuan</div>
            <div className="px-2 py-2 text-right bg-[#FBE5D6]/90 dark:bg-[#4A3426]/70 text-[#7A5038] dark:text-[#EFC6A8]">
              Stok Jam {cutoffTime || '17.00'}
            </div>
            <div className="px-2 py-2 text-right bg-[#FBE5D6]/90 dark:bg-[#4A3426]/70 text-[#7A5038] dark:text-[#EFC6A8]">
              Kebutuhan Closing
            </div>
            <div className="px-3 py-2 text-right bg-[#E2EFDA]/90 dark:bg-[#1F3A26]/70 text-[#3D6B47] dark:text-[#B7D6A3]">
              Estimasi Sisa
            </div>
            <div className="px-2 py-2 text-right bg-[#FBE5D6]/90 dark:bg-[#4A3426]/70 text-[#7A5038] dark:text-[#EFC6A8]">
              Kebutuhan H+1
            </div>
            <div className="px-3 py-2 text-right bg-[#cce4bf] dark:bg-[#25462c] text-[#294c30] dark:text-[#B7D6A3]">
              Prepare H+1
            </div>
            <div className="px-2 py-2 text-center"></div>
          </div>

          {/* Item Rows */}
          {category.items.length === 0 ? (
            <div className="py-8 text-center text-xs text-neutral-400 dark:text-neutral-500">
              Belum ada item di kategori {category.name}. Klik tombol di bawah untuk menambah.
            </div>
          ) : (
            <div>
              {category.items.map((item, idx) => (
                <SpreadsheetRow
                  key={item.id}
                  item={item}
                  cutoffTime={cutoffTime}
                  rowIndex={rowOffset + idx}
                  onUpdate={(updated) => onUpdateItem(item.id, updated)}
                  onDelete={() => onDeleteItem(item.id)}
                />
              ))}
            </div>
          )}

          {/* Add Item Button */}
          <div className="p-3 bg-neutral-50/50 dark:bg-neutral-900/50 border-t border-neutral-100 dark:border-neutral-800">
            <button
              type="button"
              onClick={handleAddNewItem}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-neutral-700 dark:text-neutral-300 hover:text-red-700 dark:hover:text-red-400 bg-white dark:bg-neutral-800 hover:bg-neutral-100 dark:hover:bg-neutral-700 border border-dashed border-neutral-300 dark:border-neutral-700 rounded-md transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Tambah item {category.name.toLowerCase()}</span>
            </button>
          </div>
        </div>
      )}
    </section>
  );
};
