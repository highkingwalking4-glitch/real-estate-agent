import type { IDBPDatabase, StoreNames } from "idb";
import type { AppDBSchema } from "../db";
import { getDb } from "../db";
import type { CaseScopedRepository } from "../repository";

type CaseScopedStoreName = Exclude<StoreNames<AppDBSchema>, "cases" | "documentBlobs">;

/** caseId インデックスを持つストア共通のIndexedDBリポジトリ実装。 */
export function createCaseScopedRepository<T extends { id: string; caseId: string }>(
  storeName: CaseScopedStoreName
): CaseScopedRepository<T> {
  async function db(): Promise<IDBPDatabase<AppDBSchema>> {
    return getDb();
  }

  return {
    async listByCase(caseId: string) {
      const database = await db();
      return (await database.getAllFromIndex(storeName, "caseId", caseId)) as unknown as T[];
    },
    async get(id: string) {
      const database = await db();
      return (await database.get(storeName, id)) as unknown as T | undefined;
    },
    async put(value: T) {
      const database = await db();
      await database.put(storeName, value as never);
      return value;
    },
    async remove(id: string) {
      const database = await db();
      await database.delete(storeName, id);
    },
    async removeByCase(caseId: string) {
      const database = await db();
      const tx = database.transaction(storeName, "readwrite");
      const index = tx.store.index("caseId");
      for await (const cursor of index.iterate(caseId)) {
        await cursor.delete();
      }
      await tx.done;
    },
  };
}
