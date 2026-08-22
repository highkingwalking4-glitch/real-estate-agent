import { z } from "zod";

const DATE_PATTERN = /^\d{4}\/\d{2}\/\d{2}$/;

/**
 * SC0101 申請データ選択画面の必須・桁数チェック。
 * alertMessage_01「事件名、登記種別、決済日は必須入力です。」
 * alertMessage_02「10桁の文字を入力してください。」(事件番号)
 */
export const newCaseSchema = z.object({
  caseNumber: z
    .string()
    .min(1, "事件番号を入力してください。")
    .length(10, "10桁の文字を入力してください。"),
  caseManagementNumber: z.string().optional(),
  caseName: z.string().min(1, "事件名は必須入力です。"),
  registrationType: z.enum(["sale", "mortgage"], {
    errorMap: () => ({ message: "登記種別は必須入力です。" }),
  }),
  customerName: z.string().min(1, "顧客名を入力してください。"),
  settlementDate: z
    .string()
    .min(1, "決済日は必須入力です。")
    .regex(DATE_PATTERN, "決済日は YYYY/MM/DD 形式で入力してください。"),
  borrowers: z.string().optional(),
  summary: z.string().optional(),
});

export type NewCaseFormValues = z.infer<typeof newCaseSchema>;
