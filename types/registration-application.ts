import type { Traceable, Timestamp } from "./common";
import type { RegistrationType } from "./case";
import type { LandProperty, BuildingProperty, SiteRightProperty, ExclusiveSectionProperty } from "./property";
import type { ConsistencyCheckResult } from "./consistency-check";

/** t_registration_holder (TB_507)。売買時のみ表示。 */
export interface RightHolderDetail {
  id: string;
  name: string;
  address: string;
  residentVoteCode?: string;
}

/** t_registration_duty (TB_506)。売買時のみ表示。 */
export interface ObligorDetail {
  id: string;
  name: string;
  address: string;
}

/** t_registration_debtor (TB_104)。抵当権設定時のみ。 */
export interface DebtorDetail {
  id: string;
  name: string;
  address: string;
}

/** t_registration_mortgagee (TB_105)。抵当権設定時のみ。 */
export interface MortgageeDetail {
  id: string;
  corporateNumber?: string;
  address: string;
  corporateName: string;
  representative?: string;
}

/** t_registration_mortgagor (TB_106)。抵当権設定時のみ。 */
export interface MortgagorDetail {
  id: string;
  name: string;
  address: string;
}

/** t_registration_applicant_agent (TB_107)。抵当権設定時のみ。 */
export interface ApplicantAgentDetail {
  id: string;
  name: string;
  address: string;
  tel?: string;
}

/** 代理人。売買時のみ表示。 */
export interface AgentDetail {
  id: string;
  name: string;
  address: string;
  tel?: string;
}

export interface RegistrationTaxInfo {
  /** 課税標準額(基準となった額) */
  basis: number;
  /** 適用税率。設計書に明記された 20/1000 の単一税率のみ実装(docs/open-questions.md #5)。 */
  rate: number;
  amount: number;
  /** 計算式の説明文。UI上で根拠として表示する。 */
  formula: string;
}

export interface TaxablePriceInfo {
  land?: number;
  building?: number;
  total: number;
}

/**
 * 登記申請書(SC0501)の集約データ。t_registration_data (TB_503) を中心に
 * TB_506/507/104-108, 土地/建物/敷地権/専有部分明細 を1つにまとめたドメイン型。
 * 約85項目を役割別セクションに分割して保持する。
 */
export interface RegistrationApplication {
  id: string;
  caseId: string;
  registrationType: RegistrationType;

  // --- 登記の目的・原因 ---
  purposeOfRegistration: Traceable<string>;
  cause: Traceable<string>; // 売買時: "原因"固定表示 / 抵当権設定時: 原因日時+原因事象
  causeDate?: Traceable<string>; // 抵当権設定のみ
  causeEvent?: Traceable<string>; // 抵当権設定のみ

  // --- 抵当権設定固有 ---
  claimAmount?: Traceable<number>; // 債権額
  interestRate?: Traceable<string>;
  interestCalculationRule?: Traceable<string>;
  penaltyRate?: Traceable<string>;
  penaltyCalculationRule?: Traceable<string>;

  // --- 当事者(役割ごとに登記種別で出し分け) ---
  rightHolders: RightHolderDetail[]; // 売買のみ
  obligors: ObligorDetail[]; // 売買のみ
  debtors: DebtorDetail[]; // 抵当権設定のみ
  mortgagees: MortgageeDetail[]; // 抵当権設定のみ
  mortgagors: MortgagorDetail[]; // 抵当権設定のみ
  applicantAgents: ApplicantAgentDetail[]; // 抵当権設定のみ
  agents: AgentDetail[]; // 売買のみ

  // --- 添付情報 ---
  attachedDocuments: string[]; // チェックボックス選択済みカテゴリ
  attachedDocumentsOther?: string;
  nonProvisionReasons: string[]; // 登記識別情報提供不可理由
  nonProvisionReasonOther?: string;

  // --- 課税・税額 ---
  taxablePrice: TaxablePriceInfo;
  registrationLicenseTax: RegistrationTaxInfo;

  // --- 不動産の表示 ---
  lands: LandProperty[];
  buildings: BuildingProperty[];
  siteRights: SiteRightProperty[]; // 建物登記時のみ表示
  exclusiveSections: ExclusiveSectionProperty[]; // 抵当権設定(区分建物)のみ

  // --- 申請情報 ---
  applicationDate?: Traceable<string>;
  applicationOffice?: Traceable<string>; // 申請先法務局
  registrationCertificateDeliveryMethod?: string; // 登記完了証の交付方法(抵当権設定のみ)

  // --- 整合性チェック結果 ---
  consistencyCheckResults: ConsistencyCheckResult[];

  pdfGeneratedAt?: Timestamp;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}
