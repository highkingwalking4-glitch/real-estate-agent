import { pdf, type DocumentProps } from "@react-pdf/renderer";
import type { ReactElement } from "react";
import { registerPdfFonts } from "./fonts";

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

export async function renderPdfBlob(element: ReactElement<DocumentProps>): Promise<Blob> {
  registerPdfFonts();
  const instance = pdf(element);
  return instance.toBlob();
}

/** CSV文字列の生成。Excel(SheetJS)は既知の脆弱性(prototype pollution/ReDoS)があり不採用のため、
 * 個人情報を扱うこのアプリではCSVでのダウンロードに統一している(docs/open-questions.md参照)。 */
export function toCsv(rows: (string | number)[][]): string {
  const escape = (value: string | number) => {
    const str = String(value);
    if (/[",\n]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  // BOM付きUTF-8でExcelでも文字化けしないようにする。
  return "﻿" + rows.map((row) => row.map(escape).join(",")).join("\r\n");
}

export function downloadCsv(rows: (string | number)[][], filename: string) {
  const csv = toCsv(rows);
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  downloadBlob(blob, filename);
}
