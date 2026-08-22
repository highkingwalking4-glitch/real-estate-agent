import type { Timestamp } from "./common";
import type { ReportTypeKey } from "./document";

export type ComparisonLogic = "date" | "string" | "seal" | "contains" | "number";

/**
 * 整合性チェック項目1件。t_consistency_check_result (TB_499) 準拠。
 * 根拠追跡: 比較元の値・比較先(他書類)の値・使用した比較ロジックをセットで保持する。
 */
export interface ConsistencyCheckItem {
  itemName: string; // 項目名(日本語)
  sourceValue: string; // このドキュメントでの値
  targetDocCategory: string; // 比較対象の書類種別ラベル
  targetItemName: string;
  targetValue: string; // 比較対象書類での値
  comparisonLogic: ComparisonLogic;
  result: boolean;
  message?: string; // NG理由メッセージ
}

export interface ConsistencyCheckResult {
  id: string;
  caseId: string;
  documentId: string;
  reportTypeKey: ReportTypeKey;
  checkedAt: Timestamp;
  items: ConsistencyCheckItem[];
  overallOk: boolean;
  /** 個人番号(マイナンバー)記載チェック(住民票のみ、alertMessage_07)。 */
  myNumberDetected?: boolean;
}
