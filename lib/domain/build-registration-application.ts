import { newId, nowIso } from "@/lib/id";
import {
  actorRepository,
  propertyRepository,
  ocrResultRepository,
  consistencyCheckRepository,
} from "@/lib/storage";
import { calcRegistrationLicenseTax } from "@/lib/calculation/registration-license-tax";
import { summarizeTaxablePrice } from "@/lib/calculation/taxable-price";
import { manual, ocr as ocrTrace } from "@/types/common";
import type {
  RegistrationApplication,
  RegistrationType,
  LandProperty,
  BuildingProperty,
  SiteRightProperty,
  ExclusiveSectionProperty,
  LoanMortgageContractOcr,
  KazeiShomeiOcr,
} from "@/types";

const DEFAULT_ATTACHED_DOCUMENTS: Record<RegistrationType, string[]> = {
  sale: ["登記原因証明情報", "住所証明情報", "代理権限証明情報"],
  mortgage: ["登記原因証明情報", "資格証明情報", "代理権限証明情報"],
};

/**
 * 「受領資料から登記申請書の作成」(SC0401)。
 * アップロード済み書類のOCR結果・当事者・不動産情報から登記申請書データを自動生成する。
 * 生成後もユーザーが画面上で修正可能(そのまま確定せず確認後に確定する設計)。
 */
export async function buildRegistrationApplicationFromCase(
  caseId: string,
  registrationType: RegistrationType
): Promise<RegistrationApplication> {
  const [actors, properties, ocrResults, consistencyCheckResults] = await Promise.all([
    actorRepository.listByCase(caseId),
    propertyRepository.listByCase(caseId),
    ocrResultRepository.listByCase(caseId),
    consistencyCheckRepository.listByCase(caseId),
  ]);

  const lands = properties.filter((p): p is LandProperty => p.kind === "land");
  const buildings = properties.filter((p): p is BuildingProperty => p.kind === "building");
  const siteRights = properties.filter((p): p is SiteRightProperty => p.kind === "site_right");
  const exclusiveSections = properties.filter((p): p is ExclusiveSectionProperty => p.kind === "exclusive_section");

  const loanContract = ocrResults.find((r) => r.reportTypeKey === "loan_mortgage_contract")?.data as
    | LoanMortgageContractOcr
    | undefined;
  const kazei = ocrResults.find((r) => r.reportTypeKey === "kazei_shomei")?.data as KazeiShomeiOcr | undefined;

  const isSale = registrationType === "sale";
  const now = nowIso();

  const taxablePrice = isSale
    ? summarizeTaxablePrice(kazei)
    : { total: loanContract?.claimAmount.value ?? 0 };

  return {
    id: newId(),
    caseId,
    registrationType,
    purposeOfRegistration: manual(isSale ? "所有権移転" : "抵当権設定"),
    cause: manual(isSale ? "売買" : loanContract?.contractType.value ?? "金銭消費貸借契約"),
    causeDate: isSale ? undefined : loanContract ? ocrTrace(loanContract.contractDate.value) : manual(""),
    causeEvent: isSale ? undefined : loanContract ? ocrTrace(loanContract.contractType.value) : manual(""),
    claimAmount: isSale ? undefined : loanContract ? ocrTrace(loanContract.claimAmount.value) : manual(0),
    interestRate: isSale ? undefined : loanContract ? ocrTrace(loanContract.interestRate.value) : manual(""),
    penaltyRate: isSale ? undefined : loanContract ? ocrTrace(loanContract.penaltyRate.value) : manual(""),

    rightHolders: isSale
      ? actors
          .filter((a) => a.role === "right_holder")
          .map((a) => ({ id: newId(), name: a.name, address: a.address, residentVoteCode: a.residentVoteCode }))
      : [],
    obligors: isSale
      ? actors.filter((a) => a.role === "obligor").map((a) => ({ id: newId(), name: a.name, address: a.address }))
      : [],
    debtors: isSale ? [] : actors.filter((a) => a.role === "debtor").map((a) => ({ id: newId(), name: a.name, address: a.address })),
    mortgagees: isSale
      ? []
      : actors
          .filter((a) => a.role === "mortgagee")
          .map((a) => ({ id: newId(), corporateNumber: a.corporateNumber, address: a.address, corporateName: a.corporateName ?? a.name, representative: a.representative })),
    mortgagors: isSale
      ? []
      : actors.filter((a) => a.role === "mortgagor").map((a) => ({ id: newId(), name: a.name, address: a.address })),
    applicantAgents: isSale
      ? []
      : actors
          .filter((a) => a.role === "applicant_agent")
          .map((a) => ({ id: newId(), name: a.name, address: a.address, tel: a.tel })),
    agents: isSale
      ? actors.filter((a) => a.role === "agent").map((a) => ({ id: newId(), name: a.name, address: a.address, tel: a.tel }))
      : [],

    attachedDocuments: DEFAULT_ATTACHED_DOCUMENTS[registrationType],
    nonProvisionReasons: [],

    taxablePrice,
    registrationLicenseTax: calcRegistrationLicenseTax(taxablePrice.total),

    lands,
    buildings,
    siteRights,
    exclusiveSections,

    applicationOffice: manual(""),
    consistencyCheckResults,

    createdAt: now,
    updatedAt: now,
  };
}
