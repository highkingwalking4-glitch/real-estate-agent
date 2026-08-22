import type { Traceable } from "./common";
import type { ReportTypeKey } from "./document";

/**
 * 書類種別ごとのOCR抽出結果型。
 * 抽出項目は 【成果物】AP設計/02_詳細設計/04_LLMプロンプト/Sprint8_.../*.py のプロンプト定義に準拠。
 * 各フィールドはTraceable<T>で保持し、OCR由来かユーザー修正済みかを追跡できるようにする。
 */

export interface KosekiTohonOcr {
  reportTypeKey: "koseki_tohon";
  honseki: Traceable<string>; // 本籍
  name: Traceable<string>; // 氏名
}

export interface FamilyMember {
  name: string;
  kana?: string;
  relationshipToHouseholder: string; // 続柄
  birthDate?: string;
}

export interface JuminhyoOcr {
  reportTypeKey: "juminhyo";
  address: Traceable<string>;
  householder: Traceable<string>; // 世帯主
  issueDate: Traceable<string>;
  issuer: Traceable<string>; // 発行者
  /** 家族情報。設計書は44項目×最大9件だが、MVPでは代表項目に集約(docs/design-compliance-review.md参照)。 */
  familyMembers: FamilyMember[];
  myNumberPresent: boolean; // マイナンバー記載有無(alertMessage_07のNG判定に使用)
}

export interface InkanShomeiOcr {
  reportTypeKey: "inkan_shomei";
  name: Traceable<string>;
  address: Traceable<string>;
  issueDate: Traceable<string>;
  sealImageDetected: boolean; // 印鑑検出結果(モック)
}

export interface TorokuShikibetsuOcr {
  reportTypeKey: "toroku_shikibetsu_land" | "toroku_shikibetsu_building";
  propertyAddress: Traceable<string>;
  propertyNumber: Traceable<string>;
  houseNumber?: Traceable<string>; // 建物のみ
  receivedDate: Traceable<string>;
  receivedNumber: Traceable<string>;
  purposeOfRegistration: Traceable<string>;
  registeredHolderName: Traceable<string>;
  registeredHolderAddress: Traceable<string>;
}

export interface TokiJohoOcr {
  reportTypeKey: "toki_joho_land" | "toki_joho_building";
  propertyNumber: Traceable<string>;
  location: Traceable<string>;
  groundNumberOrHouseNumber: Traceable<string>;
  categoryOrType: Traceable<string>;
  areaOrStructure: Traceable<string>;
  ownerName: Traceable<string>;
  // 権利部(甲区・最終順位のみ)
  rankNumber: Traceable<string>;
  purpose: Traceable<string>;
  receivedDate: Traceable<string>;
  receivedNumber: Traceable<string>;
  transferCause: Traceable<string>;
  transferDate: Traceable<string>;
  holderAddress: Traceable<string>;
  holderName: Traceable<string>;
}

export interface KazeiShomeiLandItem {
  location: string;
  groundNumber: string;
  category: string;
  area: number;
  taxableStandardAmount: number;
}
export interface KazeiShomeiBuildingItem {
  location: string;
  houseNumber: string;
  types: string;
  structure: string;
  floorArea: number;
  landArea: number;
  taxableStandardAmount: number;
}
export interface KazeiShomeiOcr {
  reportTypeKey: "kazei_shomei";
  issueDate: Traceable<string>;
  lands: KazeiShomeiLandItem[];
  buildings: KazeiShomeiBuildingItem[];
}

export interface ReceiptOcr {
  reportTypeKey: "receipt";
  buyer: Traceable<string>;
  saleDateTime: Traceable<string>;
  landLocation?: Traceable<string>;
  landCategory?: Traceable<string>;
  landArea?: Traceable<number>;
  buildingHouseNumber?: Traceable<string>;
  buildingType?: Traceable<string>;
  buildingStructure?: Traceable<string>;
  buildingFloorArea?: Traceable<number>;
  sellerName: Traceable<string>;
  sellerAddress: Traceable<string>;
}

export interface PowerOfAttorneyAppointment {
  agentAddress: string;
  agentName: string;
  purposeOfRegistration: string;
  dateOfAppointment: string;
  clientAddress: string;
  clientName: string;
}
export interface PowerOfAttorneyOcr {
  reportTypeKey: "power_of_attorney";
  appointments: PowerOfAttorneyAppointment[];
  sealImageDetected: boolean;
}

export interface SaleContractLandItem {
  location: string;
  groundNumber: string;
  groundCategory: string;
  area: number;
  share?: string;
  remarks?: string;
}
export interface SaleContractBuildingItem {
  location: string;
  houseNumber: string;
  buildingName?: string;
  types: string;
  structure: string;
  floorArea: number;
  share?: string;
  remarks?: string;
}
export interface SaleContractSiteRightItem {
  location: string;
  groundCategory: string;
  area: number;
  shareRatio: string;
  siteRightType: string;
  remarks?: string;
}
export interface SaleContractPriceInfo {
  landPrice?: number;
  buildingPrice?: number;
  deposit?: number;
  intermediatePayment?: number;
  remainingPayment?: number;
  total: number;
}
export interface SaleContractPartyInfo {
  address: string;
  name: string;
  tel?: string;
  /** 法人の場合 */
  companyName?: string;
  representative?: string;
}
export interface SaleContractOcr {
  reportTypeKey: "sale_contract";
  title: Traceable<string>;
  seller: Traceable<SaleContractPartyInfo>;
  purchasers: Traceable<SaleContractPartyInfo[]>;
  lands: SaleContractLandItem[];
  buildings: SaleContractBuildingItem[];
  siteRights: SaleContractSiteRightItem[];
  priceInfo: SaleContractPriceInfo;
  ownershipTransferDate: Traceable<string>;
  contractDate: Traceable<string>;
  specialTerms?: Traceable<string>;
}

export interface LoanMortgageContractOcr {
  reportTypeKey: "loan_mortgage_contract";
  contractDate: Traceable<string>;
  contractType: Traceable<string>;
  claimAmount: Traceable<number>; // 債権額
  interestRate: Traceable<string>; // 利率
  penaltyRate: Traceable<string>; // 損害金利率
  loanExecutionDate: Traceable<string>;
  debtors: SaleContractPartyInfo[];
  mortgagees: SaleContractPartyInfo[];
  mortgagors: SaleContractPartyInfo[];
  lands: SaleContractLandItem[];
  buildings: SaleContractBuildingItem[];
}

export type OcrResult =
  | KosekiTohonOcr
  | JuminhyoOcr
  | InkanShomeiOcr
  | TorokuShikibetsuOcr
  | TokiJohoOcr
  | KazeiShomeiOcr
  | ReceiptOcr
  | PowerOfAttorneyOcr
  | SaleContractOcr
  | LoanMortgageContractOcr;

export interface OcrResultRecord {
  id: string;
  documentId: string;
  caseId: string;
  reportTypeKey: ReportTypeKey;
  data: OcrResult;
  extractedAt: string;
}
