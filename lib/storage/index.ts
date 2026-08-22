import type {
  Case,
  RegistrationInfo,
  Actor,
  Property,
  DocumentUpload,
  OcrResultRecord,
  ConsistencyCheckResult,
  Quotation,
  RegistrationApplication,
  ClericalError,
  NewCaseInput,
} from "@/types";
import { newId, nowIso } from "@/lib/id";
import { createCaseScopedRepository } from "./indexeddb/case-scoped-repository";
import { caseRepository } from "./indexeddb/case-repository";
import { blobRepository } from "./indexeddb/blob-repository";

export const registrationRepository = createCaseScopedRepository<RegistrationInfo>("registrations");
export const actorRepository = createCaseScopedRepository<Actor>("actors");
export const propertyRepository = createCaseScopedRepository<Property>("properties");
export const documentRepository = createCaseScopedRepository<DocumentUpload>("documents");
export const ocrResultRepository = createCaseScopedRepository<OcrResultRecord>("ocrResults");
export const consistencyCheckRepository = createCaseScopedRepository<ConsistencyCheckResult>("consistencyChecks");
export const quotationRepository = createCaseScopedRepository<Quotation>("quotations");
export const registrationApplicationRepository = createCaseScopedRepository<RegistrationApplication>(
  "registrationApplications"
);
export const clericalErrorRepository = createCaseScopedRepository<ClericalError>("clericalErrors");

export { caseRepository, blobRepository };

const CASE_SCOPED_REPOSITORIES = [
  registrationRepository,
  actorRepository,
  propertyRepository,
  documentRepository,
  ocrResultRepository,
  consistencyCheckRepository,
  quotationRepository,
  registrationApplicationRepository,
  clericalErrorRepository,
];

/** 案件(事件)単位のユースケース: 新規作成・複製・カスケード削除。 */
export const caseService = {
  async create(input: NewCaseInput): Promise<{ case: Case; registration: RegistrationInfo }> {
    const now = nowIso();
    const caseId = newId();
    const newCase: Case = {
      id: caseId,
      caseNumber: input.caseNumber,
      caseManagementNumber: input.caseManagementNumber,
      caseName: input.caseName,
      status: 0,
      createdAt: now,
      updatedAt: now,
    };
    const registration: RegistrationInfo = {
      id: newId(),
      caseId,
      registrationType: input.registrationType,
      customerName: input.customerName,
      location: "",
      borrowers: input.borrowers,
      summary: input.summary,
      settlementDate: input.settlementDate,
      createdAt: now,
      updatedAt: now,
    };
    await caseRepository.put(newCase);
    await registrationRepository.put(registration);
    return { case: newCase, registration };
  },

  async remove(caseId: string): Promise<void> {
    const documents = await documentRepository.listByCase(caseId);
    for (const doc of documents) {
      await blobRepository.remove(doc.blobId);
    }
    await Promise.all(CASE_SCOPED_REPOSITORIES.map((repo) => repo.removeByCase(caseId)));
    await caseRepository.remove(caseId);
  },

  async duplicate(caseId: string): Promise<Case> {
    const original = await caseRepository.get(caseId);
    if (!original) throw new Error("案件が見つかりません");
    const now = nowIso();
    const newCaseId = newId();
    const duplicated: Case = {
      ...original,
      id: newCaseId,
      caseName: `${original.caseName}（複製）`,
      status: 0,
      createdAt: now,
      updatedAt: now,
    };
    await caseRepository.put(duplicated);

    const registrations = await registrationRepository.listByCase(caseId);
    for (const reg of registrations) {
      await registrationRepository.put({ ...reg, id: newId(), caseId: newCaseId, createdAt: now, updatedAt: now });
    }
    const actors = await actorRepository.listByCase(caseId);
    for (const actor of actors) {
      await actorRepository.put({ ...actor, id: newId(), caseId: newCaseId, createdAt: now, updatedAt: now });
    }
    const properties = await propertyRepository.listByCase(caseId);
    for (const property of properties) {
      await propertyRepository.put({ ...property, id: newId(), caseId: newCaseId, createdAt: now, updatedAt: now });
    }
    // 書類・OCR結果・整合性チェック・見積書・登記申請書は複製せず、新規案件として書類確認からやり直す設計とする。
    return duplicated;
  },
};
