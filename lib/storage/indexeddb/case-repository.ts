import { getDb } from "../db";
import type { Case } from "@/types";

export interface CaseRepository {
  list(): Promise<Case[]>;
  get(id: string): Promise<Case | undefined>;
  put(value: Case): Promise<Case>;
  remove(id: string): Promise<void>;
}

export const caseRepository: CaseRepository = {
  async list() {
    const db = await getDb();
    const all = await db.getAll("cases");
    return all.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  },
  async get(id: string) {
    const db = await getDb();
    return db.get("cases", id);
  },
  async put(value: Case) {
    const db = await getDb();
    await db.put("cases", value);
    return value;
  },
  async remove(id: string) {
    const db = await getDb();
    await db.delete("cases", id);
  },
};
