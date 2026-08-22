/** 西暦の日付文字列 (YYYY/MM/DD)。設計書の決済日等の入力形式に合わせる。 */
export type DateString = string;

/** ISO8601 タイムスタンプ文字列 (created_at/updated_at相当)。 */
export type Timestamp = string;

/** OCR/自動計算の値がどこから来たかを保持し、値の根拠を追跡できるようにする。 */
export interface Traceable<T> {
  value: T;
  source: "ocr" | "manual" | "calculated";
  /** 計算値の場合、根拠となった式や参照元の説明。 */
  basis?: string;
}

export function manual<T>(value: T): Traceable<T> {
  return { value, source: "manual" };
}

export function ocr<T>(value: T): Traceable<T> {
  return { value, source: "ocr" };
}

export function calculated<T>(value: T, basis: string): Traceable<T> {
  return { value, source: "calculated", basis };
}
