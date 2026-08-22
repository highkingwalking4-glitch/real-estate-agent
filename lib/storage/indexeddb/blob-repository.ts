import { getDb } from "../db";

export const blobRepository = {
  async put(id: string, blob: Blob) {
    const db = await getDb();
    await db.put("documentBlobs", { id, blob });
  },
  async get(id: string): Promise<Blob | undefined> {
    const db = await getDb();
    const record = await db.get("documentBlobs", id);
    return record?.blob;
  },
  async remove(id: string) {
    const db = await getDb();
    await db.delete("documentBlobs", id);
  },
};
