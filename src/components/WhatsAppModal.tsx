import React, { useState, useEffect } from 'react';
import { X, Copy, ExternalLink, Check, MessageSquare, Phone } from 'lucide-react';
import { StockOpnameDoc } from '../types/inventory';
import { generateWhatsAppMessage } from '../utils/calculations';

interface WhatsAppModalProps {
  isOpen: boolean;
  onClose: () => void;
  doc: StockOpnameDoc;
  onShowToast: (msg: string) => void;
}

export const WhatsAppModal: React.FC<WhatsAppModalProps> = ({
  isOpen,
  onClose,
  doc,
  onShowToast,
}) => {
  const [onlyNeedingPrep, setOnlyNeedingPrep] = useState(false);
  const [includeSisaDetail, setIncludeSisaDetail] = useState(true);
  const [customText, setCustomText] = useState('');
  const [copied, setCopied] = useState(false);
  const [targetPhone, setTargetPhone] = useState('');

  // Regenerate message when options or doc changes
  useEffect(() => {
    if (isOpen) {
      const msg = generateWhatsAppMessage(doc, { onlyNeedingPrep, includeSisaDetail });
      setCustomText(msg);
      setCopied(false);
    }
  }, [isOpen, doc, onlyNeedingPrep, includeSisaDetail]);

  if (!isOpen) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(customText);
      setCopied(true);
      onShowToast('Laporan WhatsApp berhasil disalin ke clipboard!');
      setTimeout(() => setCopied(false), 3000);
    } catch {
      onShowToast('Gagal menyalin, silakan blok teks dan salin manual.');
    }
  };

  const handleOpenWhatsApp = () => {
    // Clean phone number (e.g. convert 0812... to 62812...)
    let phoneParam = '';
    const cleanPhone = targetPhone.replace(/\D/g, '');
    if (cleanPhone) {
      if (cleanPhone.startsWith('0')) {
        phoneParam = '62' + cleanPhone.substring(1);
      } else if (cleanPhone.startsWith('62')) {
        phoneParam = cleanPhone;
      } else {
        phoneParam = cleanPhone;
      }
    }

    const encoded = encodeURIComponent(customText);
    const url = phoneParam
      ? `https://wa.me/${phoneParam}?text=${encoded}`
      : `https://wa.me/?text=${encoded}`;

    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl bg-white dark:bg-neutral-900 rounded-xl shadow-2xl border border-neutral-200 dark:border-neutral-800 flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-200 dark:border-neutral-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-emerald-100 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400 rounded-lg">
              <MessageSquare className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-neutral-900 dark:text-neutral-100">
                Format Laporan WhatsApp
              </h3>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                Siap kirim ke grup dapur, manajer outlet, atau kepala produksi.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-4 overflow-y-auto flex-1">
          {/* Options Strip */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-3 bg-neutral-50 dark:bg-neutral-800/60 rounded-lg border border-neutral-200 dark:border-neutral-700/60 text-xs">
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={onlyNeedingPrep}
                onChange={(e) => setOnlyNeedingPrep(e.target.checked)}
                className="w-4 h-4 text-emerald-600 rounded focus:ring-emerald-500"
              />
              <span className="font-medium text-neutral-700 dark:text-neutral-300">
                Hanya item yang perlu diprepare (&gt; 0)
              </span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={includeSisaDetail}
                onChange={(e) => setIncludeSisaDetail(e.target.checked)}
                className="w-4 h-4 text-emerald-600 rounded focus:ring-emerald-500"
              />
              <span className="font-medium text-neutral-700 dark:text-neutral-300">
                Sertakan rincian sisa &amp; target
              </span>
            </label>
          </div>

          {/* Optional Direct Target Number */}
          <div className="flex items-center gap-2">
            <Phone className="w-4 h-4 text-neutral-400" />
            <input
              type="tel"
              placeholder="Nomor WA tujuan (opsional, cth: 08123456789 atau kosongkan untuk pilih kontak)"
              value={targetPhone}
              onChange={(e) => setTargetPhone(e.target.value)}
              className="flex-1 h-9 px-3 text-xs bg-neutral-50 dark:bg-neutral-800/80 border border-neutral-300 dark:border-neutral-700 rounded-md text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 focus:outline-none focus:ring-1 focus:ring-emerald-500"
            />
          </div>

          {/* Live Preview Textarea */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs text-neutral-500 dark:text-neutral-400">
              <span className="font-medium">Pratinjau Pesan (bisa diedit langsung):</span>
              <span>{customText.length} karakter</span>
            </div>
            <textarea
              rows={11}
              value={customText}
              onChange={(e) => setCustomText(e.target.value)}
              className="w-full p-3 font-mono text-xs leading-relaxed bg-neutral-50 dark:bg-neutral-950 border border-neutral-300 dark:border-neutral-800 rounded-lg text-neutral-800 dark:text-neutral-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none"
            />
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 bg-neutral-50 dark:bg-neutral-800/50 border-t border-neutral-200 dark:border-neutral-800">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white"
          >
            Tutup
          </button>

          <div className="flex items-center gap-2.5">
            <button
              onClick={handleCopy}
              className={`flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-lg transition-colors border ${
                copied
                  ? 'bg-emerald-50 border-emerald-400 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                  : 'bg-white dark:bg-neutral-800 border-neutral-300 dark:border-neutral-700 text-neutral-800 dark:text-neutral-200 hover:bg-neutral-50 dark:hover:bg-neutral-700'
              }`}
            >
              {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? 'Tersalin!' : 'Salin Teks'}</span>
            </button>

            <button
              onClick={handleOpenWhatsApp}
              className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-sm transition-colors"
            >
              <ExternalLink className="w-4 h-4" />
              <span>Buka di WhatsApp</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
