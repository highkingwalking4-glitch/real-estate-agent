import type { ComparisonLogic } from "@/types";
import { normalizeForComparison } from "./normalize";
import { sealMatcher } from "@/lib/seal-matching/mock-matcher";

export interface CompareOutcome {
  result: boolean;
  message?: string;
}

export async function compareValues(
  sourceValue: string,
  targetValue: string,
  logic: ComparisonLogic,
  sealBlobs?: { source: Blob | null; target: Blob | null }
): Promise<CompareOutcome> {
  if (logic === "seal") {
    const { matched, similarity, threshold } = await sealMatcher.compare(
      sealBlobs?.source ?? null,
      sealBlobs?.target ?? null
    );
    return matched
      ? { result: true }
      : { result: false, message: `印影が一致しません（類似度${(similarity * 100).toFixed(1)}% ＜ 閾値${threshold * 100}%）` };
  }

  const a = normalizeForComparison(sourceValue, logic);
  const b = normalizeForComparison(targetValue, logic);

  if (logic === "contains") {
    const ok = a.length > 0 && b.includes(a);
    return ok ? { result: true } : { result: false, message: `「${sourceValue}」が比較先の記載内容に含まれていません` };
  }

  const ok = a === b;
  return ok
    ? { result: true }
    : { result: false, message: `値が一致しません（自書類「${sourceValue}」／比較先「${targetValue}」）` };
}
