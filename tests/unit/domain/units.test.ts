import { describe, it, expect } from "vitest";
import { tsuboToSquareMeters, normalizeAreaToSquareMeters } from "@/lib/domain/units";

describe("tsuboToSquareMeters", () => {
  it("1坪を約3.31㎡に変換する", () => {
    expect(tsuboToSquareMeters(1)).toBeCloseTo(3.31, 1);
  });
});

describe("normalizeAreaToSquareMeters", () => {
  it("㎡表記はそのまま数値化する", () => {
    expect(normalizeAreaToSquareMeters("165.28㎡")).toBe(165.28);
  });

  it("坪表記は㎡に変換する", () => {
    expect(normalizeAreaToSquareMeters("50坪")).toBeCloseTo(165.29, 1);
  });

  it("単位なしの数値もそのまま扱う", () => {
    expect(normalizeAreaToSquareMeters("100")).toBe(100);
  });

  it("数値化できない場合はnull", () => {
    expect(normalizeAreaToSquareMeters("不明")).toBeNull();
  });
});
