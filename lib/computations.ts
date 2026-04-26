import { Item, Totals, Flag } from "./types";

export function isAssetItem(item: { flags: Flag[] }): boolean {
  return !item.flags.includes("debt");
}

export function computeTotals(items: { value: number; flags: Flag[] }[]): Totals {
  let assetsExSuperExHouse = 0;
  let assetsIncSuperExHouse = 0;
  let liquid = 0;
  let superTotal = 0;
  let houseValue = 0;
  let mortgage = 0;
  let debtsExMortgage = 0;

  for (const it of items) {
    const v = Number.isFinite(it.value) ? it.value : 0;
    const isDebt = it.flags.includes("debt");
    const isSuper = it.flags.includes("super");
    const isProperty = it.flags.includes("property");
    const isLiquid = it.flags.includes("liquid");

    if (isDebt && isProperty) {
      // Mortgage attached to a property
      mortgage += v;
    } else if (isDebt) {
      debtsExMortgage += v;
    } else if (isProperty) {
      houseValue += v;
    } else if (isSuper) {
      superTotal += v;
      assetsIncSuperExHouse += v;
    } else {
      assetsExSuperExHouse += v;
      assetsIncSuperExHouse += v;
      if (isLiquid) liquid += v;
    }
  }

  const homeEquity = houseValue - mortgage;
  const totalDebt = mortgage + debtsExMortgage;
  const assetsMinusDebt = assetsIncSuperExHouse - debtsExMortgage; // non-property debts only
  const assetsPlusHouseExSuper = assetsExSuperExHouse + homeEquity - debtsExMortgage;
  const assetsPlusHouseIncSuper = assetsIncSuperExHouse + homeEquity - debtsExMortgage;
  const totalLiquid = liquid - debtsExMortgage; // non-property debts reduce liquid net
  const totalLiquidPlusSellingHouse = totalLiquid + homeEquity;
  const netWorth = assetsIncSuperExHouse + houseValue - totalDebt;

  return {
    totalAssetsExSuperExHouse: assetsExSuperExHouse,
    totalAssetsIncSuperExHouse: assetsIncSuperExHouse,
    assetsMinusDebt,
    assetsPlusHouseExSuper,
    assetsPlusHouseIncSuper,
    totalLiquid,
    totalLiquidPlusSellingHouse,
    homeEquity,
    netWorth,
    houseValue,
    mortgage,
    superTotal,
  };
}

export function categoryConcentration(
  items: Item[],
  categoryNameById: Record<string, string>
): { name: string; value: number }[] {
  const out: Record<string, number> = {};
  for (const it of items) {
    if (it.flags.includes("debt")) continue;
    const key = categoryNameById[it.categoryId] ?? "Uncategorised";
    out[key] = (out[key] ?? 0) + (Number.isFinite(it.value) ? it.value : 0);
  }
  return Object.entries(out)
    .map(([name, value]) => ({ name, value }))
    .filter((d) => d.value > 0)
    .sort((a, b) => b.value - a.value);
}

export function liquidityBreakdown(items: Item[]): { name: string; value: number }[] {
  let liquid = 0;
  let illiquid = 0;
  let property = 0;
  let superT = 0;
  for (const it of items) {
    if (it.flags.includes("debt")) continue;
    const v = Number.isFinite(it.value) ? it.value : 0;
    if (it.flags.includes("property")) property += v;
    else if (it.flags.includes("super")) superT += v;
    else if (it.flags.includes("liquid")) liquid += v;
    else illiquid += v;
  }
  return [
    { name: "Liquid", value: liquid },
    { name: "Illiquid", value: illiquid },
    { name: "Super", value: superT },
    { name: "Property", value: property },
  ].filter((d) => d.value > 0);
}
