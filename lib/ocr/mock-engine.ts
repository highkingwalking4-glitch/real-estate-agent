import type { OcrEngine, OcrExtractContext } from "./types";
import type { OcrResult, ReportTypeKey } from "@/types";
import {
  kosekiFixture,
  juminhyoFixture,
  inkanShomeiFixture,
  torokuShikibetsuFixture,
  tokiJohoFixture,
  kazeiShomeiFixture,
  receiptFixture,
  powerOfAttorneyFixture,
  saleContractFixture,
  loanMortgageContractFixture,
} from "./fixtures";

/**
 * OCR/AIのMock実装。
 * 実ファイルの画像解析は行わず、書類種別と登記種別に応じた架空サンプルを返す。
 * 本番実装(LLM API呼び出し)へ差し替える際は、OcrEngineを実装する別クラスに置き換えるだけでよい。
 * ネットワーク通信は一切行わない(個人情報の外部送信をしないというMVP方針を技術的に担保)。
 */
export class MockOcrEngine implements OcrEngine {
  async extract(reportTypeKey: ReportTypeKey, _file: File | Blob, context: OcrExtractContext): Promise<OcrResult> {
    // 処理時間の疑似的な遅延(UX確認用)。ネットワークは発生しない。
    await new Promise((resolve) => setTimeout(resolve, 400));

    switch (reportTypeKey) {
      case "koseki_tohon":
        return kosekiFixture(context.registrationType);
      case "juminhyo":
        return juminhyoFixture(context.registrationType);
      case "inkan_shomei":
        return inkanShomeiFixture(context.registrationType);
      case "toroku_shikibetsu_land":
        return torokuShikibetsuFixture("toroku_shikibetsu_land", context.registrationType);
      case "toroku_shikibetsu_building":
        return torokuShikibetsuFixture("toroku_shikibetsu_building", context.registrationType);
      case "toki_joho_land":
        return tokiJohoFixture("toki_joho_land", context.registrationType);
      case "toki_joho_building":
        return tokiJohoFixture("toki_joho_building", context.registrationType);
      case "kazei_shomei":
        return kazeiShomeiFixture();
      case "receipt":
        return receiptFixture();
      case "power_of_attorney":
        return powerOfAttorneyFixture(context.registrationType);
      case "sale_contract":
        return saleContractFixture();
      case "loan_mortgage_contract":
        return loanMortgageContractFixture();
      default:
        throw new Error(`unsupported report type: ${reportTypeKey}`);
    }
  }
}

export const ocrEngine: OcrEngine = new MockOcrEngine();
