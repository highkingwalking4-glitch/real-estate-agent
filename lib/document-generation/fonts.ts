import { Font } from "@react-pdf/renderer";

let registered = false;

/**
 * 帳票PDFで日本語を表示するためのフォント登録。
 * public/fonts/ に同梱したNoto Sans JP(OFLライセンス、public/fonts/LICENSE.txt参照)を使用し、
 * 実行時に外部フォントサービスへ通信しない。
 */
export function registerPdfFonts() {
  if (registered) return;
  Font.register({
    family: "NotoSansJP",
    fonts: [
      { src: "/fonts/NotoSansJP-Regular.ttf", fontWeight: "normal" },
      { src: "/fonts/NotoSansJP-Bold.ttf", fontWeight: "bold" },
    ],
  });
  Font.registerHyphenationCallback((word) => [word]);
  registered = true;
}
