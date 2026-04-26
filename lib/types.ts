export type Flag =
  | "liquid"
  | "super"
  | "property"
  | "debt";

export const ALL_FLAGS: Flag[] = ["liquid", "super", "property", "debt"];

export const FLAG_LABEL: Record<Flag, string> = {
  liquid: "Liquid",
  super: "Super",
  property: "Property",
  debt: "Debt",
};

export const FLAG_HELP: Record<Flag, string> = {
  liquid: "Counts toward Total Liquid Assets",
  super: "Excluded from 'ex super' rollups",
  property: "Excluded from 'ex house' rollups; combines with debt to compute home equity",
  debt: "Subtracted from net worth (e.g. mortgage)",
};

export interface Item {
  id: string;
  categoryId: string;
  name: string;
  value: number;
  flags: Flag[];
  notes?: string;
  createdAt: string;
}

export interface Category {
  id: string;
  name: string;
  order: number;
  color?: string;
}

export interface SnapshotItem {
  id: string;
  name: string;
  categoryId: string;
  categoryName: string;
  value: number;
  flags: Flag[];
}

export interface Snapshot {
  id: string;
  date: string;
  label?: string;
  items: SnapshotItem[];
  totals: Totals;
}

export interface Totals {
  totalAssetsExSuperExHouse: number;
  totalAssetsIncSuperExHouse: number;
  assetsMinusDebt: number;
  assetsPlusHouseExSuper: number;
  assetsPlusHouseIncSuper: number;
  totalLiquid: number;
  totalLiquidPlusSellingHouse: number;
  homeEquity: number;
  netWorth: number;
  houseValue: number;
  mortgage: number;
  superTotal: number;
}

export interface AppState {
  categories: Category[];
  items: Item[];
  snapshots: Snapshot[];
  tickers: string[];
  schemaVersion: number;
}
