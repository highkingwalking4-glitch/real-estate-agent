/** 金額正規化: カンマ・円記号除去。設計書(API_109)の正規化処理項目に準拠。 */
export function normalizeAmount(input: string): number | null {
  const cleaned = input.replace(/[,，¥円\s]/g, "");
  if (cleaned === "") return null;
  const value = Number(cleaned);
  return Number.isFinite(value) ? value : null;
}

export function formatYen(amount: number): string {
  return `${amount.toLocaleString("ja-JP")}円`;
}

export function formatManYen(amount: number): string {
  return `${Math.round(amount / 10000).toLocaleString("ja-JP")}万円`;
}
