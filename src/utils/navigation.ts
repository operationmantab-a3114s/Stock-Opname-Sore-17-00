import React from 'react';

/**
 * Handles spreadsheet arrow key and enter key navigation
 * @param e KeyboardEvent
 * @param rowIndex Zero-based index of row across categories
 * @param colIndex 0: name, 1: stok, 2: closing, 3: h1
 * @param isMobile whether this is the mobile layout
 */
export function handleCellKeyDown(
  e: React.KeyboardEvent<HTMLInputElement>,
  rowIndex: number,
  colIndex: number,
  isMobile: boolean = false
) {
  const { key, altKey, shiftKey } = e;

  // Let browser handle Alt combinations
  if (altKey) return;

  const input = e.currentTarget;
  const isText = input.type === 'text';
  let isAtStart = true;
  let isAtEnd = true;

  if (isText) {
    try {
      const val = input.value;
      const start = input.selectionStart ?? 0;
      const end = input.selectionEnd ?? 0;
      isAtStart = (start === 0 && end === 0) || (start === 0 && end === val.length);
      isAtEnd = (start === val.length && end === val.length) || (start === 0 && end === val.length);
    } catch {
      isAtStart = true;
      isAtEnd = true;
    }
  }

  let targetRow = rowIndex;
  let targetCol = colIndex;
  let shouldMove = false;

  const prefix = isMobile ? 'mobile-cell' : 'desktop-cell';

  if (key === 'ArrowRight') {
    if (!isText || isAtEnd) {
      if (colIndex < 3) {
        targetCol = colIndex + 1;
        shouldMove = true;
      } else {
        targetRow = rowIndex + 1;
        targetCol = 0;
        shouldMove = true;
      }
    }
  } else if (key === 'ArrowLeft') {
    if (!isText || isAtStart) {
      if (colIndex > 0) {
        targetCol = colIndex - 1;
        shouldMove = true;
      } else if (rowIndex > 0) {
        targetRow = rowIndex - 1;
        targetCol = 3;
        shouldMove = true;
      }
    }
  } else if (key === 'ArrowDown' || (key === 'Enter' && !shiftKey)) {
    targetRow = rowIndex + 1;
    targetCol = colIndex;
    shouldMove = true;
  } else if (key === 'ArrowUp' || (key === 'Enter' && shiftKey)) {
    targetRow = rowIndex - 1;
    targetCol = colIndex;
    shouldMove = true;
  }

  if (shouldMove) {
    const targetEl = document.querySelector<HTMLInputElement>(
      `input[data-sheet-type="${prefix}"][data-row="${targetRow}"][data-col="${targetCol}"]`
    );
    if (targetEl) {
      e.preventDefault();
      targetEl.focus();
      try {
        targetEl.select();
      } catch {}
    }
  }
}
