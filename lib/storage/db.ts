import { openDB, type DBSchema, type IDBPDatabase } from "idb";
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
} from "@/types";

/**
 * IndexedDBスキーマ。案件(caseId)単位でカスケード削除できるよう、
 * cases以外の全ストアに caseId インデックスを持たせる。
 * 将来サーバDB移行時は lib/storage/repository.ts のinterfaceのみを実装し直せばよい。
 */
export interface AppDBSchema extends DBSchema {
  cases: { key: string; value: Case };
  registrations: { key: string; value: RegistrationInfo; indexes: { caseId: string } };
  actors: { key: string; value: Actor; indexes: { caseId: string } };
  properties: { key: string; value: Property; indexes: { caseId: string } };
  documents: { key: string; value: DocumentUpload; indexes: { caseId: string } };
  documentBlobs: { key: string; value: { id: string; blob: Blob } };
  ocrResults: { key: string; value: OcrResultRecord; indexes: { caseId: string; documentId: string } };
  consistencyChecks: { key: string; value: ConsistencyCheckResult; indexes: { caseId: string; documentId: string } };
  quotations: { key: string; value: Quotation; indexes: { caseId: string } };
  registrationApplications: { key: string; value: RegistrationApplication; indexes: { caseId: string } };
  clericalErrors: { key: string; value: ClericalError; indexes: { caseId: string } };
}

const DB_NAME = "realty-registration-support";
const DB_VERSION = 1;

let dbPromise: Promise<IDBPDatabase<AppDBSchema>> | null = null;

export function getDb(): Promise<IDBPDatabase<AppDBSchema>> {
  if (typeof indexedDB === "undefined") {
    throw new Error("IndexedDB is not available in this environment");
  }
  if (!dbPromise) {
    dbPromise = openDB<AppDBSchema>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        db.createObjectStore("cases", { keyPath: "id" });

        const registrations = db.createObjectStore("registrations", { keyPath: "id" });
        registrations.createIndex("caseId", "caseId");

        const actors = db.createObjectStore("actors", { keyPath: "id" });
        actors.createIndex("caseId", "caseId");

        const properties = db.createObjectStore("properties", { keyPath: "id" });
        properties.createIndex("caseId", "caseId");

        const documents = db.createObjectStore("documents", { keyPath: "id" });
        documents.createIndex("caseId", "caseId");

        db.createObjectStore("documentBlobs", { keyPath: "id" });

        const ocrResults = db.createObjectStore("ocrResults", { keyPath: "id" });
        ocrResults.createIndex("caseId", "caseId");
        ocrResults.createIndex("documentId", "documentId");

        const consistencyChecks = db.createObjectStore("consistencyChecks", { keyPath: "id" });
        consistencyChecks.createIndex("caseId", "caseId");
        consistencyChecks.createIndex("documentId", "documentId");

        const quotations = db.createObjectStore("quotations", { keyPath: "id" });
        quotations.createIndex("caseId", "caseId");

        const registrationApplications = db.createObjectStore("registrationApplications", { keyPath: "id" });
        registrationApplications.createIndex("caseId", "caseId");

        const clericalErrors = db.createObjectStore("clericalErrors", { keyPath: "id" });
        clericalErrors.createIndex("caseId", "caseId");
      },
    });
  }
  return dbPromise;
}

/** テスト用: DBハンドルをリセットする(fake-indexeddbで各テストを独立させるため)。 */
export function resetDbForTests() {
  dbPromise = null;
}
