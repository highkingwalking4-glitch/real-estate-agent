import type { DateString, Timestamp } from "./common";

/**
 * 登記種別。設計書 m_registration_type (TB_101) 準拠。
 * "sale" = 売買原因による所有権移転登記, "mortgage" = 抵当権設定登記。
 * 相続(API_201/202はプレースホルダのみで実体設計なし)は対象外。docs/open-questions.md参照。
 */
export type RegistrationType = "sale" | "mortgage";

/** 案件（事件）の進行ステータス。SC0101画面設計書準拠。 */
export type CaseStatus = 0 | 1 | 2 | 3;
export const CASE_STATUS_LABEL: Record<CaseStatus, string> = {
  0: "書類確認中",
  1: "見積書作成済",
  2: "登記申請書作成済",
  3: "申請済",
};

/** t_event_info 相当。案件(事件)の基本情報。 */
export interface Case {
  id: string;
  /** 事件番号。10桁必須(alertMessage_02準拠)。 */
  caseNumber: string;
  caseManagementNumber?: string;
  caseName: string;
  status: CaseStatus;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface NewCaseInput {
  caseNumber: string;
  caseManagementNumber?: string;
  caseName: string;
  registrationType: RegistrationType;
  customerName: string;
  settlementDate: DateString;
  borrowers?: string;
  summary?: string;
}

/** t_registration_info 相当。1案件に1登記(MVPでは1案件=1登記として簡略化)。 */
export interface RegistrationInfo {
  id: string;
  caseId: string;
  registrationType: RegistrationType;
  customerName: string;
  sellerName?: string;
  buyerName?: string;
  location: string;
  /** 借入先。抵当権設定時に使用。 */
  borrowers?: string;
  summary?: string;
  settlementDate: DateString;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}
