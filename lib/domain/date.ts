/** 和暦→西暦変換。整合性チェックの日付正規化(設計書 API_109)で使用する代表的な元号のみ対応。 */
const ERA_START_YEAR: Record<string, number> = {
  令和: 2018, // 令和1年 = 2019年 → 起点は元年の前年
  平成: 1988,
  昭和: 1925,
  大正: 1911,
  明治: 1867,
};

const ERA_PATTERN = /^(令和|平成|昭和|大正|明治)(\d{1,2}|元)年\s*(\d{1,2})月\s*(\d{1,2})日$/;

export function convertEraDateToWestern(input: string): string | null {
  const match = input.trim().match(ERA_PATTERN);
  if (!match) return null;
  const [, era, yearRaw, month, day] = match;
  const eraYear = yearRaw === "元" ? 1 : Number(yearRaw);
  const westernYear = ERA_START_YEAR[era] + eraYear;
  return `${westernYear}/${month.padStart(2, "0")}/${day.padStart(2, "0")}`;
}

/** YYYY/MM/DD, YYYY-MM-DD, YYYY年MM月DD日 等の表記ゆれを YYYY/MM/DD に統一する。 */
export function normalizeDate(input: string): string {
  const trimmed = input.trim();
  const eraConverted = convertEraDateToWestern(trimmed);
  if (eraConverted) return eraConverted;

  const isoLike = trimmed.match(/^(\d{4})[\/\-年](\d{1,2})[\/\-月](\d{1,2})日?$/);
  if (isoLike) {
    const [, y, m, d] = isoLike;
    return `${y}/${m.padStart(2, "0")}/${d.padStart(2, "0")}`;
  }
  return trimmed;
}

export function isSameDate(a: string, b: string): boolean {
  return normalizeDate(a) === normalizeDate(b);
}
