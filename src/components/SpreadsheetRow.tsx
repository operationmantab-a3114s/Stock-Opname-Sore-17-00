import React, { useState } from 'react';
import { Trash2, AlertCircle, Check, ChevronDown } from 'lucide-react';
import { InventoryItem, UnitType } from '../types/inventory';
import { calculateItem, formatNum, parseNum } from '../utils/calculations';
import { handleCellKeyDown } from '../utils/navigation';

const COMMON_UNITS: UnitType[] = ['pack', 'paket', 'porsi', 'tusuk', 'biji', 'potong', 'kg', 'gram', 'bungkus'];

interface SpreadsheetRowProps {
  item: InventoryItem;
  cutoffTime: string;
  rowIndex: number;
  onUpdate: (updated: Partial<InventoryItem>) => void;
  onDelete: () => void;
}

export const SpreadsheetRow: React.FC<SpreadsheetRowProps> = ({
  item,
  cutoffTime,
  rowIndex,
  onUpdate,
  onDelete,
}) => {
  const [showUnitMenu, setShowUnitMenu] = useState(false);
  const result = calculateItem(item);

  const stepValue = (field: 'stok' | 'closing' | 'h1', delta: number) => {
    const current = parseNum(item[field]) ?? 0;
    const next = Math.max(0, current + delta);
    onUpdate({ [field]: next === 0 ? '0' : String(next) });
  };

  return (
    <div className="group border-b border-neutral-200 dark:border-neutral-800 transition-colors hover:bg-neutral-50/50 dark:hover:bg-neutral-800/40">
      {/* DESKTOP ROW (md and up) */}
      <div className="hidden md:grid grid-cols-[minmax(220px,2fr)_repeat(5,minmax(110px,1fr))_50px] items-stretch min-h-[46px]">
        {/* Col 1: Item Name & Unit (Col 0 in keyboard navigation) */}
        <div className="flex items-center gap-2 px-3 py-1.5 border-r border-neutral-200 dark:border-neutral-800">
          <input
            type="text"
            data-sheet-type="desktop-cell"
            data-row={rowIndex}
            data-col={0}
            value={item.name}
            onChange={(e) => onUpdate({ name: e.target.value })}
            onKeyDown={(e) => handleCellKeyDown(e, rowIndex, 0, false)}
            placeholder="Nama item..."
            className="flex-1 min-w-0 font-medium text-sm text-neutral-900 dark:text-neutral-100 bg-transparent border-0 focus:outline-none focus:ring-1 focus:ring-neutral-400 rounded px-1.5 py-1"
          />

          {/* Unit selector badge */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowUnitMenu(!showUnitMenu)}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-neutral-600 dark:text-neutral-300 bg-neutral-200/70 dark:bg-neutral-700/80 hover:bg-neutral-300 dark:hover:bg-neutral-600 px-2 py-0.5 rounded transition-colors"
              title="Ganti satuan"
            >
              <span>{item.unit || 'satuan'}</span>
              <ChevronDown className="w-3 h-3 opacity-60" />
            </button>

            {showUnitMenu && (
              <div
                className="absolute right-0 top-full mt-1 z-30 bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-md shadow-lg py-1 w-28"
                onMouseLeave={() => setShowUnitMenu(false)}
              >
                {COMMON_UNITS.map((u) => (
                  <button
                    key={u}
                    type="button"
                    onClick={() => {
                      onUpdate({ unit: u });
                      setShowUnitMenu(false);
                    }}
                    className={`w-full text-left px-3 py-1 text-xs hover:bg-neutral-100 dark:hover:bg-neutral-700 ${
                      item.unit === u ? 'font-bold text-red-600 dark:text-red-400' : 'text-neutral-700 dark:text-neutral-300'
                    }`}
                  >
                    {u}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Col 2: Stok 17:00 (Manual Input - Warm Orange, Col 1 in keyboard navigation) */}
        <div className="relative flex items-center bg-[#FBE5D6]/70 dark:bg-[#4A3426]/50 border-r border-neutral-200 dark:border-neutral-800 px-2">
          <input
            type="number"
            inputMode="numeric"
            min="0"
            step="any"
            data-sheet-type="desktop-cell"
            data-row={rowIndex}
            data-col={1}
            value={item.stok}
            onChange={(e) => onUpdate({ stok: e.target.value })}
            onKeyDown={(e) => handleCellKeyDown(e, rowIndex, 1, false)}
            onFocus={(e) => {
              try {
                e.target.select();
              } catch {}
            }}
            placeholder="0"
            className="w-full text-right font-mono font-semibold text-sm text-neutral-900 dark:text-neutral-100 bg-transparent border-0 focus:outline-none focus:ring-1 focus:ring-amber-500 rounded px-1.5 py-1"
          />
        </div>

        {/* Col 3: Closing (Manual Input - Warm Orange, Col 2 in keyboard navigation) */}
        <div className="relative flex items-center bg-[#FBE5D6]/70 dark:bg-[#4A3426]/50 border-r border-neutral-200 dark:border-neutral-800 px-2">
          <input
            type="number"
            inputMode="numeric"
            min="0"
            step="any"
            data-sheet-type="desktop-cell"
            data-row={rowIndex}
            data-col={2}
            value={item.closing}
            onChange={(e) => onUpdate({ closing: e.target.value })}
            onKeyDown={(e) => handleCellKeyDown(e, rowIndex, 2, false)}
            onFocus={(e) => {
              try {
                e.target.select();
              } catch {}
            }}
            placeholder="0"
            className="w-full text-right font-mono font-semibold text-sm text-neutral-900 dark:text-neutral-100 bg-transparent border-0 focus:outline-none focus:ring-1 focus:ring-amber-500 rounded px-1.5 py-1"
          />
        </div>

        {/* Col 4: Estimasi Sisa (Auto Calculated - Sage Green / Red Deficit) */}
        <div
          className={`flex items-center justify-end px-3 border-r border-neutral-200 dark:border-neutral-800 font-mono font-bold text-sm ${
            result.isDeficit
              ? 'bg-red-100/90 dark:bg-red-950/70 text-red-700 dark:text-red-400'
              : 'bg-[#E2EFDA]/70 dark:bg-[#1F3A26]/50 text-neutral-900 dark:text-neutral-100'
          }`}
        >
          {result.sisa !== null ? (
            <div className="flex items-center gap-1.5">
              {result.isDeficit && <AlertCircle className="w-3.5 h-3.5 text-red-600 dark:text-red-400 shrink-0" />}
              <span>{result.isDeficit ? `Kurang ${formatNum(Math.abs(result.sisa))}` : formatNum(result.sisa)}</span>
            </div>
          ) : (
            <span className="text-neutral-400 dark:text-neutral-600">-</span>
          )}
        </div>

        {/* Col 5: Kebutuhan H+1 (Manual Input - Warm Orange, Col 3 in keyboard navigation) */}
        <div className="relative flex items-center bg-[#FBE5D6]/70 dark:bg-[#4A3426]/50 border-r border-neutral-200 dark:border-neutral-800 px-2">
          <input
            type="number"
            inputMode="numeric"
            min="0"
            step="any"
            data-sheet-type="desktop-cell"
            data-row={rowIndex}
            data-col={3}
            value={item.h1}
            onChange={(e) => onUpdate({ h1: e.target.value })}
            onKeyDown={(e) => handleCellKeyDown(e, rowIndex, 3, false)}
            onFocus={(e) => {
              try {
                e.target.select();
              } catch {}
            }}
            placeholder="0"
            className="w-full text-right font-mono font-semibold text-sm text-neutral-900 dark:text-neutral-100 bg-transparent border-0 focus:outline-none focus:ring-1 focus:ring-amber-500 rounded px-1.5 py-1"
          />
        </div>

        {/* Col 6: Prepare H+1 (Auto Calculated - Bold Sage Green) */}
        <div
          className={`flex items-center justify-end px-3 border-r border-neutral-200 dark:border-neutral-800 font-mono font-extrabold text-base ${
            result.prep !== null && result.prep > 0
              ? 'bg-[#d2e8c5] dark:bg-[#274b2f] text-emerald-950 dark:text-emerald-200'
              : result.isSufficient
              ? 'bg-[#E2EFDA]/60 dark:bg-[#1F3A26]/40 text-neutral-500 dark:text-neutral-400'
              : 'bg-[#E2EFDA]/70 dark:bg-[#1F3A26]/50 text-neutral-700 dark:text-neutral-300'
          }`}
        >
          {result.prep !== null ? (
            <div className="flex items-center gap-1">
              <span>{formatNum(result.prep)}</span>
              {result.isSufficient && <Check className="w-3.5 h-3.5 text-emerald-600" />}
            </div>
          ) : (
            <span className="text-neutral-400 dark:text-neutral-600">-</span>
          )}
        </div>

        {/* Col 7: Delete button */}
        <div className="flex items-center justify-center">
          <button
            type="button"
            onClick={onDelete}
            title={`Hapus ${item.name || 'item'}`}
            className="p-1.5 text-neutral-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded transition-colors"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* MOBILE ADAPTIVE CARD (below md) */}
      <div className="md:hidden p-3 space-y-2.5">
        {/* Item Name, Unit & Delete */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex-1 flex items-center gap-2">
            <input
              type="text"
              data-sheet-type="mobile-cell"
              data-row={rowIndex}
              data-col={0}
              value={item.name}
              onChange={(e) => onUpdate({ name: e.target.value })}
              onKeyDown={(e) => handleCellKeyDown(e, rowIndex, 0, true)}
              placeholder="Nama item..."
              className="flex-1 font-semibold text-sm text-neutral-900 dark:text-neutral-100 bg-transparent border-0 focus:outline-none focus:ring-1 focus:ring-neutral-400 rounded px-1 py-0.5"
            />
            <span className="text-xs font-semibold text-neutral-500 dark:text-neutral-400 bg-neutral-200 dark:bg-neutral-700 px-1.5 py-0.5 rounded">
              {item.unit || 'satuan'}
            </span>
          </div>

          <button
            type="button"
            onClick={onDelete}
            className="p-1.5 text-neutral-400 hover:text-red-600"
            title="Hapus item"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>

        {/* Number Inputs Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
          {/* Stok 17:00 */}
          <div className="p-2 rounded bg-[#FBE5D6]/80 dark:bg-[#4A3426]/60 border border-[#EFC6A8] dark:border-[#7A5038]">
            <div className="flex items-center justify-between text-[11px] font-medium text-neutral-700 dark:text-neutral-300 mb-1">
              <span>Stok {cutoffTime || '17.00'}</span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => stepValue('stok', -1)}
                  className="w-4 h-4 bg-white/70 dark:bg-black/30 rounded flex items-center justify-center font-bold"
                >
                  -
                </button>
                <button
                  type="button"
                  onClick={() => stepValue('stok', 1)}
                  className="w-4 h-4 bg-white/70 dark:bg-black/30 rounded flex items-center justify-center font-bold"
                >
                  +
                </button>
              </div>
            </div>
            <input
              type="number"
              inputMode="numeric"
              min="0"
              data-sheet-type="mobile-cell"
              data-row={rowIndex}
              data-col={1}
              value={item.stok}
              onChange={(e) => onUpdate({ stok: e.target.value })}
              onKeyDown={(e) => handleCellKeyDown(e, rowIndex, 1, true)}
              onFocus={(e) => {
                try {
                  e.target.select();
                } catch {}
              }}
              placeholder="0"
              className="w-full text-right font-mono font-bold text-sm bg-transparent border-0 focus:outline-none"
            />
          </div>

          {/* Closing */}
          <div className="p-2 rounded bg-[#FBE5D6]/80 dark:bg-[#4A3426]/60 border border-[#EFC6A8] dark:border-[#7A5038]">
            <div className="flex items-center justify-between text-[11px] font-medium text-neutral-700 dark:text-neutral-300 mb-1">
              <span>Butuh Closing</span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => stepValue('closing', -1)}
                  className="w-4 h-4 bg-white/70 dark:bg-black/30 rounded flex items-center justify-center font-bold"
                >
                  -
                </button>
                <button
                  type="button"
                  onClick={() => stepValue('closing', 1)}
                  className="w-4 h-4 bg-white/70 dark:bg-black/30 rounded flex items-center justify-center font-bold"
                >
                  +
                </button>
              </div>
            </div>
            <input
              type="number"
              inputMode="numeric"
              min="0"
              data-sheet-type="mobile-cell"
              data-row={rowIndex}
              data-col={2}
              value={item.closing}
              onChange={(e) => onUpdate({ closing: e.target.value })}
              onKeyDown={(e) => handleCellKeyDown(e, rowIndex, 2, true)}
              onFocus={(e) => {
                try {
                  e.target.select();
                } catch {}
              }}
              placeholder="0"
              className="w-full text-right font-mono font-bold text-sm bg-transparent border-0 focus:outline-none"
            />
          </div>

          {/* Sisa */}
          <div
            className={`p-2 rounded border ${
              result.isDeficit
                ? 'bg-red-100 dark:bg-red-950/70 border-red-300 dark:border-red-800'
                : 'bg-[#E2EFDA]/80 dark:bg-[#1F3A26]/60 border-[#B7D6A3] dark:border-[#3D6B47]'
            }`}
          >
            <span className="block text-[11px] font-medium text-neutral-700 dark:text-neutral-300 mb-1">
              Estimasi Sisa
            </span>
            <div
              className={`text-right font-mono font-bold text-sm ${
                result.isDeficit ? 'text-red-700 dark:text-red-400' : 'text-neutral-900 dark:text-neutral-100'
              }`}
            >
              {result.sisa !== null ? (
                <span>{result.isDeficit ? `Kurang ${formatNum(Math.abs(result.sisa))}` : formatNum(result.sisa)}</span>
              ) : (
                '-'
              )}
            </div>
          </div>

          {/* Kebutuhan H+1 & Prepare */}
          <div className="p-2 rounded bg-[#FBE5D6]/80 dark:bg-[#4A3426]/60 border border-[#EFC6A8] dark:border-[#7A5038]">
            <div className="flex items-center justify-between text-[11px] font-medium text-neutral-700 dark:text-neutral-300 mb-1">
              <span>Target H+1</span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => stepValue('h1', -1)}
                  className="w-4 h-4 bg-white/70 dark:bg-black/30 rounded flex items-center justify-center font-bold"
                >
                  -
                </button>
                <button
                  type="button"
                  onClick={() => stepValue('h1', 1)}
                  className="w-4 h-4 bg-white/70 dark:bg-black/30 rounded flex items-center justify-center font-bold"
                >
                  +
                </button>
              </div>
            </div>
            <input
              type="number"
              inputMode="numeric"
              min="0"
              data-sheet-type="mobile-cell"
              data-row={rowIndex}
              data-col={3}
              value={item.h1}
              onChange={(e) => onUpdate({ h1: e.target.value })}
              onKeyDown={(e) => handleCellKeyDown(e, rowIndex, 3, true)}
              onFocus={(e) => {
                try {
                  e.target.select();
                } catch {}
              }}
              placeholder="0"
              className="w-full text-right font-mono font-bold text-sm bg-transparent border-0 focus:outline-none"
            />
          </div>
        </div>

        {/* Big Prep result highlight for mobile */}
        <div
          className={`flex items-center justify-between px-3 py-2 rounded font-mono ${
            result.prep !== null && result.prep > 0
              ? 'bg-[#bfe2ae] dark:bg-[#2d5836] text-neutral-900 dark:text-emerald-100'
              : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-500'
          }`}
        >
          <span className="text-xs font-sans font-semibold">Prepare H+1:</span>
          <span className="text-base font-extrabold tabular-nums">
            {result.prep !== null ? `${formatNum(result.prep)} ${item.unit || ''}` : '-'}
          </span>
        </div>
      </div>
    </div>
  );
};
