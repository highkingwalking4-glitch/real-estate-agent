import { describe, it, expect } from "vitest";
import { runConsistencyCheck } from "@/lib/consistency-check/engine";
import { saleContractFixture, inkanShomeiFixture, juminhyoFixture } from "@/lib/ocr/fixtures";
import type { OcrResultRecord } from "@/types";

function record(id: string, docId: string, data: OcrResultRecord["data"]): OcrResultRecord {
  return { id, documentId: docId, caseId: "case-1", reportTypeKey: data.reportTypeKey, data, extractedAt: "2026-01-01" };
}

describe("runConsistencyCheck", () => {
  it("義務者氏名・住所が一致していればOKになる(売買契約書 vs 印鑑証明書)", async () => {
    const sale = saleContractFixture();
    const inkan = inkanShomeiFixture("sale");
    const records = [record("r1", "doc-sale", sale), record("r2", "doc-inkan", inkan)];

    const result = await runConsistencyCheck({
      caseId: "case-1",
      documentId: "doc-sale",
      reportTypeKey: "sale_contract",
      ocrResults: records,
      getBlob: async () => null,
    });

    expect(result.overallOk).toBe(true);
    expect(result.items.length).toBeGreaterThan(0);
  });

  it("義務者氏名が食い違うとNGになり、理由が記録される", async () => {
    const sale = saleContractFixture();
    sale.seller.value.name = "山田次郎"; // 印鑑証明書は「山田太郎」のまま
    const inkan = inkanShomeiFixture("sale");
    const records = [record("r1", "doc-sale", sale), record("r2", "doc-inkan", inkan)];

    const result = await runConsistencyCheck({
      caseId: "case-1",
      documentId: "doc-sale",
      reportTypeKey: "sale_contract",
      ocrResults: records,
      getBlob: async () => null,
    });

    expect(result.overallOk).toBe(false);
    const ngItem = result.items.find((i) => i.itemName === "義務者氏名");
    expect(ngItem?.result).toBe(false);
  });

  it("マイナンバー記載ありの住民票はNGになる(alertMessage_07)", async () => {
    const juminhyo = juminhyoFixture("sale");
    juminhyo.myNumberPresent = true;
    const records = [record("r1", "doc-juminhyo", juminhyo)];

    const result = await runConsistencyCheck({
      caseId: "case-1",
      documentId: "doc-juminhyo",
      reportTypeKey: "juminhyo",
      ocrResults: records,
      getBlob: async () => null,
    });

    expect(result.overallOk).toBe(false);
    expect(result.myNumberDetected).toBe(true);
  });

  it("整合性チェック未実装の書類(金銭消費貸借契約書)は空の結果を返す", async () => {
    const result = await runConsistencyCheck({
      caseId: "case-1",
      documentId: "doc-loan",
      reportTypeKey: "loan_mortgage_contract",
      ocrResults: [],
      getBlob: async () => null,
    });
    expect(result.items).toHaveLength(0);
  });
});
