import { test, expect } from "@playwright/test";

/** ケース1: 単純な売買1件の一連の業務フロー(書類確認→見積書→登記申請書PDF作成)。 */
test("売買サンプル案件を書類確認から登記申請書PDF作成まで一気通貫で操作できる", async ({ page }) => {
  await page.goto("/cases");
  await page.getByRole("button", { name: "サンプルデータ投入" }).click();
  await expect(page.getByRole("row", { name: /山田太郎 → 鈴木一郎/ })).toBeVisible();

  await page
    .getByRole("row", { name: /山田太郎 → 鈴木一郎/ })
    .getByRole("button", { name: "書類確認へ" })
    .click();
  await expect(page.getByText("書類アップロード（SC0201）")).toBeVisible();
  await expect(page.getByText("戸籍謄本_サンプル.pdf")).toBeVisible();

  await page.getByRole("link", { name: /売買契約書/ }).click();
  await expect(page.getByText("売買契約書（SC0202）")).toBeVisible();
  await expect(page.getByText("整合性チェック OK")).toBeVisible();

  // 個別書類画面の「次へ」は次の書類タブへ進む(全書類共通パターン)ため、
  // 一覧(SC0201)に戻り「見積書へ進む」で見積書画面へ遷移する。
  await page.getByRole("button", { name: "書類一覧へ戻る" }).click();
  await page.getByRole("button", { name: "見積書へ進む" }).click();
  await expect(page).toHaveURL(/\/quotation$/);
  await expect(page.getByText("見積書のアウトプット確認（SC0301）")).toBeVisible();
  // サンプルデータの明細は[報酬(60000/6000), 登録免許税(554000/0)]の順で登録される。
  const amountInputs = page.locator('table input[type="number"]');
  await expect(amountInputs.nth(2)).toHaveValue("554000");

  await page.getByRole("button", { name: "作成する（見積書PDF）" }).click();
  await expect(page.getByText("PDF作成済み")).toBeVisible();

  await page.getByRole("button", { name: "次へ" }).click();
  await expect(page).toHaveURL(/\/registration-menu$/);
  await page.getByRole("button", { name: "受領資料から登記申請書の作成" }).click();

  await expect(page).toHaveURL(/\/registration$/);
  await expect(page.getByText("登記申請書のアウトプット確認（SC0501）")).toBeVisible();
  await expect(page.getByLabel(/^登記の目的/)).toHaveValue("所有権移転");

  await page.getByRole("button", { name: "作成する（登記申請書PDF）" }).click();
  await expect(page.getByText("PDF作成済み")).toBeVisible();
});
