/**
 * 住所正規化処理。
 * 設計書(【不動産登記】住所正規化処理設計書.xlsx)は外部ライブラリ(normalize-japanese-address)を
 * 呼び出すAPI経由の設計だが、本アプリは個人情報を外部送信しない方針(依頼文16章)のため、
 * 同設計書に記載された正規化ルールの範囲内で完結する自前実装に置き換えている(docs/open-questions.md)。
 */

const FULLWIDTH_DIGIT_OFFSET = "０".charCodeAt(0) - "0".charCodeAt(0);

function toHalfWidthDigitsAndAlpha(input: string): string {
  return input.replace(/[０-９Ａ-Ｚａ-ｚ]/g, (ch) =>
    String.fromCharCode(ch.charCodeAt(0) - FULLWIDTH_DIGIT_OFFSET)
  );
}

const VARIANT_MAP: [RegExp, string][] = [
  [/ヶ|ヵ|ケ|カ(?=[ケヶ]?[町丁])/g, "ケ"],
  [/之/g, "ノ"],
  [/[〜～]/g, "-"],
  [/[－ー―]/g, "-"],
  [/[　]/g, " "],
];

/** 全角数字/英字を半角化し、代表的な異体字・区切り記号の表記ゆれを吸収する。 */
export function normalizeAddress(raw: string): string {
  let value = raw.trim();
  value = toHalfWidthDigitsAndAlpha(value);
  for (const [pattern, replacement] of VARIANT_MAP) {
    value = value.replace(pattern, replacement);
  }
  // 番地の "◯番地◯号" 表記と "◯-◯" 表記のゆらぎを吸収
  value = value.replace(/(\d+)番地?(\d+)号?/g, "$1-$2");
  value = value.replace(/\s+/g, " ");
  return value;
}

export function isSameAddress(a: string, b: string): boolean {
  return normalizeAddress(a) === normalizeAddress(b);
}
