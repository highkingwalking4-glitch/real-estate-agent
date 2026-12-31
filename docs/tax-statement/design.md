# 設計書: 課税明細書 → 土地・家屋一覧Excel出力ツール（財産調査）

| 項目 | 内容 |
|---|---|
| 文書の状態 | **承認済み（2026-12-31）** |
| 作成日 | 2026-12-20 |
| 関連文書 | [要件定義書](requirements.md) |

---

## 1. 全体構成

```
ブラウザ (Next.js App Router, クライアント)
  /surveys            調査一覧
  /surveys/[id]       調査詳細（取込・解析・表・Excel出力）
     │  画像の前処理（HEIC→JPEG、4MB以下に縮小、回転）は lib/image/ で実施
     │  Excelの生成もブラウザ側で実施（lib/document-generation/）
     ▼
API Route (サーバー)  /api/tax-surveys/**
     │  requireUserOr401 → requireSurveyOwnership → verifyOrigin(更新系)
     ├─▶ DB (Netlify Database / Postgres, Drizzle)  tax_surveys / tax_survey_images / tax_survey_rows
     └─▶ OpenAI Responses API（解析APIのみ。store:false, strict JSON Schema）
```

既存から流用するもの

| 用途 | 既存の実装 |
|---|---|
| ログイン確認 | `lib/server/api-auth.ts` の `requireUserOr401` |
| CSRF対策 | `lib/security/verify-origin.ts` の `verifyOrigin` |
| 解析回数の上限 | `lib/auth/rate-limit.ts` の `isOcrRateLimited` / `recordOcrUsage` |
| OCRエンジンの選択 | `lib/ocr/engine.ts` の `selectOcrEngine`（`OCR_ENGINE=mock` でテスト用） |
| JSON Schemaの部品 | `lib/ocr/schema/builders.ts`（`traceableString` など） |
| 応答の欠損補完 | `lib/ocr/normalize-response.ts` の `fillNullsFromSchema` |
| 画像の前処理 | `lib/image/heic-convert.ts`, `lib/image/resize.ts` |
| ダウンロード | `lib/document-generation/download.ts` の `downloadBlob` |
| 値と状態の型 | `types/common.ts` の `Traceable<T>`（`value` と `status`: confirmed / needs_review / unreadable） |

## 2. 画面設計

### 2.1 調査一覧（`/surveys`）

```
┌ ヘッダー: [登記案件] [財産調査]                         [ログアウト] ┐
│ 財産調査                                        [＋ 新規調査]       │
│ ┌──────────────────────────────────────────────────────────┐ │
│ │ 調査名               画像数  土地  家屋  更新日時     操作      │ │
│ │ 〇〇家 相続財産調査     5      38    6   2026/12/20  [開く][削除]│ │
│ └──────────────────────────────────────────────────────────┘ │
└──────────────────────────────────────────────────────────┘
```
- 新規調査: 調査名を入力するダイアログ → 作成後に詳細画面へ移動
- 削除: 確認ダイアログ（画像・読み取り結果もすべて消える旨を表示）

### 2.2 調査詳細（`/surveys/[id]`）

```
┌ 〇〇家 相続財産調査 [名前を変更]                    [Excelダウンロード] ┐
│ ① 画像                                                               │
│  [フォルダを選択] [ファイルを選択]   ※jpg/png/heic。他の形式は除外       │
│  ┌────┐┌────┐┌────┐┌────┐┌────┐                              │
│  │img1││img2││img3││img4││img5│  各サムネイルの下に                │
│  └────┘└────┘└────┘└────┘└────┘  状態（未解析/解析中/成功/失敗）   │
│                                     [↻回転][再解析][削除]             │
│  [AI解析を実行（未解析 5枚）]  進捗: ■■■□□ 3/5                     │
│                                                                      │
│ ② 読み取り結果   [土地 (38)] [家屋 (6)]                [＋行を追加]   │
│  ┌ 市区町村│年度│所有者│納税義務者│所在│地番│…│税相当額(都)│元ファイル│ │
│  │ 架空市  │R7 │相続太郎│相続太郎 │… │123 │…│           │img1.jpg │ │
│  │   ⚠重複 │    │       │         │  │    │ │ (要確認=薄赤)│        │ │
│  └ 合計: 38筆 課税地積 ○○㎡ 価格 ○○円 …                           ┘ │
└──────────────────────────────────────────────────────────────────┘
```

- 「AI解析を実行」を押すと、外部送信の確認ダイアログを表示し、OKのときだけ解析する
- 解析は**1枚ずつ順番に**APIを呼ぶ（並列にしない。上限と費用を抑えるため）。途中で失敗しても次の画像へ進む
- 表のセル
  - クリックで編集。編集すると状態は `confirmed` になり、`manuallyEdited` の印が付く
  - `needs_review` は薄赤（#FFE4E1）、`unreadable` は薄灰で表示する
  - 行の左端に、元画像のサムネイルを開くボタンと削除ボタンを置く
- 重複の行には「⚠重複」の印を付ける
- 列が多いので、表は横スクロールにし、「市区町村〜地番」の列を左に固定する

### 2.3 状態遷移（画像ごと）

```
[未解析] --解析実行--> [解析中] --成功--> [成功] --再解析--> [解析中]
                          └--失敗--> [失敗] --再解析--> [解析中]
[成功]/[失敗] --回転--> [未解析]（回転後の画像で解析し直すため。既存の行は残す）
```
- 再解析が成功すると、その画像から作られた行はすべて置き換わる（手修正も消えるため、確認ダイアログを出す）

## 3. データ設計

### 3.1 型（`types/tax-statement.ts`）

```ts
type T<V> = Traceable<V>; // { value: V | null; status: "confirmed" | "needs_review" | "unreadable" }

interface TaxStatementPageHeader {
  municipality: T<string>;   // 市区町村
  fiscalYear: T<string>;     // 年度（和暦のまま）
  owner: T<string>;          // 所有者
  taxpayer: T<string>;       // 納税義務者
  pageLabel: T<string>;      // 「6枚の内5枚目」など
}

interface TaxStatementLandRow {
  municipality: T<string>; fiscalYear: T<string>; owner: T<string>; taxpayer: T<string>;
  location: T<string>; lotNumber: T<string>;
  registeredCategory: T<string>; currentCategory: T<string>;          // 登記地目・現況地目
  registeredArea: T<number>; currentArea: T<number>; taxableArea: T<number>; // 登記・現況・課税地積
  burdenLevel: T<number>; residentialLandClass: T<string>;            // 負担水準・住宅用地区分
  assessedValue: T<number>;                                           // 価格（評価額）
  prevStandardFixed: T<number>; prevStandardCity: T<number>;          // 前年度課税標準額
  standardFixed: T<number>; standardCity: T<number>;                  // 課税標準額
  reductionFixed: T<number>; reductionCity: T<number>;                // 軽減税額
  taxFixed: T<number>; taxCity: T<number>;                            // 税相当額
  remarks: T<string>;
}

interface TaxStatementBuildingRow {
  municipality: T<string>; fiscalYear: T<string>; owner: T<string>; taxpayer: T<string>;
  location: T<string>; houseNumber: T<string>;
  usage: T<string>; structure: T<string>; builtYear: T<string>;      // 種類・構造・建築年
  registeredFloorArea: T<number>; taxableFloorArea: T<number>;
  assessedValue: T<number>;
  prevStandardFixed: T<number>; prevStandardCity: T<number>;
  standardFixed: T<number>; standardCity: T<number>;
  reductionFixed: T<number>; reductionCity: T<number>;
  taxFixed: T<number>; taxCity: T<number>;
  remarks: T<string>;
}
```
- 元ファイル名・要確認・重複は**表示時・出力時に計算**する（行データには持たせない）
- 市区町村〜納税義務者はページ単位で読み取り、解析APIの中で各行にコピーする（行ごとに修正できるようにするため）

### 3.2 DBテーブル（`lib/db/schema.ts` に追加、Drizzleのマイグレーションを生成）

**tax_surveys**（調査）

| 列 | 型 | 制約 | 内容 |
|---|---|---|---|
| id | uuid | PK | |
| owner_id | uuid | NOT NULL, FK users.id ON DELETE CASCADE | 作成者 |
| name | text | NOT NULL | 調査名 |
| created_at / updated_at | timestamptz | NOT NULL | |

索引: `(owner_id, updated_at)`

**tax_survey_images**（画像）

| 列 | 型 | 制約 | 内容 |
|---|---|---|---|
| id | uuid | PK | |
| survey_id | uuid | NOT NULL, FK tax_surveys.id ON DELETE CASCADE | |
| file_name | text | NOT NULL | 元ファイル名（フォルダ内の相対パスは含めない） |
| content_type | text | NOT NULL | image/jpeg など |
| data | bytea | NOT NULL | 画像本体（4MB以下） |
| sort_order | integer | NOT NULL | 取込順 |
| analysis_status | text | NOT NULL | `pending` / `succeeded` / `failed` |
| analysis_error | text | | 失敗時の利用者向けメッセージ |
| page_header | jsonb | | 読み取ったページ情報（`TaxStatementPageHeader`） |
| analyzed_at | timestamptz | | |
| engine | text | | 使用モデル名（`mock` を含む） |
| created_at | timestamptz | NOT NULL | |

**tax_survey_rows**（土地・家屋の行）

| 列 | 型 | 制約 | 内容 |
|---|---|---|---|
| id | uuid | PK | |
| survey_id | uuid | NOT NULL, FK tax_surveys.id ON DELETE CASCADE | |
| image_id | uuid | FK tax_survey_images.id ON DELETE SET NULL | 手で追加した行は null |
| kind | text | NOT NULL | `land` / `building` |
| sort_order | integer | NOT NULL | 画像内の順番 |
| data | jsonb | NOT NULL | `TaxStatementLandRow` / `TaxStatementBuildingRow` |
| manually_edited | boolean | NOT NULL DEFAULT false | 手修正の有無 |
| created_at / updated_at | timestamptz | NOT NULL | |

索引: `(survey_id, kind, sort_order)`

- 画像を削除すると、その画像から作られた行は**残る**（`image_id` が null になる）。消したい場合は行を削除する
- 調査を削除すると、画像・行はすべて削除される

## 4. API設計

共通: すべて `requireUserOr401` でログインを確認し、`[id]` を含むものは `requireSurveyOwnership(surveyId, userId)`（新規、`lib/server/api-auth.ts`）で所有者を確認する。所有者でなければ **404** を返す（他人の調査の有無を知られないため）。更新系（POST/PATCH/PUT/DELETE）は `verifyOrigin` を通す。応答は既存と同じく `{ success: boolean, ... }`。

| No | メソッド | URI | 内容 | 主な入力 | 主な出力 |
|---|---|---|---|---|---|
| A-1 | GET | `/api/tax-surveys` | 自分の調査の一覧 | | `surveys[]`（件数集計を含む） |
| A-2 | POST | `/api/tax-surveys` | 調査の作成 | `{ name }` | `survey` |
| A-3 | GET | `/api/tax-surveys/[id]` | 調査の詳細 | | `survey`, `images[]`（画像本体は含めない）, `rows[]` |
| A-4 | PATCH | `/api/tax-surveys/[id]` | 調査名の変更 | `{ name }` | `survey` |
| A-5 | DELETE | `/api/tax-surveys/[id]` | 調査の削除 | | |
| A-6 | POST | `/api/tax-surveys/[id]/images` | 画像のアップロード（1枚ずつ） | multipart `file` | `image` |
| A-7 | GET | `/api/tax-surveys/[id]/images/[imageId]` | 画像本体の取得 | | 画像バイナリ |
| A-8 | PUT | `/api/tax-surveys/[id]/images/[imageId]` | 画像の差し替え（回転後） | multipart `file` | `image`（状態は `pending` に戻る） |
| A-9 | DELETE | `/api/tax-surveys/[id]/images/[imageId]` | 画像の削除 | | |
| A-10 | POST | `/api/tax-surveys/[id]/images/[imageId]/analyze` | 1枚を解析し、その画像の行を置き換える | | `image`, `rows[]` |
| A-11 | PUT | `/api/tax-surveys/[id]/rows` | 行の追加・修正・削除をまとめて保存 | `{ upserts[], deletes[] }` | `rows[]` |

エラー

| HTTP | error | 条件 |
|---|---|---|
| 400 | `INVALID_REQUEST` | 入力の形式が不正 |
| 400 | `UNSUPPORTED_FILE_TYPE` | png/jpeg/webp 以外（HEICはブラウザでJPEGに変換してから送る） |
| 400 | `FILE_TOO_LARGE` | 4MBを超える |
| 401 | `UNAUTHENTICATED` | 未ログイン |
| 403 | `INVALID_ORIGIN` | Originの検証に失敗 |
| 404 | `NOT_FOUND` | 調査・画像が無い、または他人のもの |
| 429 | `RATE_LIMITED` | 解析回数の上限 |
| 502 | `AI_OCR_FAILED` | OpenAIの呼び出し・JSONの解析に失敗。**既存の行は変更しない** |

## 5. OCR設計

### 5.1 エンジン
- `lib/ocr/openai-engine.ts` から、Responses APIを呼ぶ部分を `extractWithSchema(file, { schema, systemPrompt, userPrompt })` として切り出し、既存の案件用の `extract` もこれを使うように変える（動作は変えない）
- 課税明細書用に `extractTaxStatement(file)` を追加する。Mockエンジン（`lib/ocr/mock-engine.ts`）にも同じ関数を用意し、架空の固定データを返す
- 設定は既存どおり `store:false`、`detail:"high"`、`text.format = json_schema (strict:true)`、モデルは `OPENAI_MODEL`

### 5.2 スキーマ（`lib/ocr/schema/tax-statement-schema.ts`）
ページ単位で次の形を返させる。各項目は `traceableString()` / `traceableNumber()`。

```
{
  header: { municipality, fiscalYear, owner, taxpayer, pageLabel },
  lands:     traceableList( { location, lotNumber, registeredCategory, … , remarks } ),
  buildings: traceableList( { location, houseNumber, usage, … , remarks } )
}
```
- `lands` / `buildings` の各要素の項目も `Traceable` にする（セルごとに状態を持たせるため）
- strictモードの条件（`additionalProperties:false`、全項目 required）を満たす

### 5.3 プロンプトの方針
既存のシステムプロンプト（推測しない、読めない項目は null＋unreadable、ダミー値を作らない）を引き継ぎ、次を加える。
1. この画像は日本の固定資産税の課税明細書であること
2. 「資産」欄が土地のものは `lands`、家屋のものは `buildings` に入れる
3. 各値は、**その値が書かれている欄の見出し**に対応する項目にだけ入れる。見出しが「課税地積」なら `taxableArea` に入れ、`currentArea` や `registeredArea` には入れない。様式に無い欄は null＋unreadable
4. 1つの資産が複数行にまたがる様式があるので、資産の区分（土地／家屋）と所在の行を区切りとして1件にまとめる
5. 「以下余白」以降は読まない。ページの番号表記（「〇枚の内〇枚目」）は `pageLabel` に入れる
6. 画像が90°・180°回転していても、正しい向きとして読む
7. 金額・面積の桁区切りのカンマは除いて数値で返す。年度は和暦の文字列のまま返す
8. 所有者と納税義務者は、それぞれ明細書に書かれているものだけを返す。片方しか無ければもう片方は null

### 5.4 保存時の処理（A-10）
1. 画像をDBから取り出して解析する
2. `header` の市区町村〜納税義務者を、各行にコピーする
3. トランザクションの中で、その画像から作られた既存の行を削除し、新しい行を入れる。画像の `analysis_status` などを更新する
4. 失敗した場合は既存の行を変更せず、`analysis_status = failed` にする

## 6. Excel出力設計

### 6.1 生成方法
- `lib/document-generation/xlsx-writer.ts` に、最小限の .xlsx（Office Open XML）を作る処理を自作する。zip圧縮には **fflate**（依存なし、MIT）を使う
  - 理由: 既存方針でSheetJSは使わない。ExcelJSは依存が多い。必要な書式は限られているため自作で十分
- 作るファイル: `[Content_Types].xml`, `_rels/.rels`, `xl/workbook.xml`, `xl/_rels/workbook.xml.rels`, `xl/styles.xml`, `xl/sharedStrings.xml`（またはインライン文字列）, `xl/worksheets/sheet{n}.xml`
- 文字列は必ずXMLエスケープする。セルの値が `=`, `+`, `-`, `@` で始まる文字列でも、数式として扱われないよう文字列セル（`t="inlineStr"`）として書く
- Excel生成はブラウザ側で行い、`downloadBlob` でダウンロードする

### 6.2 シート構成

| シート | 内容 |
|---|---|
| 土地一覧 | 要件定義書 4.2 の列。1行目は見出し、最終行の次に合計行 |
| 家屋一覧 | 要件定義書 4.3 の列。同上 |
| 読取メモ | 画像ごとの: ファイル名・解析状態・解析日時・使用モデル・土地件数・家屋件数・要確認セル数・ページ表記。末尾に「空欄は明細書に記載がないか読み取れなかった項目です」などの注記 |

### 6.3 書式
- 見出し行: 太字・背景色（薄い灰）・枠線。ウィンドウ枠の固定（1行目と、所在・地番までの列）
- 列幅: 列ごとに固定値（所在は広め）
- 数値: 金額 `#,##0`、面積 `0.00`、負担水準 `0`
- セルの状態: `needs_review` は背景 #FFE4E1、`unreadable` は背景 #EEEEEE
- 合計行: 数値列に `SUM` 式。件数は「〇筆」「〇棟」
- 重複の行: 「要確認」列に「重複の可能性」と記入
- ファイル名: `課税明細一覧_{調査名}_{YYYYMMDD}.xlsx`（ファイル名に使えない文字は `_` に置換）

## 7. 権限・セキュリティ
- 調査・画像・行のすべてのAPIで、セッションのユーザーと `tax_surveys.owner_id` を照合する。行・画像は必ず `survey_id` を条件に含めて検索する（ID指定だけで他人のデータに届かないようにする）
- 画像のGET（A-7）も所有者確認を行い、`Cache-Control: private, no-store` を付ける
- OpenAIに送るのは解析APIで指定された1枚だけ。ログに画像や読み取り結果の中身を出さない
- 公開リポジトリのため、テスト用データは架空のものだけを使う。実際の課税明細書の画像はリポジトリに入れない（`.gitignore` に `課税明細書/` を追加）

## 8. テスト方針

| 種類 | 対象 | 内容 |
|---|---|---|
| 単体 | xlsx-writer | 生成したファイルをfflateで解凍し、各XMLの中身（セルの値・型・書式番号・SUM式・XMLエスケープ・数式に見える文字列が文字列のままか）を確認する |
| 単体 | tax-statement-xlsx | 列の順番と見出し、合計、要確認セルの色、読取メモの内容 |
| 単体 | 重複検出・合計 | 重複の判定条件、空欄を含む合計 |
| 単体 | スキーマ | strictモードの条件を満たすこと（既存のスキーマテストと同じ方法） |
| 単体 | 解析後の行の組み立て | ヘッダーの各行へのコピー、土地・家屋の振り分け、null の扱い |
| 単体 | API | 他人の調査・画像・行に届かないこと（404）、Originの検証、解析失敗時に既存の行が変わらないこと（既存の fake-server の形にならう） |
| E2E | 全体の流れ | `OCR_ENGINE=mock` で、調査作成 → 複数画像のアップロード → 解析 → セルの修正 → Excelのダウンロード（ファイルが生成されること） |
| 手動 | 実画像 | 利用者の許可を得たうえで、提供されたサンプル画像を実際に解析し、目視で照合する（土地・家屋の振り分け、課税地積の列、名義人の切り替わり、回転画像） |

## 9. 変更するファイル（予定）

- 新規
  - `types/tax-statement.ts`
  - `lib/ocr/schema/tax-statement-schema.ts`
  - `lib/tax-statement/`（行の組み立て・重複検出・合計）
  - `lib/document-generation/xlsx-writer.ts`, `lib/document-generation/tax-statement-xlsx.ts`
  - `app/api/tax-surveys/**`
  - `app/surveys/page.tsx`, `app/surveys/[id]/page.tsx`
  - `components/features/survey/**`
  - テスト一式
- 変更
  - `lib/ocr/openai-engine.ts`, `lib/ocr/mock-engine.ts`, `lib/ocr/types.ts`
  - `lib/db/schema.ts`（とマイグレーション）
  - `lib/server/api-auth.ts`
  - `components/features/case/app-header.tsx`
  - `package.json`（fflate を直接の依存に追加）
  - `README.md`, `docs/open-questions.md`
