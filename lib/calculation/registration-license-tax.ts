import type { RegistrationTaxInfo } from "@/types";

/**
 * 登録免許税計算。
 * 設計書(API_123_登録免許税取得)に明記された計算式「課税標準額(OCRから読み取り)×20/1000」のみを実装する。
 * 登記種別による軽減税率等の分岐は設計書に記載が無いため実装しない(docs/open-questions.md #5)。
 */
const RATE = 20 / 1000;
const FORMULA = "課税標準額 × 20/1000（API_123_登録免許税取得 記載の計算式）";

export function calcRegistrationLicenseTax(taxableStandardAmount: number): RegistrationTaxInfo {
  const basis = Math.max(0, Math.floor(taxableStandardAmount));
  // 設計書に端数処理(切り捨て単位等)の指定は無いため、円未満の端数のみ切り捨てる(docs/open-questions.md #5)。
  const amount = Math.floor(basis * RATE);
  return {
    basis,
    rate: RATE,
    amount,
    formula: FORMULA,
  };
}
