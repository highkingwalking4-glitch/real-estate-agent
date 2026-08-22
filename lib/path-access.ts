/** ドット区切りパスでオブジェクトの値を取得/設定する小さなユーティリティ(外部依存を増やさないための自前実装)。 */
export function getPath(obj: unknown, path: string): unknown {
  return path.split(".").reduce<unknown>((acc, key) => {
    if (acc && typeof acc === "object" && key in (acc as Record<string, unknown>)) {
      return (acc as Record<string, unknown>)[key];
    }
    return undefined;
  }, obj);
}

export function setPath<T extends object>(obj: T, path: string, value: unknown): T {
  const keys = path.split(".");
  const clone: Record<string, unknown> = Array.isArray(obj)
    ? ([...(obj as unknown[])] as unknown as Record<string, unknown>)
    : ({ ...(obj as Record<string, unknown>) } as Record<string, unknown>);
  let cursor: Record<string, unknown> = clone;
  for (let i = 0; i < keys.length - 1; i++) {
    const key = keys[i];
    const next = cursor[key];
    const cloned = next && typeof next === "object" ? (Array.isArray(next) ? [...next] : { ...next }) : {};
    cursor[key] = cloned;
    cursor = cloned as Record<string, unknown>;
  }
  cursor[keys[keys.length - 1]] = value;
  return clone as unknown as T;
}
