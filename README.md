# 不動産登記申請支援システム

司法書士・法律実務担当者が、**不動産売買原因による所有権移転登記**または**抵当権設定登記**の申請を行う際に、必要書類のアップロード・OCRによる自動読取・書類間の整合性チェック・見積書作成・登記申請書PDF作成までを一気通貫で支援するWebアプリケーションです。

> **本アプリの対象業務について**: このリポジトリのルートに置かれた `【成果物】AP設計\` 配下の設計書一式を解析して実装しました。当初の依頼は「相続」を想定した内容でしたが、実在する設計書はすべて「不動産売買・抵当権設定」の登記申請支援システムであったため、設計書の内容を正としてこの業務ドメインで実装しています。詳細な経緯は [`docs/open-questions.md`](docs/open-questions.md) の冒頭を参照してください。

## アプリ概要

- 対象登記種別: ①売買原因による所有権移転登記　②抵当権設定登記
- 案件（事件）ごとに、11種類（売買）または9種類（抵当権設定）の書類をアップロードし、OCR結果を確認・修正しながら整合性チェックを行います
- 見積書PDF・登記申請書PDFを作成できます
- データはブラウザのIndexedDBにローカル保存され、外部サーバーへの送信は行いません（OCR/印鑑照合はMock実装）

## 使用技術

- Next.js 16 (App Router) / React 19 / TypeScript
- Tailwind CSS v4 + 自前のUIプリミティブ（shadcn/ui相当、Radix UI採用）
- React Hook Form + Zod（バリデーション）
- IndexedDB（`idb`）+ リポジトリパターン（データ永続化）
- `@react-pdf/renderer`（PDF生成、日本語フォント: Noto Sans JP同梱）
- Vitest（単体テスト）/ Playwright（E2Eテスト）

## セットアップ

```bash
npm install
```

## 起動方法

```bash
npm run dev
```

`http://localhost:3000`（使用中の場合は自動的に別ポート）で起動します。初回アクセス時は `/cases` （申請データ選択画面）にリダイレクトされます。「サンプルデータ投入」ボタンで、架空の売買案件・抵当権設定案件を各1件投入できます（実在の人物とは無関係の架空データです）。

## ビルド方法

```bash
npm run lint
npm run test
npm run build
```

Netlifyへは `netlify.toml` の設定（`npm install && npm run lint && npm run test && npm run build`）でデプロイできます。

## テスト

```bash
npm run test       # 単体テスト(Vitest)
npm run test:e2e   # E2Eテスト(Playwright, 開発サーバーを自動起動)
```

## ディレクトリ構成

```
app/                              Next.js App Router (画面)
  cases/page.tsx                  SC0101 申請データ選択画面
  cases/[caseId]/documents/       SC0201/SC0202〜SC0213 書類アップロード
  cases/[caseId]/quotation/       SC0301 見積書
  cases/[caseId]/registration-menu/  SC0401 申請書作成メニュー
  cases/[caseId]/registration/    SC0501 登記申請書
components/
  ui/                             UIプリミティブ(Button, Input, Dialog等)
  features/{case,documents,quotation,registration}/  画面固有コンポーネント
lib/
  domain/          住所正規化・日付/金額/単位変換等のドメインロジック
  validation/       Zodスキーマ
  calculation/       登録免許税・見積金額等の計算ロジック
  consistency-check/ 整合性チェックエンジン(前処理→正規化→比較)
  ocr/                OCR抽象化(Mock実装 + サンプルデータ)
  seal-matching/       印鑑照合抽象化(Mock実装)
  document-generation/ PDF/CSV生成
  storage/             IndexedDBリポジトリ
  sample-data/          サンプルデータ投入
types/                 ドメイン型定義
docs/                   設計書解析結果・トレーサビリティ・未確定事項・突合レビュー
tests/unit/             単体テスト(Vitest)
tests/e2e/               E2Eテスト(Playwright)
```

## 設計書との関係

`docs/reconstruction-spec.md`（再構築仕様書）、`docs/traceability-matrix.md`（設計書⇔実装⇔テストの対応表）、`docs/open-questions.md`（設計書の矛盾・未確定事項と実装判断）、`docs/design-compliance-review.md`（実装後の突合セルフレビュー）を参照してください。

## データ保存方法

すべてのデータ（案件・書類・OCR結果・整合性チェック結果・見積書・登記申請書）はブラウザのIndexedDBにローカル保存されます。サーバーへの送信は一切行いません。案件は新規作成・編集・複製・削除に対応しています（`lib/storage/`）。

## 帳票生成方法

- 見積書・登記申請書はPDF（`@react-pdf/renderer`、日本語フォント同梱）としてブラウザから直接ダウンロードできます。
- 各書類アップロード画面の「ダウンロード」ボタンでは、OCR結果をCSV形式でダウンロードできます（設計書は「Excel」形式ですが、xlsxライブラリの既知の脆弱性を避けるためCSVに変更しています）。

## 現時点での制約

- OCR・印鑑照合は実際のAI/CV処理を行わないMock実装です（`lib/ocr/`, `lib/seal-matching/`）。本番のLLM/CV APIに差し替え可能なインターフェースを用意しています。
- 登録免許税は設計書に明記された単一税率（課税標準額×20/1000）のみを実装しており、住宅用家屋の軽減税率等は実装していません。
- 相続登記関連の機能は対象外です（設計書に実体が存在しないため）。
- SC0401の「自製した登記申請書の修正」「委任状自動作成」「登記原因証明情報自動作成」「家屋証明書自動作成」は設計書上、本MVP時点で未実装と明記されているため非活性ボタンとして表示のみ行っています。
- 開発用依存パッケージ（Vitest配下のesbuild）に既知のCVEがありますが、開発サーバー限定の脆弱性であり本番ビルド成果物には影響しません（`npm audit --omit=dev` で0件を確認済み）。

## 今後の拡張候補

- OCR/印鑑照合の本番API実装への差し替え
- 登録免許税の軽減税率対応
- SC0401の未実装ボタン（委任状自動作成等）
- 区分建物（マンション）向けの専有部分・一棟の建物セクションのUI実装
- 相続登記への対応（別途、法定相続人判定・遺産分割・代襲相続等の設計が必要）
- サーバーサイドDB・複数ユーザーでの同時編集対応
