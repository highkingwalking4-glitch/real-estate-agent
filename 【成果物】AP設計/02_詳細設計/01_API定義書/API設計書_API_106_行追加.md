# API 設計書\_API*106*行追加

## 1. 概要

行追加 API は、指定されたテーブルに新しい行データを追加する機能を提供する。主に申請画面や帳票アップロード画面の明細行追加操作時に利用する。

## 2. クラス情報

| 項番 | 層            | クラス名/SQL 名  | パッケージ名                            | 概要                                                                                       |
| ---- | ------------- | ---------------- | --------------------------------------- | ------------------------------------------------------------------------------------------ |
| 1    | Controller    | add_row          | app.api.v1.endpoints.general_controller | /row POST リクエストを受け付け、サービス層へ処理を委譲する。                               |
| 2    | Service       | GeneralService   | app.services.general_service            | add_row メソッドでビジネスロジックを実装し、Repository 層と DTO を連携。                   |
| 3    | Repository/db | RowDb            | app.common.db.row_db                    | insert_table_row メソッドで DB への INSERT 処理を実行。select_detail_id で ID 採番も担当。 |
| 4    | DTO           | RowRequest       | app.pojo.mock.row_add                   | 行追加用のリクエスト DTO。リクエストパラメータのバリデーションも担当。                     |
| 5    | SQL           | insert_table_row | app.common.db.row_db                    | 本 SQL は RowDb.insert_table_row で利用。指定テーブルに INSERT 文を発行。                  |
| 6    | SQL           | select_detail_id | app.common.db.row_db                    | 本 SQL は RowDb.select_detail_id で利用。明細 ID の最大値を取得し、次の ID を採番。        |

## 3. 入力値

### 3.1 リクエスト方式

| 項番 | 項目          | 内容                     |
| ---- | ------------- | ------------------------ |
| 1    | HTTP メソッド | POST                     |
| 2    | URL           | /row                     |
| 3    | Content-Type  | application/json         |
| 4    | I/F 元        | クライアント             |
| 5    | I/F 先        | サーバ                   |
| 6    | 文字コード    | UTF-8                    |
| 7    | 認証          | JWT 必須（JWT トークン） |

### 3.2 ヘッダー項目

| 項番 | 項目          | 内容例           |
| ---- | ------------- | ---------------- |
| 1    | Content-Type  | application/json |
| 2    | Authorization | JWT トークン     |

### 3.3 リクエストデータ項目

| 項番 | 論理名         | 物理名               | 型  | 必須/任意 | 説明               | 例                 |
| ---- | -------------- | -------------------- | --- | --------- | ------------------ | ------------------ |
| 1    | テーブル名     | table                | str | 必須      | 追加対象テーブル名 | t_quotation_amount |
| 2    | 事件 ID        | event_id             | str | 必須      | 10 桁の事件 ID     | "2025010101"       |
| 3    | 登記番号       | registration_id      | str | 任意      | 3 桁の登記番号     | "001"              |
| 4    | 登記種別 ID    | registration_type_id | str | 任意      | 登記種別 ID        | "001"              |
| 5    | 種別・項目区分 | type_item_flg        | str | 任意      | 種別・項目区分     | "1"                |
| 6    | 身分種別 ID    | type_id              | str | 任意      | 身分種別 ID        | "001"              |
| 7    | 帳票種別 ID    | report_type_id       | str | 任意      | 帳票種別 ID        | "101"              |
| 8    | 明細 ID        | detail_id            | str | 任意      | 明細 ID            | "003"              |

### 3.4 リクエストデータサンプル

```json
{
  "table": "t_quotation_amount",
  "event_id": "2025010101",
  "registration_id": "001",
  "registration_type_id": "001",
  "type_item_flg": "0",
  "type_id": "001",
  "report_type_id": "101",
  "detail_id": "003"
}
```

## 4. 出力値

### 4.1 レスポンス方式

| 項番 | 項目         | 内容             |
| ---- | ------------ | ---------------- |
| 1    | Content-Type | application/json |
| 2    | 文字コード   | UTF-8            |
| 3    | I/F 元       | サーバ           |
| 4    | I/F 先       | クライアント     |
| 5    | ステータス   | 200/404/500      |

### 4.2 レスポンスデータ項目

| 項番 | 論理名  | 物理名    | 型  | 説明              | 例                 |
| ---- | ------- | --------- | --- | ----------------- | ------------------ |
| 1    | 明細 ID | detail_id | str | 追加された明細 ID | "003"または"00001" |

### 4.3 レスポンスデータサンプル

```json
{
  "detail_id": "003"
}
```

#### エラー時サンプル

```json
{
  "error_type": "DBエラー",
  "error_msg": "パラメータ不正"
}
```

## 5. 処理フロー

```plantuml
@startuml
start
:リクエスト受信;
:パラメータバリデーション;
:サービス層呼び出し;
:明細ID採番 (select_detail_id);
:DB登録 (insert_table_row);
:status=successを返却;
stop
@enduml
```

## 6. 処理概要

1. リクエストを受信する。
2. JWT トークンを認証・認可する。
3. 入力パラメータ（table, event_id, registration_id 等）をバリデーションする。
4. サービス層に処理を委譲する。
5. 明細 ID を採番する（select_detail_id）。
6. DB に新規行を登録する（insert_table_row）。
7. 結果（detail_id）を返却する。
8. 例外発生時はエラーレスポンスを返却する。

## 7. 処理シークエンス図

```mermaid
sequenceDiagram
    participant Client as クライアント
    participant Controller as コントローラー
    participant Service as サービス層
    participant Repository as RowDb
    participant DB as データベース

    Client->>Controller: 1 リクエスト送信
    Controller->>Controller: 2 パラメータバリデーション
    Controller->>Service: 3 サービス層呼び出し
    Service->>Repository: 4 明細ID採番 (select_detail_id)
    Repository->>DB: 5 SQL実行 (SELECT MAX)
    DB-->>Repository: 採番結果返却
    Service->>Repository: 6 DB登録 (insert_table_row)
    Repository->>DB: 7 SQL実行 (INSERT)
    DB-->>Repository: 登録結果返却
    Service->>Controller: 8 結果返却
    Controller->>Client: 9 レスポンス返却
```

## 8. 処理結果コード一覧

| 項番 | HTTP ステータス | 処理結果 | エラーメッセージ例 | 条件                                 |
| ---- | --------------- | -------- | ------------------ | ------------------------------------ |
| 1    | 200             | success  | なし               | 正常に追加できた場合                 |
| 2    | 404             | failed   | パラメータ不正     | 必須項目未入力・バリデーションエラー |
| 3    | 500             | failed   | －                 | サーバ内部エラー                     |

## 9. 備考

なし
