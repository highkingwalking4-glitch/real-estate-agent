import { describe, it, expect } from "vitest";
import { compareValues } from "@/lib/consistency-check/compare";

describe("compareValues", () => {
  it("string比較: 表記ゆれがあっても一致と判定する", async () => {
    const result = await compareValues("東京都千代田区霞が関１丁目1番1号", "東京都千代田区霞が関1丁目1-1", "string");
    expect(result.result).toBe(true);
  });

  it("string比較: 不一致の場合はエラーメッセージを返す", async () => {
    const result = await compareValues("山田太郎", "山田次郎", "string");
    expect(result.result).toBe(false);
    expect(result.message).toContain("山田太郎");
    expect(result.message).toContain("山田次郎");
  });

  it("date比較: 和暦と西暦の表記違いを吸収する", async () => {
    const result = await compareValues("2026/03/15", "令和8年3月15日", "date");
    expect(result.result).toBe(true);
  });

  it("contains比較: 部分一致を判定する", async () => {
    const result = await compareValues("霞が関一丁目", "東京都千代田区霞が関一丁目1番1号", "contains");
    expect(result.result).toBe(true);
  });

  it("seal比較: 画像が無い場合は不一致とする", async () => {
    const result = await compareValues("", "", "seal", { source: null, target: null });
    expect(result.result).toBe(false);
  });

  it("seal比較: 両方の画像があればモック実装は一致と判定する", async () => {
    const blob = new Blob(["dummy"]);
    const result = await compareValues("", "", "seal", { source: blob, target: blob });
    expect(result.result).toBe(true);
  });
});
