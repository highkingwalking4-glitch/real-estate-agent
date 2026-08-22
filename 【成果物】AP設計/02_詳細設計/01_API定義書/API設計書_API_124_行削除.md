# API 設計書\_API*124*行削除

## 1. 概要

行削除 API は、指定されたテーブルから特定の行データを削除する機能を提供する。主に申請画面や帳票アップロード画面の明細削除操作時に利用する。

## 2. クラス情報

| 項番 | 層            | クラス名/SQL 名  | パッケージ名                            | 概要                                                                        |
| ---- | ------------- | ---------------- | --------------------------------------- | --------------------------------------------------------------------------- |
| 1    | Controller    | delete_row       | app.api.v1.endpoints.general_controller | /row DELETE リクエストを受け付け、サービス層へ処理を委譲する。              |
| 2    | Service       | GeneralService   | app.services.general_service            | delete_row メソッドでビジネスロジックを実装し、Repository 層と DTO を連携。 |
| 3    | Repository/db | RowDb            | app.common.db.row_db                    | delete_row_by_id メソッドで DB への DELETE 処理を実行。                     |
| 4    | DTO           | RowRequest       | app.pojo.mock.row_add                   | 行削除用のリクエスト DTO。リクエストパラメータのバリデーションも担当。      |
| 5    | SQL           | delete_row_by_id | app.common.db.row_db                    | 本 SQL は RowDb.delete_row_by_id で利用。指定テーブルに DELETE 文を発行。   |

## 3. 入力値

### 3.1 リクエスト方式

| 項番 | 項目          | 内容                     |
| ---- | ------------- | ------------------------ |
| 1    | HTTP メソッド | DELETE                   |
| 2    | URL           | /row                     |
| 3    | Content-Type  | application/json         |
| 4    | I/F 元        | クライアント             |
| 5    | I/F 先        | サーバー                 |
| 6    | 文字コード    | UTF-8                    |
| 7    | 認証          | JWT 必須（JWT トークン） |

### 3.2 ヘッダー項目

| 項番 | 項目          | 内容             |
| ---- | ------------- | ---------------- |
| 1    | Content-Type  | application/json |
| 2    | Authorization | JWT トークン     |

### 3.3 リクエストデータ項目

| 項番 | 論理名      | 物理名               | 型  | 必須/任意 | 説明                 | 例                  |
| ---- | ----------- | -------------------- | --- | --------- | -------------------- | ------------------- |
| 1    | テーブル名  | table                | str | 必須      | 削除対象テーブル名   | t_registration_info |
| 2    | 事件 ID     | event_id             | str | 必須      | 10 桁の事件 ID       | "1000000001"        |
| 3    | 登記番号    | registration_id      | str | 任意      | 3 桁の登記番号       | "001"               |
| 4    | 帳票種別 ID | report_type_id       | str | 任意      | 帳票種別 ID          | "101"               |
| 5    | 登記種別 ID | registration_type_id | str | 任意      | 登記種別 ID          | "201"               |
| 6    | 明細 ID     | detail_id            | str | 任意      | 指定された明細行     | "001"               |
| 7    | 家族明細 ID | family_detail_id     | str | 任意      | 指定された家族明細行 | "001"               |

### 3.4 リクエストデータサンプル

```json
{
  "table": "t_registration_info",
  "event_id": "1000000001",
  "registration_id": "001",
  "report_type_id": "101",
  "registration_type_id": "201",
  "detail_id": "001",
  "family_detail_id": "001"
}
```

## 4. 出力値

### 4.1 レスポンス方式

| 項番 | 項目         | 内容             |
| ---- | ------------ | ---------------- |
| 1    | Content-Type | application/json |
| 2    | 文字コード   | UTF-8            |
| 3    | I/F 元       | サーバー         |
| 4    | I/F 先       | クライアント     |
| 5    | ステータス   | 200/404/500      |

### 4.2 レスポンスデータ項目

| 項番 | 論理名     | 物理名 | 型  | 説明                | 例        |
| ---- | ---------- | ------ | --- | ------------------- | --------- |
| 1    | ステータス | status | str | 削除結果（success） | "success" |

### 4.3 レスポンスデータサンプル

正常系:

```json
{
  "status": "success"
}
```

失敗時:

```json
{
  "error_type": "E_500_200",
  "error_msg": "{table}の削除に失敗しました"
}
```

## 5. 処理フロー

```plantuml
@startuml
start
:リクエスト受信;
:パラメータバリデーション;
:サービス層呼び出し;
:DB削除 (delete_row_by_id);
if (削除成功?) then (yes)
    :status=successを返却;
else (no)
    :スロー異常;
endif
stop
@enduml
```

## 6. 処理概要

1. リクエストを受信する。
2. JWT トークンを認証・認可する。
3. 入力パラメータ（table, event_id, registration_id 等）をバリデーションする。
4. サービス層に処理を委譲する。
5. DB から該当行を削除する（delete_row_by_id）。
6. 削除件数を確認し、削除が成功した場合は"success"を返却する。
7. 削除が失敗または該当データが存在しない場合は"faild"を返却する。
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
    Service->>Repository: 4 DB削除 (delete_row_by_id)
    Repository->>DB: 5 SQL実行 (DELETE)
    DB-->>Repository: 削除件数返却
    Service->>Controller: 6 結果返却
    Controller->>Client: 7 レスポンス返却
```

## 8. 処理結果コード一覧

| 項番 | HTTP ステータス | 処理結果 | エラーメッセージ | 条件                                 |
| ---- | --------------- | -------- | ---------------- | ------------------------------------ |
| 1    | 200             | success  | なし             | 削除成功                             |
| 4    | 404             | error    | パラメータ不正   | 必須項目未入力・バリデーションエラー |
| 5    | 500             | error    | －               | サーバー内部エラー                   |

## 9. 備考

なし
