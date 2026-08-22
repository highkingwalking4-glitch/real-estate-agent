import type { QuotationAmountLine, QuotationOtherCost } from "@/types";

export interface QuotationSummary {
  feeSubtotal: number;
  taxSubtotal: number;
  otherCostSubtotal: number;
  total: number;
}

/** SC0301見積書の明細(最大18行)＋その他費用(最大5行)の集計。 */
export function summarizeQuotation(
  amounts: QuotationAmountLine[],
  otherCosts: QuotationOtherCost[]
): QuotationSummary {
  const feeSubtotal = amounts.reduce((sum, line) => sum + line.amount, 0);
  const taxSubtotal = amounts.reduce((sum, line) => sum + line.tax, 0);
  const otherCostSubtotal = otherCosts.reduce((sum, cost) => sum + cost.amount, 0);
  return {
    feeSubtotal,
    taxSubtotal,
    otherCostSubtotal,
    total: feeSubtotal + taxSubtotal + otherCostSubtotal,
  };
}

export const MAX_QUOTATION_AMOUNT_LINES = 18;
export const MAX_QUOTATION_OTHER_COST_LINES = 5;
