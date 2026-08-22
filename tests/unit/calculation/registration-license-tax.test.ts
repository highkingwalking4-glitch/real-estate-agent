import { describe, it, expect } from "vitest";
import { calcRegistrationLicenseTax } from "@/lib/calculation/registration-license-tax";

describe("calcRegistrationLicenseTax", () => {
  it("課税標準額×20/1000で計算する(API_123記載の計算式)", () => {
    const result = calcRegistrationLicenseTax(27_700_000);
    expect(result.rate).toBe(20 / 1000);
    expect(result.amount).toBe(554_000);
    expect(result.basis).toBe(27_700_000);
    expect(result.formula).toContain("20/1000");
  });

  it("円未満の端数を切り捨てる", () => {
    const result = calcRegistrationLicenseTax(1234);
    // 1234 * 0.02 = 24.68 -> 24
    expect(result.amount).toBe(24);
  });

  it("負の値は0として扱う", () => {
    const result = calcRegistrationLicenseTax(-100);
    expect(result.basis).toBe(0);
    expect(result.amount).toBe(0);
  });

  it("小数の課税標準額を切り捨てて基準額とする", () => {
    const result = calcRegistrationLicenseTax(100.9);
    expect(result.basis).toBe(100);
  });
});
