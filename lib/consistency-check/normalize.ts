import { normalizeDate } from "@/lib/domain/date";
import { normalizeAddress } from "@/lib/domain/address-normalize";
import { normalizeAmount } from "@/lib/domain/money";
import { normalizeAreaToSquareMeters } from "@/lib/domain/units";
import { preprocessValue } from "./preprocess";
import type { ComparisonLogic } from "@/types";

/** 比較ロジック種別に応じて、前処理後の値をさらに正規化する。 */
export function normalizeForComparison(raw: string, logic: ComparisonLogic): string {
  const pre = preprocessValue(raw);
  switch (logic) {
    case "date":
      return normalizeDate(pre);
    case "number": {
      const amount = normalizeAmount(pre);
      if (amount !== null) return String(amount);
      const area = normalizeAreaToSquareMeters(pre);
      return area !== null ? String(area) : pre;
    }
    case "string":
    case "contains":
      return normalizeAddress(pre);
    default:
      return pre;
  }
}
