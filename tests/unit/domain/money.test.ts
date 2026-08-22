import { describe, it, expect } from "vitest";
import { normalizeAmount, formatYen, formatManYen } from "@/lib/domain/money";

describe("normalizeAmount", () => {
  it("カンマと円記号を除去して数値化する", () => {
    expect(normalizeAmount("1,234,567円")).toBe(1234567);
  });

  it("空文字はnullを返す", () => {
    expect(normalizeAmount("")).toBeNull();
  });

  it("数値化できない文字列はnullを返す", () => {
    expect(normalizeAmount("不明")).toBeNull();
  });
});

describe("formatYen / formatManYen", () => {
  it("3桁区切りで円表示する", () => {
    expect(formatYen(1234567)).toBe("1,234,567円");
  });

  it("万円単位に丸めて表示する", () => {
    expect(formatManYen(554000)).toBe("55万円");
  });
});
