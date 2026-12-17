import { Category, CalculationResult, InventoryItem, OverallSummary, StockOpnameDoc } from '../types/inventory';

export const STORAGE_KEY = 'stok_opname_v2_data';
export const ARCHIVE_KEY = 'stok_opname_v2_archives';
export const SETTINGS_KEY = 'stok_opname_v2_settings';

export function parseNum(val: string | number | null | undefined): number | null {
  if (val === '' || val === null || val === undefined) return null;
  const n = Number(val);
  return isNaN(n) ? null : n;
}

export function formatNum(val: number | null | undefined): string {
  if (val === null || val === undefined) return '';
  // Avoid long float decimals like 12.000000000000002
  const fixed = Number(val.toFixed(2));
  return fixed.toLocaleString('id-ID', { maximumFractionDigits: 2 });
}

export function calculateItem(item: InventoryItem): CalculationResult {
  const s = parseNum(item.stok);
  const c = parseNum(item.closing);
  const h = parseNum(item.h1);

  // If neither stok nor closing is entered, sisa is null
  const sisa = (s === null && c === null) ? null : (s ?? 0) - (c ?? 0);
  
  // If h1 is not entered, prep is null
  // Formula: prepare = Math.max(0, h1 - Math.max(0, sisa))
  let prep: number | null = null;
  if (h !== null) {
    const sisaEffective = Math.max(0, sisa ?? 0);
    prep = Math.max(0, h - sisaEffective);
  }

  const isDeficit = sisa !== null && sisa < 0;
  const isSufficient = prep !== null && prep === 0 && h !== null;

  return {
    sisa,
    prep,
    isDeficit,
    isSufficient,
  };
}

export function calculateSummaries(categories: Category[]): OverallSummary {
  let grandTotalPrep = 0;
  let grandItemsNeedingPrep = 0;
  let grandTotalItems = 0;
  let grandTotalDeficit = 0;

  const categorySummaries = categories.map((cat) => {
    let catPrep = 0;
    let catNeedingPrep = 0;
    let catDeficit = 0;

    cat.items.forEach((it) => {
      grandTotalItems++;
      const res = calculateItem(it);
      if (res.prep !== null && res.prep > 0) {
        catPrep += res.prep;
        catNeedingPrep++;
        grandItemsNeedingPrep++;
      }
      if (res.isDeficit) {
        catDeficit++;
        grandTotalDeficit++;
      }
    });

    grandTotalPrep += catPrep;

    return {
      categoryId: cat.id,
      categoryName: cat.name,
      totalPrep: Number(catPrep.toFixed(2)),
      itemsNeedingPrep: catNeedingPrep,
      totalItems: cat.items.length,
      deficitItems: catDeficit,
    };
  });

  return {
    totalPrep: Number(grandTotalPrep.toFixed(2)),
    itemsNeedingPrep: grandItemsNeedingPrep,
    totalItems: grandTotalItems,
    totalDeficitItems: grandTotalDeficit,
    categorySummaries,
  };
}

export function getTodayDateString(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function formatIndonesianDate(dateStr: string): string {
  if (!dateStr) return '';
  const [y, m, d] = dateStr.split('-').map(Number);
  if (!y || !m || !d) return dateStr;
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

let uidCounter = 0;
export const uid = () => `item_${Date.now()}_${++uidCounter}_${Math.random().toString(36).substring(2, 6)}`;

export function generateSeedData(): StockOpnameDoc {
  return {
    id: `doc_${Date.now()}`,
    date: getTodayDateString(),
    outlet: 'Cabang Solo - Slamet Riyadi',
    picName: 'Budi Santoso (Head Kitchen)',
    cutoffTime: '17:00',
    notes: 'Pastikan sate sudah dimarinasi sebelum jam 21:00 dan kaldu soto disaring.',
    lastSaved: new Date().toISOString(),
    categories: [
      {
        id: uid(),
        name: 'Soto',
        defaultUnit: 'porsi',
        items: [
          { id: uid(), name: 'Soto Ayam', unit: 'porsi', stok: 4, closing: 2, h1: 14 },
          { id: uid(), name: 'Soto Sapi', unit: 'porsi', stok: 3, closing: 1, h1: 10 },
          { id: uid(), name: 'Tengkleng', unit: 'porsi', stok: 3, closing: 3, h1: 5 },
        ],
      },
      {
        id: uid(),
        name: 'Sate & Pendamping',
        defaultUnit: 'tusuk',
        items: [
          { id: uid(), name: 'Sate Paru', unit: 'tusuk', stok: 5, closing: 2, h1: 11 },
          { id: uid(), name: 'Sate Cingur', unit: 'tusuk', stok: 3, closing: 2, h1: 6 },
          { id: uid(), name: 'Sate Otak', unit: 'tusuk', stok: 3, closing: 1, h1: 4 },
          { id: uid(), name: 'Sate Ati Ampela', unit: 'tusuk', stok: 5, closing: 2, h1: 4 },
          { id: uid(), name: 'Sate Telur Puyuh', unit: 'tusuk', stok: 3, closing: 1, h1: 10 },
          { id: uid(), name: 'Sate Ayam', unit: 'tusuk', stok: 3, closing: 1, h1: 6 },
          { id: uid(), name: 'Perkedel Kentang', unit: 'biji', stok: 10, closing: 4, h1: 20 },
          { id: uid(), name: 'Sosis Solo Basah/Goreng', unit: 'biji', stok: 10, closing: 5, h1: 33 },
          { id: uid(), name: 'Sate Brutu', unit: 'tusuk', stok: 3, closing: 1, h1: 2 },
          { id: uid(), name: 'Tahu Lapis Telur', unit: 'potong', stok: 3, closing: 1, h1: 3 },
          { id: uid(), name: 'Sate Usus', unit: 'tusuk', stok: 5, closing: 1, h1: 5 },
          { id: uid(), name: 'Sosis Basah', unit: 'biji', stok: 5, closing: 1, h1: 4 },
          { id: uid(), name: 'Tahu Bakso', unit: 'biji', stok: 10, closing: 3, h1: 16 },
          { id: uid(), name: 'Sate Kulit Krispi', unit: 'tusuk', stok: 5, closing: 3, h1: 15 },
        ],
      },
      {
        id: uid(),
        name: 'Gorengan',
        defaultUnit: 'biji',
        items: [
          { id: uid(), name: 'Tempe Mendoan', unit: 'biji', stok: 5, closing: 3, h1: 12 },
          { id: uid(), name: 'Tempe Kering Orek', unit: 'porsi', stok: '', closing: '', h1: '' },
          { id: uid(), name: 'Tahu Goreng Gurih', unit: 'biji', stok: '', closing: '', h1: '' },
          { id: uid(), name: 'Tahu Isi Sayur', unit: 'biji', stok: 3, closing: 2, h1: 4 },
          { id: uid(), name: 'Bakwan Jagung Sayur', unit: 'biji', stok: 5, closing: 1, h1: 4 },
          { id: uid(), name: 'Tempe Segitiga', unit: 'biji', stok: '', closing: '', h1: '' },
        ],
      },
    ],
  };
}

export function generateWhatsAppMessage(
  doc: StockOpnameDoc,
  options: { onlyNeedingPrep?: boolean; includeSisaDetail?: boolean } = { onlyNeedingPrep: false, includeSisaDetail: true }
): string {
  const formattedDate = formatIndonesianDate(doc.date);
  const summary = calculateSummaries(doc.categories);

  const lines: string[] = [
    `📋 *LAPORAN STOK OPNAME & PREPARE H+1*`,
    `━━━━━━━━━━━━━━━━━━━━━━`,
    `📅 *Tanggal:* ${formattedDate || doc.date || '-'}`,
    `⏰ *Cutoff Stok:* Jam ${doc.cutoffTime || '17:00'} WIB`,
    doc.outlet ? `🏪 *Outlet:* ${doc.outlet}` : '',
    doc.picName ? `👤 *PIC / Shift:* ${doc.picName}` : '',
    `🎯 *Total Item Prepare:* ${summary.itemsNeedingPrep} item (${summary.totalPrep} qty)`,
    `━━━━━━━━━━━━━━━━━━━━━━`,
  ].filter(Boolean);

  doc.categories.forEach((cat) => {
    const itemsToInclude = cat.items.filter((it) => {
      if (!it.name.trim()) return false;
      const res = calculateItem(it);
      if (options.onlyNeedingPrep) {
        return res.prep !== null && res.prep > 0;
      }
      return it.stok !== '' || it.closing !== '' || it.h1 !== '';
    });

    if (itemsToInclude.length === 0) {
      if (!options.onlyNeedingPrep) {
        lines.push('');
        lines.push(`*📂 ${cat.name.toUpperCase()}*`);
        lines.push(`  _(Belum ada data diinput)_`);
      }
      return;
    }

    lines.push('');
    lines.push(`*📂 ${cat.name.toUpperCase()}*`);

    itemsToInclude.forEach((it) => {
      const res = calculateItem(it);
      const prepQty = res.prep !== null ? formatNum(res.prep) : '-';
      const unitStr = it.unit ? ` ${it.unit}` : '';

      let detail = '';
      if (options.includeSisaDetail) {
        const sisaStr = res.sisa !== null ? (res.sisa < 0 ? `DEFISIT ${-res.sisa}` : `${formatNum(res.sisa)}`) : '-';
        const h1Str = it.h1 !== '' ? `${it.h1}` : '-';
        detail = ` _(sisa: ${sisaStr}, butuh: ${h1Str})_`;
      }

      if (res.prep !== null && res.prep > 0) {
        lines.push(`  • *${it.name}:* 👉 *${prepQty}${unitStr}*${detail}`);
      } else if (res.isSufficient) {
        lines.push(`  • ${it.name}: ✅ Cukup / Aman${detail}`);
      } else {
        lines.push(`  • ${it.name}: ${prepQty}${unitStr}${detail}`);
      }
    });
  });

  if (summary.totalDeficitItems > 0) {
    lines.push('');
    lines.push(`⚠️ *PERHATIAN:* Terdapat ${summary.totalDeficitItems} item dengan estimasi stok defisit/kurang sebelum closing!`);
  }

  if (doc.notes?.trim()) {
    lines.push('');
    lines.push(`📝 *Catatan Khusus:*`);
    lines.push(`"${doc.notes.trim()}"`);
  }

  lines.push('');
  lines.push(`_Dibuat otomatis via Sistem Stok Opname & Prepare Dapur_`);

  return lines.join('\n');
}

export function exportToCSV(doc: StockOpnameDoc): string {
  const headers = [
    'Kategori',
    'Nama Item',
    'Satuan',
    'Stok Jam 17:00',
    'Kebutuhan Closing',
    'Estimasi Sisa',
    'Kebutuhan H+1',
    'Prepare H+1',
    'Status',
  ];

  const rows: string[][] = [headers];

  doc.categories.forEach((cat) => {
    cat.items.forEach((it) => {
      if (!it.name.trim()) return;
      const res = calculateItem(it);
      let status = 'Belum Lengkap';
      if (res.prep !== null) {
        if (res.prep > 0) status = 'Perlu Prepare';
        else status = 'Stok Cukup';
      }
      if (res.isDeficit) {
        status += ' (Defisit Closing)';
      }

      rows.push([
        `"${cat.name.replace(/"/g, '""')}"`,
        `"${it.name.replace(/"/g, '""')}"`,
        `"${(it.unit || '').replace(/"/g, '""')}"`,
        it.stok !== '' ? String(it.stok) : '',
        it.closing !== '' ? String(it.closing) : '',
        res.sisa !== null ? String(res.sisa) : '',
        it.h1 !== '' ? String(it.h1) : '',
        res.prep !== null ? String(res.prep) : '',
        `"${status}"`,
      ]);
    });
  });

  return rows.map((r) => r.join(',')).join('\n');
}
