import type { ConsistencyCheckResult, OcrResultRecord, ReportTypeKey } from "@/types";
import { newId, nowIso } from "@/lib/id";
import { buildConsistencyCheckItems } from "./rules";
import { getReportType } from "@/types/document";
import { findOcr } from "./lookup";

type GetBlob = (documentId: string) => Promise<Blob | null>;

export interface RunConsistencyCheckInput {
  caseId: string;
  documentId: string;
  reportTypeKey: ReportTypeKey;
  ocrResults: OcrResultRecord[];
  getBlob: GetBlob;
}

/**
 * 整合性チェックの実行。前処理→正規化→比較のパイプライン(rules.ts)を実行し、
 * 結果をConsistencyCheckResultとして返す(呼び出し側で永続化する)。
 */
export async function runConsistencyCheck(input: RunConsistencyCheckInput): Promise<ConsistencyCheckResult> {
  const { caseId, documentId, reportTypeKey, ocrResults, getBlob } = input;
  const reportType = getReportType(reportTypeKey);

  if (!reportType.consistencyCheckImplemented) {
    return {
      id: newId(),
      caseId,
      documentId,
      reportTypeKey,
      checkedAt: nowIso(),
      items: [],
      overallOk: false,
    };
  }

  const items = await buildConsistencyCheckItems(reportTypeKey, ocrResults, getBlob);

  let myNumberDetected: boolean | undefined;
  if (reportTypeKey === "juminhyo") {
    const juminhyo = findOcr(ocrResults, "juminhyo");
    myNumberDetected = juminhyo?.myNumberPresent ?? false;
    if (myNumberDetected) {
      items.push({
        itemName: "個人番号記載チェック",
        sourceValue: "記載あり",
        targetDocCategory: "住民票",
        targetItemName: "個人番号記載チェック",
        targetValue: "記載なし であるべき",
        comparisonLogic: "string",
        result: false,
        message: "読取書類にマイナンバーが記載されています。（alertMessage_07）",
      });
    }
  }

  const overallOk = items.every((i) => i.result);

  return {
    id: newId(),
    caseId,
    documentId,
    reportTypeKey,
    checkedAt: nowIso(),
    items,
    overallOk,
    myNumberDetected,
  };
}
