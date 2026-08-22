import { test, expect } from "@playwright/test";

/** ケース3: 見積書PDF作成後、各種申請書作成メニューで「受領資料から〜」以外が非活性であることを確認する。 */
test("見積書PDF作成後、申請書作成メニューは受領資料からの作成のみ選択できる", async ({ page }) => {
  await page.goto("/cases");
  await page.getByRole("button", { name: "サンプルデータ投入" }).click();
  await page
    .getByRole("row", { name: /山田太郎 → 鈴木一郎/ })
    .getByRole("button", { name: "書類確認へ" })
    .click();

  await page.getByRole("button", { name: "見積書へ進む" }).click();
  await expect(page.getByText("見積書のアウトプット確認（SC0301）")).toBeVisible();
  await page.getByRole("button", { name: "作成する（見積書PDF）" }).click();
  await expect(page.getByText("PDF作成済み")).toBeVisible();

  await page.getByRole("button", { name: "次へ" }).click();
  await expect(page).toHaveURL(/\/registration-menu$/);

  const activeButton = page.getByRole("button", { name: /受領資料から登記申請書の作成/ });
  await expect(activeButton).toBeEnabled();

  for (const label of ["自製した登記申請書の修正", "委任状自動作成", "登記原因証明情報自動作成", "家屋証明書自動作成"]) {
    const disabledButton = page.getByRole("button", { name: new RegExp(label) });
    await expect(disabledButton).toBeDisabled();
  }
});
