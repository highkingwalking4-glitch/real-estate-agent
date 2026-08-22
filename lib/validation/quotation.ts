import { z } from "zod";
import { MAX_QUOTATION_AMOUNT_LINES, MAX_QUOTATION_OTHER_COST_LINES } from "@/lib/calculation/quotation-amount";

export const quotationAmountLineSchema = z.object({
  id: z.string(),
  typeItemFlag: z.enum(["fee", "tax"]),
  typeItem: z.string().min(1, "種別・項目を入力してください。"),
  amount: z.number().min(0, "金額は0以上で入力してください。"),
  tax: z.number().min(0),
});

export const quotationOtherCostSchema = z.object({
  id: z.string(),
  label: z.string().min(1, "項目名を入力してください。"),
  amount: z.number().min(0),
});

export const quotationSchema = z.object({
  sendTo1: z.string().min(1, "宛先1は必須入力です。"),
  sendTo2: z.string().optional(),
  amounts: z.array(quotationAmountLineSchema).max(MAX_QUOTATION_AMOUNT_LINES, `明細は最大${MAX_QUOTATION_AMOUNT_LINES}行までです。`),
  otherCosts: z
    .array(quotationOtherCostSchema)
    .max(MAX_QUOTATION_OTHER_COST_LINES, `その他費用は最大${MAX_QUOTATION_OTHER_COST_LINES}行までです。`),
  memo: z.string().optional(),
});

export type QuotationFormValues = z.infer<typeof quotationSchema>;
