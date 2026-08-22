/** 地積正規化: 坪 → ㎡ 変換。設計書(API_109)の正規化処理項目に準拠。 */
const TSUBO_TO_SQM = 3.30578;

export function tsuboToSquareMeters(tsubo: number): number {
  return Math.round(tsubo * TSUBO_TO_SQM * 100) / 100;
}

/** "123.45㎡" "37坪" のような文字列から数値(㎡換算)を取り出す。 */
export function normalizeAreaToSquareMeters(input: string): number | null {
  const trimmed = input.trim();
  const sqmMatch = trimmed.match(/([\d.]+)\s*(㎡|m2|平方メートル)/);
  if (sqmMatch) return Number(sqmMatch[1]);
  const tsuboMatch = trimmed.match(/([\d.]+)\s*坪/);
  if (tsuboMatch) return tsuboToSquareMeters(Number(tsuboMatch[1]));
  const bare = Number(trimmed);
  return Number.isFinite(bare) ? bare : null;
}
