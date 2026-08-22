/**
 * リポジトリの共通インターフェース。UIはこのインターフェースにのみ依存し、
 * 実装(現在はIndexedDB)を意識しない。将来サーバDBへ移行する場合は
 * 同インターフェースを実装するHTTPリポジトリに差し替えるだけでよい。
 */
export interface CaseScopedRepository<T extends { id: string }> {
  listByCase(caseId: string): Promise<T[]>;
  get(id: string): Promise<T | undefined>;
  put(value: T): Promise<T>;
  remove(id: string): Promise<void>;
  removeByCase(caseId: string): Promise<void>;
}
