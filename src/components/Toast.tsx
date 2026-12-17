import React from 'react';
import { Undo2, X } from 'lucide-react';

export interface ToastData {
  id: string;
  message: string;
  type?: 'info' | 'success' | 'warning' | 'error';
  onUndo?: () => void;
  undoLabel?: string;
}

interface ToastProps {
  toast: ToastData | null;
  onClose: () => void;
}

export const Toast: React.FC<ToastProps> = ({ toast, onClose }) => {
  if (!toast) return null;

  return (
    <div
      role="alert"
      className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 px-4 py-3 bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900 rounded-lg shadow-xl border border-neutral-700/40 dark:border-neutral-300 max-w-[90vw] md:max-w-md animate-in fade-in slide-in-from-bottom-3 duration-200"
    >
      <span className="text-sm font-medium leading-tight flex-1">{toast.message}</span>

      {toast.onUndo && (
        <button
          onClick={() => {
            toast.onUndo?.();
            onClose();
          }}
          className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold bg-neutral-800 hover:bg-neutral-700 dark:bg-neutral-200 dark:hover:bg-neutral-300 text-amber-400 dark:text-amber-800 rounded transition-colors"
        >
          <Undo2 className="w-3.5 h-3.5" />
          <span>{toast.undoLabel || 'Batalkan'}</span>
        </button>
      )}

      <button
        onClick={onClose}
        aria-label="Tutup notifikasi"
        className="p-1 text-neutral-400 hover:text-white dark:hover:text-neutral-900 rounded transition-colors"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
};
