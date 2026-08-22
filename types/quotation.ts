import type { Timestamp } from "./common";

export type QuotationLineType = "fee" | "tax"; // t_quotation_amount.type_item_flg (報酬/登録免許税)

/** t_quotation_amount (TB_505)。最大18行。 */
export interface QuotationAmountLine {
  id: string;
  typeItemFlag: QuotationLineType;
  typeItem: string; // 種別・項目名
  amount: number;
  tax: number;
}

/** その他費用。最大5行。 */
export interface QuotationOtherCost {
  id: string;
  label: string;
  amount: number;
}

/** t_quotation_data (TB_502)。 */
export interface Quotation {
  id: string;
  caseId: string;
  sendTo1: string;
  sendTo2?: string;
  amounts: QuotationAmountLine[];
  otherCosts: QuotationOtherCost[];
  memo?: string;
  pdfGeneratedAt?: Timestamp;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export function newQuotation(caseId: string, id: string, now: Timestamp): Quotation {
  return {
    id,
    caseId,
    sendTo1: "",
    amounts: [],
    otherCosts: [],
    createdAt: now,
    updatedAt: now,
  };
}
