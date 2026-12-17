export type UnitType = 'pack' | 'paket' | 'porsi' | 'tusuk' | 'biji' | 'potong' | 'kg' | 'gram' | 'bungkus' | 'mangkok' | 'ikat' | string;

export interface InventoryItem {
  id: string;
  name: string;
  unit: UnitType;
  stok: string | number;     // Stok jam 17:00
  closing: string | number;  // Kebutuhan sampai closing
  h1: string | number;       // Kebutuhan esok hari (H+1)
  minStock?: string | number; // Optional safety stock buffer
  note?: string;
}

export interface Category {
  id: string;
  name: string;
  icon?: string;
  defaultUnit?: UnitType;
  items: InventoryItem[];
}

export interface StockOpnameDoc {
  id: string;
  date: string;
  outlet: string;
  picName: string;
  cutoffTime: string; // e.g. "17:00"
  categories: Category[];
  notes?: string;
  lastSaved?: string;
}

export interface CalculationResult {
  sisa: number | null;
  prep: number | null;
  isDeficit: boolean; // Sisa < 0
  isSufficient: boolean; // Sisa >= H+1 (prep === 0)
}

export interface CategorySummary {
  categoryId: string;
  categoryName: string;
  totalPrep: number;
  itemsNeedingPrep: number;
  totalItems: number;
  deficitItems: number;
}

export interface OverallSummary {
  totalPrep: number;
  itemsNeedingPrep: number;
  totalItems: number;
  totalDeficitItems: number;
  categorySummaries: CategorySummary[];
}

export interface SavedReportArchive {
  id: string;
  savedAt: string;
  date: string;
  outlet: string;
  picName: string;
  totalPrep: number;
  itemsNeedingPrepCount: number;
  data: StockOpnameDoc;
}
