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
    notes: 'Pastikan sate dan snack yg perlu thawing sdh di lakukan',
    lastSaved: new Date().toISOString(),
    categories: [
      {
        id: uid(),
        name: 'Soto',
        defaultUnit: 'paket',
        items: [
          { id: uid(), name: 'Soto Ayam', unit: 'paket', stok: 4, closing: 2, h1: 14 },
          { id: uid(), name: 'Soto Sapi', unit: 'paket', stok: 3, closing: 1, h1: 10 },
          { id: uid(), name: 'Tengkleng', unit: 'pack', stok: 3, closing: 3, h1: 5 },
        ],
      },
      {
        id: uid(),
        name: 'Sate & Pendamping',
        defaultUnit: 'pack',
        items: [
          { id: uid(), name: 'Sate Paru', unit: 'pack', stok: 5, closing: 2, h1: 11 },
          { id: uid(), name: 'Sate Cingur', unit: 'pack', stok: 3, closing: 2, h1: 6 },
          { id: uid(), name: 'Sate Otak', unit: 'pack', stok: 3, closing: 1, h1: 4 },
          { id: uid(), name: 'Sate Ati Ampela', unit: 'pack', stok: 5, closing: 2, h1: 4 },
          { id: uid(), name: 'Sate Telur Puyuh', unit: 'pack', stok: 3, closing: 1, h1: 10 },
          { id: uid(), name: 'Sate Ayam', unit: 'pack', stok: 3, closing: 1, h1: 6 },
          { id: uid(), name: 'Perkedel', unit: 'pack', stok: 10, closing: 4, h1: 20 },
          { id: uid(), name: 'Sosis Solo Basah', unit: 'pack', stok: 10, closing: 5, h1: 33 },
          { id: uid(), name: 'Sosis Solo Goreng', unit: 'pack', stok: 5, closing: 1, h1: 4 },
          { id: uid(), name: 'Sate Brutu', unit: 'pack', stok: 3, closing: 1, h1: 2 },
          { id: uid(), name: 'Tahu Lapis', unit: 'pack', stok: 3, closing: 1, h1: 3 },
          { id: uid(), name: 'Sate Usus', unit: 'pack', stok: 5, closing: 1, h1: 5 },
          { id: uid(), name: 'Tahu Bakso', unit: 'pack', stok: 10, closing: 3, h1: 16 },
          { id: uid(), name: 'Sate Kulit Ayam', unit: 'pack', stok: 5, closing: 3, h1: 15 },
        ],
      },
      {
        id: uid(),
        name: 'Gorengan',
        defaultUnit: 'pack',
        items: [
          { id: uid(), name: 'Tempe Mendoan', unit: 'pack', stok: 5, closing: 3, h1: 12 },
          { id: uid(), name: 'Tempe Kering', unit: 'pack', stok: '', closing: '', h1: '' },
          { id: uid(), name: 'Tahu Goreng', unit: 'pack', stok: '', closing: '', h1: '' },
          { id: uid(), name: 'Tahu Isi', unit: 'pack', stok: 3, closing: 2, h1: 4 },
          { id: uid(), name: 'Bakwan', unit: 'pack', stok: 5, closing: 1, h1: 4 },
          { id: uid(), name: 'Tempe Segitiga', unit: 'pack', stok: '', closing: '', h1: '' },
        ],
      },
    ],
  };
}

export function migrateDocUnitsAndItems(doc: StockOpnameDoc): StockOpnameDoc {
  if (!doc || !Array.isArray(doc.categories)) return doc;

  const updatedCategories = doc.categories.map((cat) => {
    const isSoto = cat.name.toLowerCase().includes('soto');
    const defaultUnit = isSoto ? 'paket' : 'pack';

    const rawItems: InventoryItem[] = [];

    cat.items.forEach((it) => {
      let name = (it.name || '').trim();
      const lower = name.toLowerCase();

      // Clean item names per user's requests
      if (lower.startsWith('tempe kering')) {
        name = 'Tempe Kering';
      } else if (lower.startsWith('bakwan')) {
        name = 'Bakwan';
      } else if (lower.startsWith('tahu isi')) {
        name = 'Tahu Isi';
      } else if (lower.startsWith('tahu goreng') || lower.startsWith('tau goreng')) {
        name = 'Tahu Goreng';
      } else if (lower.startsWith('perkedel')) {
        name = 'Perkedel';
      } else if (lower.startsWith('tahu lapis')) {
        name = 'Tahu Lapis';
      } else if (lower.includes('sate kulit')) {
        name = 'Sate Kulit Ayam';
      } else if (lower.includes('sosis solo basah/g') || lower === 'sosis solo basah/goreng') {
        name = 'Sosis Solo Basah';
      } else if (lower === 'sosis basah' || lower.includes('sosis solo basah') && !lower.includes('goreng')) {
        name = 'Sosis Solo Basah';
      } else if (lower.includes('sosis solo goreng') || lower.includes('sosis goreng')) {
        name = 'Sosis Solo Goreng';
      }

      // Determine unit: soto ayam & soto sapi -> paket, all others -> pack
      const isSotoPackage =
        name.toLowerCase().includes('soto ayam') ||
        name.toLowerCase().includes('soto sapi');
      const unit = isSotoPackage ? 'paket' : 'pack';

      rawItems.push({
        ...it,
        name,
        unit,
      });
    });

    // Deduplicate items by lowercased name within the category (fixes double Sosis Solo Goreng)
    const seenNames = new Set<string>();
    const deduplicatedItems: InventoryItem[] = [];

    rawItems.forEach((it) => {
      const key = it.name.toLowerCase().trim();
      if (!seenNames.has(key)) {
        seenNames.add(key);
        deduplicatedItems.push(it);
      }
    });

    // Ensure Sate category has both Sosis Solo Basah and Sosis Solo Goreng exactly once
    if (cat.name.toLowerCase().includes('sate')) {
      const hasBasah = deduplicatedItems.some((x) => x.name.toLowerCase() === 'sosis solo basah');
      const hasGoreng = deduplicatedItems.some((x) => x.name.toLowerCase() === 'sosis solo goreng');

      if (!hasBasah) {
        deduplicatedItems.push({
          id: uid(),
          name: 'Sosis Solo Basah',
          unit: 'pack',
          stok: 10,
          closing: 5,
          h1: 33,
        });
      }
      if (!hasGoreng) {
        deduplicatedItems.push({
          id: uid(),
          name: 'Sosis Solo Goreng',
          unit: 'pack',
          stok: 5,
          closing: 1,
          h1: 4,
        });
      }
    }

    return {
      ...cat,
      defaultUnit,
      items: deduplicatedItems,
    };
  });

  let notes = doc.notes;
  if (!notes || notes.toLowerCase().includes('dimarinasi')) {
    notes = 'Pastikan sate dan snack yg perlu thawing sdh di lakukan';
  }

  return {
    ...doc,
    notes,
    categories: updatedCategories,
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

export function exportToCSV(categories: Category[], doc: StockOpnameDoc): string {
  const formattedDate = formatIndonesianDate(doc.date) || doc.date || '-';
  const cutoffLabel = `Stok Jam ${doc.cutoffTime || '17:00'}`;
  const summary = calculateSummaries(categories);

  const lines: string[] = [
    `"LAPORAN STOK OPNAME & PREPARE BAHAN BAKU H+1"`,
    `"Tanggal:","${formattedDate.replace(/"/g, '""')}"`,
    `"Jam Cutoff:","Jam ${(doc.cutoffTime || '17:00').replace(/"/g, '""')} WIB"`,
    `"Outlet / Cabang:","${(doc.outlet || '-').replace(/"/g, '""')}"`,
    `"PIC / Shift:","${(doc.picName || '-').replace(/"/g, '""')}"`,
  ];

  if (doc.notes?.trim()) {
    lines.push(`"Catatan Khusus:","${doc.notes.trim().replace(/"/g, '""')}"`);
  }

  lines.push(''); // Baris pemisah

  const headers = [
    'Kategori',
    'Nama Item',
    'Satuan',
    cutoffLabel,
    'Kebutuhan Closing',
    'Estimasi Sisa',
    'Kebutuhan H+1',
    'Prepare H+1',
  ];

  lines.push(headers.map((h) => `"${h}"`).join(','));

  categories.forEach((cat) => {
    cat.items.forEach((it) => {
      if (!it.name.trim()) return;
      const res = calculateItem(it);
      const row = [
        `"${cat.name.replace(/"/g, '""')}"`,
        `"${it.name.replace(/"/g, '""')}"`,
        `"${(it.unit || 'pack').replace(/"/g, '""')}"`,
        it.stok !== '' ? String(it.stok) : '',
        it.closing !== '' ? String(it.closing) : '',
        res.sisa !== null ? String(res.sisa) : '',
        it.h1 !== '' ? String(it.h1) : '',
        res.prep !== null ? String(res.prep) : '',
      ];
      lines.push(row.join(','));
    });
  });

  lines.push(''); // Baris pemisah
  lines.push(`"TOTAL PREPARE H+1","","","","","","",${summary.totalPrep}`);

  return '\uFEFF' + lines.join('\r\n');
}
