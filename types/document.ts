import type { Timestamp } from "./common";
import type { RegistrationType } from "./case";

/**
 * 帳票種別キー。【不動産登記】書類OCR識別設計書.xlsx シート4の対応表(帳票種別ID1〜14)に準拠。
 * report_type_id: 1=sale_contract, 2=koseki_tohon, 3=juminhyo, 4=inkan_shomei,
 * 5=toroku_shikibetsu_land, 6=toroku_shikibetsu_building, 7=kazei_shomei,
 * 8=toki_joho_land, 9=toki_joho_building, 10=receipt, 11=power_of_attorney, 14=loan_mortgage_contract
 */
export type ReportTypeKey =
  | "sale_contract"
  | "koseki_tohon"
  | "juminhyo"
  | "inkan_shomei"
  | "toroku_shikibetsu_land"
  | "toroku_shikibetsu_building"
  | "kazei_shomei"
  | "toki_joho_land"
  | "toki_joho_building"
  | "receipt"
  | "power_of_attorney"
  | "loan_mortgage_contract";

export type OcrModel = "gpt-4o" | "gemini-2.0";
export type ManagementUnit = "event" | "registration";

export interface ReportTypeDefinition {
  key: ReportTypeKey;
  /** 設計書上の帳票種別ID(数値)。 */
  reportTypeId: number;
  label: string;
  screenId: string;
  managementUnit: ManagementUnit;
  ocrModel: OcrModel;
  /** この書類の整合性チェックが設計書上「未実装」と明記されているか(SC0213)。 */
  consistencyCheckImplemented: boolean;
}

/** 【不動産登記】書類OCR識別設計書.xlsx シート4 + 画面一覧.xlsx 準拠のマスタ定義。 */
export const REPORT_TYPES: ReportTypeDefinition[] = [
  { key: "sale_contract", reportTypeId: 1, label: "売買契約書", screenId: "SC0202", managementUnit: "event", ocrModel: "gpt-4o", consistencyCheckImplemented: true },
  { key: "koseki_tohon", reportTypeId: 2, label: "戸籍謄本", screenId: "SC0203", managementUnit: "event", ocrModel: "gpt-4o", consistencyCheckImplemented: true },
  { key: "juminhyo", reportTypeId: 3, label: "住民票", screenId: "SC0204", managementUnit: "event", ocrModel: "gpt-4o", consistencyCheckImplemented: true },
  { key: "inkan_shomei", reportTypeId: 4, label: "印鑑証明書", screenId: "SC0205", managementUnit: "event", ocrModel: "gemini-2.0", consistencyCheckImplemented: true },
  { key: "toroku_shikibetsu_land", reportTypeId: 5, label: "登記識別情報(土地)", screenId: "SC0206", managementUnit: "registration", ocrModel: "gemini-2.0", consistencyCheckImplemented: true },
  { key: "toroku_shikibetsu_building", reportTypeId: 6, label: "登記識別情報(建物)", screenId: "SC0207", managementUnit: "registration", ocrModel: "gemini-2.0", consistencyCheckImplemented: true },
  { key: "kazei_shomei", reportTypeId: 7, label: "課税証明書", screenId: "SC0208", managementUnit: "event", ocrModel: "gpt-4o", consistencyCheckImplemented: true },
  { key: "toki_joho_land", reportTypeId: 8, label: "登記情報提供サービス(土地)", screenId: "SC0209", managementUnit: "registration", ocrModel: "gemini-2.0", consistencyCheckImplemented: true },
  { key: "toki_joho_building", reportTypeId: 9, label: "登記情報提供サービス(建物)", screenId: "SC0210", managementUnit: "registration", ocrModel: "gemini-2.0", consistencyCheckImplemented: true },
  { key: "receipt", reportTypeId: 10, label: "領収書", screenId: "SC0211", managementUnit: "event", ocrModel: "gpt-4o", consistencyCheckImplemented: true },
  { key: "power_of_attorney", reportTypeId: 11, label: "委任状", screenId: "SC0212", managementUnit: "event", ocrModel: "gpt-4o", consistencyCheckImplemented: true },
  { key: "loan_mortgage_contract", reportTypeId: 14, label: "金銭消費貸借兼抵当権設定契約書", screenId: "SC0213", managementUnit: "event", ocrModel: "gpt-4o", consistencyCheckImplemented: false },
];

export function getReportType(key: ReportTypeKey): ReportTypeDefinition {
  const def = REPORT_TYPES.find((r) => r.key === key);
  if (!def) throw new Error(`unknown report type: ${key}`);
  return def;
}

/** 登記種別ごとに表示する書類タブ。SC0201画面設計書準拠。 */
export const REPORT_TYPES_BY_REGISTRATION: Record<RegistrationType, ReportTypeKey[]> = {
  sale: [
    "sale_contract",
    "koseki_tohon",
    "juminhyo",
    "inkan_shomei",
    "toroku_shikibetsu_land",
    "toroku_shikibetsu_building",
    "kazei_shomei",
    "toki_joho_land",
    "toki_joho_building",
    "receipt",
    "power_of_attorney",
  ],
  mortgage: [
    "loan_mortgage_contract",
    "koseki_tohon",
    "juminhyo",
    "inkan_shomei",
    "toroku_shikibetsu_land",
    "toroku_shikibetsu_building",
    "toki_joho_land",
    "toki_joho_building",
    "power_of_attorney",
  ],
};

export type ConsistencyStatus = "unchecked" | "ok" | "ng" | "not_implemented";

/** アップロードされた書類1件。t_〜(正本テーブル)+file_uuid相当のメタ情報。 */
export interface DocumentUpload {
  id: string;
  caseId: string;
  reportTypeKey: ReportTypeKey;
  fileName: string;
  fileType: string;
  fileSize: number;
  /** IndexedDBに保存したBlobの参照キー。 */
  blobId: string;
  uploadedAt: Timestamp;
  consistencyStatus: ConsistencyStatus;
}
