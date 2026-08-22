# トレーサビリティマトリクス（設計書 → 実装 → テスト）

設計書の画面ID・API ID・テーブルIDと、実装ファイル・テストファイルの対応表。

## 画面

| 設計書 | ページ/シート | 仕様 | 実装先 | テスト |
| --- | --- | --- | --- | --- |
| 画面設計書_SC0101_申請データ選択画面.md | 全体 | 事件一覧・新規作成・編集・削除・複製 | `app/cases/page.tsx`, `components/features/case/*` | `tests/unit/storage/case-service.test.ts`, `tests/e2e/01,02,03,04` |
| 画面設計書_SC0201_書類アップロード画面_メイン.md | 全体 | 登記種別による書類タブ出し分け | `app/cases/[caseId]/documents/page.tsx`, `types/document.ts`(`REPORT_TYPES_BY_REGISTRATION`) | `tests/e2e/01,04` |
| 画面設計書_SC0202〜SC0212 | 全体 | 書類アップロード・OCR・整合性チェック共通パターン | `app/cases/[caseId]/documents/[reportTypeKey]/page.tsx`, `components/features/documents/*` | `tests/e2e/01,02` |
| 画面設計書_SC0213_書類アップロード画面_金銭貸借契約書.md | 2.整合性チェック(未実装) | 整合性チェック非活性 | `types/document.ts`(`consistencyCheckImplemented:false`), `components/features/documents/consistency-check-panel.tsx` | `tests/unit/consistency-check/engine.test.ts`, `tests/e2e/04` |
| 画面設計書_SC0301_見積書のアウトプット確認画面.md | 全体 | 見積明細・その他費用・PDF作成 | `app/cases/[caseId]/quotation/page.tsx` | `tests/e2e/01,03` |
| 画面設計書_SC0401_各種申請書作成メニュー画面.md | 全体 | 1ボタンのみ活性 | `app/cases/[caseId]/registration-menu/page.tsx` | `tests/e2e/03` |
| 画面設計書_SC0501_登記申請書のアウトプット確認画面.md | 全体 | 登記申請書85項目編集・PDF作成 | `app/cases/[caseId]/registration/page.tsx`, `components/features/registration/*` | `tests/e2e/01,04` |

## API（ロジックの根拠）

| 設計書 | 仕様 | 実装先 | テスト |
| --- | --- | --- | --- |
| API_101_申請データ一覧取得 | 事件一覧取得 | `lib/storage/indexeddb/case-repository.ts` (`list`) | `tests/unit/storage/case-service.test.ts` |
| API_104_申請データ登録更新 | 事件・登記情報登録更新 | `lib/storage/index.ts` (`caseService.create`) | 同上 |
| API_105_書類アップロード・OCR処理 | ファイルアップロード+OCR実行 | `lib/ocr/mock-engine.ts`, `app/.../documents/[reportTypeKey]/page.tsx` (`handleFileSelected`) | `tests/unit/ocr/no-network-call.test.ts` |
| API_107_書類データ登録更新 | OCR結果の自動一時保存 | `lib/storage/use-autosave.ts` | 手動QA（自動保存済み表示確認） |
| API_108_書類データ取得 | 書類データ取得 | `ocrResultRepository.get/listByCase` | `tests/unit/storage/case-service.test.ts`(同パターン) |
| API_109_整合性チェック実行と結果登録更新 | 前処理・正規化・比較のパイプライン | `lib/consistency-check/{preprocess,normalize,compare,rules,engine}.ts` | `tests/unit/consistency-check/*.test.ts`, `tests/e2e/02` |
| API_110〜112_見積書関連 | 見積データ取得・登録・PDF作成 | `app/cases/[caseId]/quotation/page.tsx`, `lib/document-generation/templates/QuotationPdf.tsx` | `tests/unit/calculation/quotation-amount.test.ts`, `tests/e2e/01,03` |
| API_113〜115_登記申請書関連 | 登記申請書データ取得・登録・PDF作成 | `lib/domain/build-registration-application.ts`, `RegistrationApplicationPdf.tsx` | `tests/e2e/01,04` |
| API_117_excelダウンロード | 書類別データダウンロード | `lib/document-generation/{download,ocr-to-csv}.ts`（CSV形式に変更、docs/open-questions.md参照） | `tests/unit/document-generation/ocr-to-csv.test.ts` |
| API_120_整合性チェック結果取得 | チェック結果取得 | `consistencyCheckRepository.listByCase` | 同上 |
| API_122_登記種別リスト取得 | 登記種別マスタ | `types/document.ts`(`REPORT_TYPES`, `RegistrationType`) | — |
| API_123_登録免許税取得 | 課税標準額×20/1000 | `lib/calculation/registration-license-tax.ts` | `tests/unit/calculation/registration-license-tax.test.ts` |

## テーブル（集約先ドメイン型）

| 設計書テーブル | 集約先の型 | 実装先 |
| --- | --- | --- |
| TB_201 事件情報 / TB_202 登記情報 | `Case`, `RegistrationInfo` | `types/case.ts` |
| TB_203 アクター / TB_205 申請・アクター関連 | `Actor` | `types/actor.ts` |
| TB_204 物件 / TB_206 申請・物件関連 | `Property`(Land/Building/SiteRight/ExclusiveSection) | `types/property.ts` |
| TB_207 申請・委任状関連 / TB_413 委任状 | `PowerOfAttorneyOcr` | `types/ocr-result.ts` |
| TB_301〜338 各種OCR結果 | `OcrResult`(判別共用体) | `types/ocr-result.ts` |
| TB_401〜438 各種正本データ | `DocumentUpload` + `OcrResultRecord` | `types/document.ts`, `types/ocr-result.ts` |
| TB_499 整合性チェック結果 | `ConsistencyCheckResult` | `types/consistency-check.ts` |
| TB_502 見積書データ / TB_505 見積金額 | `Quotation` | `types/quotation.ts` |
| TB_503 登記申請データ | `RegistrationApplication` | `types/registration-application.ts` |
| TB_506 登記申請義務者 / TB_507 登記申請権利者 | `ObligorDetail`, `RightHolderDetail` | 同上 |
| TB_508〜510 登記申請土地/建物/敷地権 | `LandProperty`, `BuildingProperty`, `SiteRightProperty` | `types/property.ts` |
| TB_104〜108 債務者/抵当権者/抵当権設定者/申請人兼代理人/専有部分 | `DebtorDetail`, `MortgageeDetail`, `MortgagorDetail`, `ApplicantAgentDetail`, `ExclusiveSectionProperty` | `types/registration-application.ts`, `types/property.ts` |
| TB_101/102/103 マスタ | `RegistrationType`, `REPORT_TYPES`, ファイル種別（未使用・型定義のみ） | `types/document.ts` |
| TB_504 事務過誤 | `ClericalError`（参考実装、UI未接続） | `types/clerical-error.ts` |

## 帳票

| 帳票ID | 実装先 | テスト |
| --- | --- | --- |
| F01 見積書 | `lib/document-generation/templates/QuotationPdf.tsx` | 手動QA（PDF内容目視確認） |
| F02 登記申請書 | `lib/document-generation/templates/RegistrationApplicationPdf.tsx` | 手動QA（PDF内容目視確認）, `tests/e2e/01` |
| F03〜F14 各種書類 | `lib/document-generation/ocr-to-csv.ts` | `tests/unit/document-generation/ocr-to-csv.test.ts` |

## 非機能要件

| 要件 | 実装先 | テスト |
| --- | --- | --- |
| 外部への個人情報送信をしない | `lib/ocr/mock-engine.ts`, `lib/seal-matching/mock-matcher.ts`（fetch不使用） | `tests/unit/ocr/no-network-call.test.ts` |
| console.logに個人情報を出さない | `lib/logging/logger.ts`（PIIマスキング） | — |
| URLに個人情報を含めない | ルーティングはcaseId(UUID)のみ使用 | 目視確認（`app/cases/[caseId]/...`のURLパターン） |
