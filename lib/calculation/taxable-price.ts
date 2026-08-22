import type { KazeiShomeiOcr, TaxablePriceInfo } from "@/types";

/**
 * 課税証明書OCR結果から課税価格を集計する。
 * 設計書(API_123)は課税証明書の固定資産税課税標準額を参照して登録免許税を計算する設計のため、
 * 土地・建物それぞれの課税標準額合計をそのまま課税価格として扱う。
 */
export function summarizeTaxablePrice(kazei?: KazeiShomeiOcr): TaxablePriceInfo {
  if (!kazei) return { total: 0 };
  const land = kazei.lands.reduce((sum, item) => sum + item.taxableStandardAmount, 0) || undefined;
  const building = kazei.buildings.reduce((sum, item) => sum + item.taxableStandardAmount, 0) || undefined;
  return {
    land,
    building,
    total: (land ?? 0) + (building ?? 0),
  };
}
