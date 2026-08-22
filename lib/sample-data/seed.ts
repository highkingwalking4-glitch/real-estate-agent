import { newId, nowIso } from "@/lib/id";
import {
  caseService,
  actorRepository,
  propertyRepository,
  documentRepository,
  ocrResultRepository,
  consistencyCheckRepository,
  quotationRepository,
  registrationApplicationRepository,
  blobRepository,
  caseRepository,
  registrationRepository,
} from "@/lib/storage";
import { REPORT_TYPES_BY_REGISTRATION, getReportType } from "@/types/document";
import { ocrEngine } from "@/lib/ocr/mock-engine";
import { runConsistencyCheck } from "@/lib/consistency-check/engine";
import { calcRegistrationLicenseTax } from "@/lib/calculation/registration-license-tax";
import { summarizeTaxablePrice } from "@/lib/calculation/taxable-price";
import { manual } from "@/types/common";
import type {
  RegistrationType,
  Actor,
  LandProperty,
  BuildingProperty,
  KazeiShomeiOcr,
} from "@/types";

const SAMPLE_BLOB = new Blob(["sample-document-placeholder"], { type: "text/plain" });

async function seedDocumentsAndOcr(caseId: string, registrationType: RegistrationType) {
  const reportKeys = REPORT_TYPES_BY_REGISTRATION[registrationType];
  const ocrByKey: Record<string, unknown> = {};

  for (const key of reportKeys) {
    const def = getReportType(key);
    const documentId = newId();
    const blobId = newId();
    await blobRepository.put(blobId, SAMPLE_BLOB);
    await documentRepository.put({
      id: documentId,
      caseId,
      reportTypeKey: key,
      fileName: `${def.label}_サンプル.pdf`,
      fileType: "application/pdf",
      fileSize: SAMPLE_BLOB.size,
      blobId,
      uploadedAt: nowIso(),
      consistencyStatus: "unchecked",
    });
    const data = await ocrEngine.extract(key, SAMPLE_BLOB, { registrationType });
    await ocrResultRepository.put({
      id: newId(),
      documentId,
      caseId,
      reportTypeKey: key,
      data,
      extractedAt: nowIso(),
    });
    ocrByKey[key] = data;
  }

  // 全書類のOCR結果が揃った状態で整合性チェックを実行する。
  const allOcrRecords = await ocrResultRepository.listByCase(caseId);
  for (const doc of await documentRepository.listByCase(caseId)) {
    const def = getReportType(doc.reportTypeKey);
    if (!def.consistencyCheckImplemented) continue;
    const result = await runConsistencyCheck({
      caseId,
      documentId: doc.id,
      reportTypeKey: doc.reportTypeKey,
      ocrResults: allOcrRecords,
      getBlob: async (documentId) => {
        const document = await documentRepository.get(documentId);
        return document ? (await blobRepository.get(document.blobId)) ?? null : null;
      },
    });
    await consistencyCheckRepository.put(result);
    await documentRepository.put({ ...doc, consistencyStatus: result.overallOk ? "ok" : "ng" });
  }

  return ocrByKey;
}

export async function seedSaleCase(): Promise<string> {
  const { case: newCase } = await caseService.create({
    caseNumber: "0000000001",
    caseManagementNumber: "SAMPLE-SALE-001",
    caseName: "山田太郎 → 鈴木一郎 様（サンプル・売買）",
    registrationType: "sale",
    customerName: "鈴木一郎",
    settlementDate: "2026/03/20",
  });

  const obligor: Actor = {
    id: newId(),
    caseId: newCase.id,
    role: "obligor",
    name: "山田太郎",
    address: "東京都千代田区霞が関一丁目1番1号",
    createdAt: nowIso(),
    updatedAt: nowIso(),
  };
  const rightHolder: Actor = {
    id: newId(),
    caseId: newCase.id,
    role: "right_holder",
    name: "鈴木一郎",
    address: "東京都新宿区西新宿二丁目2番2号",
    residentVoteCode: "0000000001",
    createdAt: nowIso(),
    updatedAt: nowIso(),
  };
  const agent: Actor = {
    id: newId(),
    caseId: newCase.id,
    role: "agent",
    name: "司法書士 鈴木事務所 鈴木花子",
    address: "東京都港区虎ノ門一丁目1番1号",
    tel: "03-0000-0000",
    createdAt: nowIso(),
    updatedAt: nowIso(),
  };
  await Promise.all([actorRepository.put(obligor), actorRepository.put(rightHolder), actorRepository.put(agent)]);

  const land: LandProperty = {
    id: newId(),
    caseId: newCase.id,
    kind: "land",
    location: "東京都千代田区霞が関一丁目",
    groundNumber: "1番1",
    groundCategory: "宅地",
    area: 165.28,
    realEstateNumber: "1234567890123",
    createdAt: nowIso(),
    updatedAt: nowIso(),
  };
  const building: BuildingProperty = {
    id: newId(),
    caseId: newCase.id,
    kind: "building",
    location: "東京都千代田区霞が関一丁目1番地1",
    houseNumber: "1番1",
    types: "居宅",
    structure: "木造かわらぶき2階建",
    floorArea: 98.76,
    realEstateNumber: "1234567890124",
    createdAt: nowIso(),
    updatedAt: nowIso(),
  };
  await Promise.all([propertyRepository.put(land), propertyRepository.put(building)]);

  const ocrByKey = await seedDocumentsAndOcr(newCase.id, "sale");
  const kazei = ocrByKey["kazei_shomei"] as KazeiShomeiOcr;
  const taxablePrice = summarizeTaxablePrice(kazei);
  const tax = calcRegistrationLicenseTax(taxablePrice.total);

  await registrationApplicationRepository.put({
    id: newId(),
    caseId: newCase.id,
    registrationType: "sale",
    purposeOfRegistration: manual("所有権移転"),
    cause: manual("売買"),
    rightHolders: [{ id: newId(), name: rightHolder.name, address: rightHolder.address, residentVoteCode: rightHolder.residentVoteCode }],
    obligors: [{ id: newId(), name: obligor.name, address: obligor.address }],
    debtors: [],
    mortgagees: [],
    mortgagors: [],
    applicantAgents: [],
    agents: [{ id: newId(), name: agent.name, address: agent.address, tel: agent.tel }],
    attachedDocuments: ["登記原因証明情報", "住所証明情報", "代理権限証明情報"],
    nonProvisionReasons: [],
    taxablePrice,
    registrationLicenseTax: tax,
    lands: [land],
    buildings: [building],
    siteRights: [],
    exclusiveSections: [],
    applicationOffice: manual("東京法務局"),
    consistencyCheckResults: await consistencyCheckRepository.listByCase(newCase.id),
    createdAt: nowIso(),
    updatedAt: nowIso(),
  });

  await quotationRepository.put({
    id: newId(),
    caseId: newCase.id,
    sendTo1: "鈴木一郎 様",
    amounts: [
      { id: newId(), typeItemFlag: "fee", typeItem: "所有権移転登記 報酬", amount: 60000, tax: 6000 },
      { id: newId(), typeItemFlag: "tax", typeItem: "登録免許税", amount: tax.amount, tax: 0 },
    ],
    otherCosts: [{ id: newId(), label: "登記事項証明書 取得費用", amount: 1200 }],
    memo: "サンプルデータです。",
    createdAt: nowIso(),
    updatedAt: nowIso(),
  });

  return newCase.id;
}

export async function seedMortgageCase(): Promise<string> {
  const { case: newCase } = await caseService.create({
    caseNumber: "0000000002",
    caseManagementNumber: "SAMPLE-MORTGAGE-001",
    caseName: "佐藤花子 様（サンプル・抵当権設定）",
    registrationType: "mortgage",
    customerName: "佐藤花子",
    settlementDate: "2026/04/05",
    borrowers: "架空信用金庫株式会社",
  });

  const debtor: Actor = {
    id: newId(),
    caseId: newCase.id,
    role: "debtor",
    name: "佐藤花子",
    address: "大阪府大阪市北区梅田三丁目3番3号",
    createdAt: nowIso(),
    updatedAt: nowIso(),
  };
  const mortgagor: Actor = {
    id: newId(),
    caseId: newCase.id,
    role: "mortgagor",
    name: "佐藤花子",
    address: "大阪府大阪市北区梅田三丁目3番3号",
    createdAt: nowIso(),
    updatedAt: nowIso(),
  };
  const mortgagee: Actor = {
    id: newId(),
    caseId: newCase.id,
    role: "mortgagee",
    name: "架空信用金庫株式会社",
    address: "大阪府大阪市中央区本町四丁目4番4号",
    corporateName: "架空信用金庫株式会社",
    representative: "代表取締役 田中次郎",
    createdAt: nowIso(),
    updatedAt: nowIso(),
  };
  const applicantAgent: Actor = {
    id: newId(),
    caseId: newCase.id,
    role: "applicant_agent",
    name: "司法書士 鈴木事務所 鈴木花子",
    address: "東京都港区虎ノ門一丁目1番1号",
    tel: "03-0000-0000",
    createdAt: nowIso(),
    updatedAt: nowIso(),
  };
  await Promise.all([
    actorRepository.put(debtor),
    actorRepository.put(mortgagor),
    actorRepository.put(mortgagee),
    actorRepository.put(applicantAgent),
  ]);

  const land: LandProperty = {
    id: newId(),
    caseId: newCase.id,
    kind: "land",
    location: "大阪府大阪市北区梅田三丁目",
    groundNumber: "3番3",
    groundCategory: "宅地",
    area: 132.4,
    realEstateNumber: "9876543210123",
    createdAt: nowIso(),
    updatedAt: nowIso(),
  };
  const building: BuildingProperty = {
    id: newId(),
    caseId: newCase.id,
    kind: "building",
    location: "大阪府大阪市北区梅田三丁目3番地3",
    houseNumber: "3番3",
    types: "居宅",
    structure: "鉄骨造スレートぶき2階建",
    floorArea: 105.2,
    realEstateNumber: "9876543210124",
    createdAt: nowIso(),
    updatedAt: nowIso(),
  };
  await Promise.all([propertyRepository.put(land), propertyRepository.put(building)]);

  await seedDocumentsAndOcr(newCase.id, "mortgage");

  const claimAmount = 20_000_000;

  await registrationApplicationRepository.put({
    id: newId(),
    caseId: newCase.id,
    registrationType: "mortgage",
    purposeOfRegistration: manual("抵当権設定"),
    cause: manual("金銭消費貸借契約"),
    causeDate: manual("2026/04/01"),
    causeEvent: manual("金銭消費貸借契約による設定"),
    claimAmount: manual(claimAmount),
    interestRate: manual("年2.475%"),
    penaltyRate: manual("年14.5%"),
    rightHolders: [],
    obligors: [],
    debtors: [{ id: newId(), name: debtor.name, address: debtor.address }],
    mortgagees: [
      {
        id: newId(),
        address: mortgagee.address,
        corporateName: mortgagee.corporateName ?? mortgagee.name,
        representative: mortgagee.representative,
      },
    ],
    mortgagors: [{ id: newId(), name: mortgagor.name, address: mortgagor.address }],
    applicantAgents: [{ id: newId(), name: applicantAgent.name, address: applicantAgent.address, tel: applicantAgent.tel }],
    agents: [],
    attachedDocuments: ["登記原因証明情報", "資格証明情報", "代理権限証明情報"],
    nonProvisionReasons: [],
    taxablePrice: { total: claimAmount },
    registrationLicenseTax: calcRegistrationLicenseTax(claimAmount),
    lands: [land],
    buildings: [building],
    siteRights: [],
    exclusiveSections: [],
    applicationOffice: manual("大阪法務局"),
    consistencyCheckResults: await consistencyCheckRepository.listByCase(newCase.id),
    createdAt: nowIso(),
    updatedAt: nowIso(),
  });

  return newCase.id;
}

export async function clearAllSampleData(): Promise<void> {
  const cases = await caseRepository.list();
  for (const c of cases) {
    if (c.caseManagementNumber?.startsWith("SAMPLE-")) {
      await caseService.remove(c.id);
    }
  }
}

// registrationRepository is re-exported for potential future use (registration info editing screens).
export { registrationRepository };
