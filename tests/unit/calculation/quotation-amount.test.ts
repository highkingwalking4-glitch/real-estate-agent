import { describe, it, expect } from "vitest";
import { summarizeQuotation } from "@/lib/calculation/quotation-amount";
import type { QuotationAmountLine, QuotationOtherCost } from "@/types";

describe("summarizeQuotation", () => {
  it("報酬・登録免許税・その他費用を合算する", () => {
    const amounts: QuotationAmountLine[] = [
      { id: "1", typeItemFlag: "fee", typeItem: "報酬", amount: 60000, tax: 6000 },
      { id: "2", typeItemFlag: "tax", typeItem: "登録免許税", amount: 554000, tax: 0 },
    ];
    const otherCosts: QuotationOtherCost[] = [{ id: "3", label: "取得費用", amount: 1200 }];

    const summary = summarizeQuotation(amounts, otherCosts);
    expect(summary.feeSubtotal).toBe(614000);
    expect(summary.taxSubtotal).toBe(6000);
    expect(summary.otherCostSubtotal).toBe(1200);
    expect(summary.total).toBe(621200);
  });

  it("空配列でも0を返す", () => {
    const summary = summarizeQuotation([], []);
    expect(summary.total).toBe(0);
  });
});
