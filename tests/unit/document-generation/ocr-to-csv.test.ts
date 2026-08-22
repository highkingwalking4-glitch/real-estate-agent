import { describe, it, expect } from "vitest";
import { ocrResultToCsvRows } from "@/lib/document-generation/ocr-to-csv";
import { toCsv } from "@/lib/document-generation/download";
import { kosekiFixture, saleContractFixture } from "@/lib/ocr/fixtures";

describe("ocrResultToCsvRows", () => {
  it("戸籍謄本OCR結果を項目/値の行に変換する", () => {
    const rows = ocrResultToCsvRows(kosekiFixture("sale"));
    expect(rows[0]).toEqual(["項目", "値"]);
    expect(rows.find((r) => r[0] === "氏名")?.[1]).toBe("山田太郎");
  });

  it("売買契約書OCR結果の土地・建物明細が行として出力される", () => {
    const rows = ocrResultToCsvRows(saleContractFixture());
    expect(rows.some((r) => String(r[0]).startsWith("土地"))).toBe(true);
    expect(rows.some((r) => String(r[0]).startsWith("建物"))).toBe(true);
  });
});

describe("toCsv", () => {
  it("カンマや改行を含む値をダブルクォートでエスケープする", () => {
    const csv = toCsv([["項目", "値"], ["備考", "a,b\nc"]]);
    expect(csv).toContain('"a,b\nc"');
  });
});
