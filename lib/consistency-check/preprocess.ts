/**
 * 整合性チェック前処理: 半角変換・黒塗り除去・記号除去。
 * 設計書(API_109_整合性チェック実行と結果登録更新)の処理フロー記載に準拠。
 */
export function preprocessValue(raw: string): string {
  let value = raw;
  // 黒塗り(マスキング)記号の除去
  value = value.replace(/[■█▓░●○]+/g, "");
  // 全角英数字の半角化
  value = value.replace(/[０-９Ａ-Ｚａ-ｚ]/g, (ch) =>
    String.fromCharCode(ch.charCodeAt(0) - 0xfee0)
  );
  // 記号除去(比較のノイズになる装飾記号)
  value = value.replace(/[※＊*]/g, "");
  return value.trim();
}
