import { describe, it, expect } from "vitest";
import { newCaseSchema } from "@/lib/validation/case";

const validInput = {
  caseNumber: "0000000001",
  caseName: "テスト事件",
  registrationType: "sale" as const,
  customerName: "テスト太郎",
  settlementDate: "2026/03/20",
};

describe("newCaseSchema", () => {
  it("正しい入力は検証を通過する", () => {
    const result = newCaseSchema.safeParse(validInput);
    expect(result.success).toBe(true);
  });

  it("事件番号が10桁でない場合はalertMessage_02相当のエラーになる", () => {
    const result = newCaseSchema.safeParse({ ...validInput, caseNumber: "123" });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toContain("10桁");
    }
  });

  it("事件名が空の場合はエラーになる", () => {
    const result = newCaseSchema.safeParse({ ...validInput, caseName: "" });
    expect(result.success).toBe(false);
  });

  it("決済日の形式が不正な場合はエラーになる", () => {
    const result = newCaseSchema.safeParse({ ...validInput, settlementDate: "2026-03-20" });
    expect(result.success).toBe(false);
  });

  it("登記種別が不正な値の場合はエラーになる", () => {
    const result = newCaseSchema.safeParse({ ...validInput, registrationType: "inheritance" });
    expect(result.success).toBe(false);
  });
});
