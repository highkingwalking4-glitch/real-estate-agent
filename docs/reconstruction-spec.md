# 不動産登記申請支援システム 再構築仕様書

本書は `【成果物】AP設計\` 配下の設計書一式（画面設計書17画面、テーブル定義書約100、API定義書24、処理設計書5、LLMプロンプト10、ER図、各種一覧表）を解析し、実装したWebアプリケーションの仕様をまとめたものである。

**重要**: 依頼文は当初「相続による登記申請支援アプリ」を求めていたが、実在する設計書はすべて「不動産売買原因による所有権移転登記・抵当権設定登記」の申請支援システムであった。ユーザー確認の結果、設計書に忠実な「売買」アプリとして実装することが決定した（詳細は `docs/open-questions.md` の「0. 最重要事項」参照）。

## 1. システム概要

司法書士・法律実務担当者が、不動産売買（所有権移転登記）または抵当権設定登記の申請を行う際に、必要書類のアップロード・OCRによる自動読取・書類間の整合性チェック・見積書作成・登記申請書PDF作成までを一気通貫で支援するWebアプリケーション。

- 対象登記種別: ①売買原因による所有権移転登記 ②抵当権設定登記
- データはブラウザのIndexedDBにローカル保存し、外部サーバーへの個人情報送信は行わない（MVP方針）
- OCR・印鑑照合はMock実装（実LLM/CV呼び出しなし）だが、本番実装に差し替え可能なインターフェースを用意

## 2. 想定ユーザー

司法書士事務所の担当者。多数の案件（事件）を並行して扱い、書類の突き合わせ・登録免許税計算・申請書作成を日常的に行う。「速く、間違えにくく、確認しやすい」業務ツールを必要とする。

## 3. 業務フロー

```
SC0101 申請データ選択画面
  ↓ 事件を新規作成 or 選択
SC0201 書類アップロード画面(メイン)
  ↓ 登記種別により書類タブを出し分け
SC0202〜SC0212 各書類アップロードサブ画面(共通パターン)
  アップロード → OCR自動読取 → 内容確認・修正 → 自動一時保存
  → 整合性チェック実行 → NG時はエラー表示・該当欄ハイライト
SC0213 金銭消費貸借契約書アップロード(抵当権設定のみ、整合性チェック未実装)
  ↓
SC0301 見積書のアウトプット確認画面
  報酬・登録免許税明細、その他費用を入力 → 見積書PDF作成
  ↓
SC0401 各種申請書作成メニュー画面
  「受領資料から登記申請書の作成」のみ選択可能(他4ボタンは設計書上未実装)
  ↓
SC0501 登記申請書のアウトプット確認画面
  アップロード済み書類・当事者・不動産情報から自動生成された登記申請書を確認・修正
  → 登記申請書PDF作成
  ↓
SC0101へ戻る（ステータス: 0書類確認中→1見積書作成済→2登記申請書作成済→3申請済）
```

同一情報の二重入力を避けるため、当事者（権利者・義務者・債務者・抵当権者等）や不動産情報は書類アップロード段階で確定させたデータを登記申請書生成時に再利用する構成とした。

## 4. 画面一覧

| 画面ID | 画面名 | 実装ファイル |
|---|---|---|
| SC0101 | 申請データ選択画面 | `app/cases/page.tsx` |
| SC0201 | 書類アップロード画面(メイン) | `app/cases/[caseId]/documents/page.tsx` |
| SC0202〜SC0212 | 各書類アップロードサブ画面 | `app/cases/[caseId]/documents/[reportTypeKey]/page.tsx`（設定駆動で共通実装） |
| SC0213 | 金銭消費貸借契約書アップロード | 同上（`consistencyCheckImplemented: false`で分岐） |
| SC0301 | 見積書のアウトプット確認画面 | `app/cases/[caseId]/quotation/page.tsx` |
| SC0401 | 各種申請書作成メニュー画面 | `app/cases/[caseId]/registration-menu/page.tsx` |
| SC0501 | 登記申請書のアウトプット確認画面 | `app/cases/[caseId]/registration/page.tsx` |

## 5. 画面遷移

`docs/traceability-matrix.md` の画面遷移列、および `components/features/case/app-header.tsx` の `Steps` コンポーネントに実装した工程表示を参照。

## 6. 入力項目一覧

各画面の入力項目は設計書の記載に準拠。詳細は各screenのコンポーネント実装（`components/features/documents/forms/*`, `components/features/registration/*`）を参照。書類種別ごとのOCR抽出項目は `types/ocr-result.ts` に、LLMプロンプトファイル記載の項目セットに準拠して定義した。

## 7. データモデル

`types/` 配下にドメイン単位で型定義。設計書の100超テーブルを1:1で再現せず、業務単位に集約したドメインモデルとした（`Case`, `RegistrationInfo`, `Actor`, `Property`, `DocumentUpload`, `OcrResultRecord`, `ConsistencyCheckResult`, `Quotation`, `RegistrationApplication`）。元テーブルとの対応は `docs/traceability-matrix.md` を参照。

## 8. 判定ロジック一覧

| ロジック | 実装ファイル | 設計書根拠 |
|---|---|---|
| 登録免許税計算 | `lib/calculation/registration-license-tax.ts` | API_123_登録免許税取得（単一税率20/1000のみ、docs/open-questions.md #5） |
| 見積金額集計 | `lib/calculation/quotation-amount.ts` | SC0301画面設計書 |
| 課税価格集計 | `lib/calculation/taxable-price.ts` | API_123、課税証明書OCR結果 |
| 整合性チェック(前処理) | `lib/consistency-check/preprocess.ts` | API_109_整合性チェック実行と結果登録更新 |
| 整合性チェック(正規化) | `lib/consistency-check/normalize.ts`, `lib/domain/{date,address-normalize,units,money}.ts` | 同上、住所正規化処理設計書 |
| 整合性チェック(比較) | `lib/consistency-check/compare.ts` | 同上 |
| 整合性チェック(ルール・実行) | `lib/consistency-check/rules.ts`, `engine.ts` | 同上（V1〜V38比較マトリクスの代表項目を実装、docs/design-compliance-review.md参照） |
| 登記申請書自動生成 | `lib/domain/build-registration-application.ts` | SC0401「受領資料から登記申請書の作成」 |
| 印鑑照合(Mock) | `lib/seal-matching/mock-matcher.ts` | AIモデル一覧.xlsx（ResNet101+ArcFace, コサイン類似度閾値0.9） |

いずれも計算結果は「入力値・使用ロジック（式）・結果」をセットで保持し、画面上で根拠を確認できる（`types/common.ts` の `Traceable<T>`、`components/ui/trace-badge.tsx`）。

## 9. 帳票一覧

| 帳票ID | 帳票名 | 実装形式 |
|---|---|---|
| F01 | 見積書 | PDF（`lib/document-generation/templates/QuotationPdf.tsx`） |
| F02 | 登記申請書 | PDF（`lib/document-generation/templates/RegistrationApplicationPdf.tsx`） |
| F03〜F14 | 各種書類（売買契約書、戸籍謄本等） | CSV（`lib/document-generation/ocr-to-csv.ts` + `downloadCsv`。設計書は「Excel」だがxlsxライブラリの既知脆弱性のため不採用、docs/open-questions.md関連） |

## 10. バリデーション

`lib/validation/*` にZodスキーマとして実装。alertMessage_01（必須項目）、alertMessage_02（事件番号10桁）等、メッセージ定義書のフロント側チェックに準拠。

## 11. エラー処理

- 整合性チェックNG: `─ 内容に不備があります ─` 表示 + 該当フィールドの赤色ハイライト（`.field-ng`） + 個別メッセージ（SC0202〜212パターン）
- 対応形式外ファイル: `E_105_004`相当のメッセージ
- マイナンバー記載検出: `alertMessage_07`相当のメッセージ
- 印影未検出: `alertMessage_06`相当のメッセージ

## 12. 設計書上の未確定事項

`docs/open-questions.md` を参照。

## 13. 実装対象

- SC0101〜SC0501 全17画面
- OCR（Mock）、整合性チェック、登録免許税計算
- 見積書PDF・登記申請書PDF生成、書類別CSVダウンロード
- 案件のCRUD（新規作成・保存・再編集・複製・削除）、サンプルデータ投入
- 単体テスト・E2Eテスト

## 14. MVP対象外

- 実LLM/CV APIによるOCR・印鑑照合（Mock実装のみ、本番差し替え用interfaceは用意）
- SC0401の「自製した登記申請書の修正」「委任状自動作成」「登記原因証明情報自動作成」「家屋証明書自動作成」（設計書上、対象時点で未実装と明記）
- 相続関連機能（API_201/202はプレースホルダのみで対象外、docs/open-questions.md #0参照）
- 事務過誤（TB_504）のDify連携等、外部ワークフロー連携
- サーバーサイドDB・マルチユーザー同時編集・認証
