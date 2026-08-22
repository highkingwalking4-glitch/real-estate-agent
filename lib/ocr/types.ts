import type { OcrResult, ReportTypeKey, RegistrationType } from "@/types";

/**
 * OCR/AI抽出の抽象化。
 * 実機は書類種別(report_type_id)ごとにGPT-4o/Gemini-2.0を切り替えて呼び出す設計
 * (【不動産登記】書類OCR識別設計書.xlsx)。本アプリは個人情報を外部LLM APIへ送信しない方針のため
 * Mock実装のみを提供し、本番実装は同interfaceを満たすクラスに差し替える想定とする。
 */
export interface OcrExtractContext {
  registrationType: RegistrationType;
}

export interface OcrEngine {
  extract(reportTypeKey: ReportTypeKey, file: File | Blob, context: OcrExtractContext): Promise<OcrResult>;
}
