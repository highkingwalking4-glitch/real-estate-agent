import { test, expect } from "@playwright/test";

/** ケース4: 設計書上の特殊ケース(抵当権設定登記)。書類タブの出し分けとSC0213の整合性チェック非活性を確認する。 */
test("抵当権設定案件では書類タブが専用書類に切り替わり、SC0213の整合性チェックは非活性になる", async ({ page }) => {
  await page.goto("/cases");
  await page.getByRole("button", { name: "サンプルデータ投入" }).click();
  const mortgageRow = page.getByRole("row", { name: /佐藤花子/ });
  await expect(mortgageRow).toBeVisible();
  await mortgageRow.getByRole("button", { name: "書類確認へ" }).click();

  await expect(page.getByText("書類アップロード（SC0201）")).toBeVisible();
  await expect(page.getByText("抵当権設定登記に必要な書類")).toBeVisible();
  await expect(page.getByRole("link", { name: /金銭消費貸借兼抵当権設定契約書/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /^売買契約書/ })).toHaveCount(0);

  await page.getByRole("link", { name: /金銭消費貸借兼抵当権設定契約書/ }).click();
  await expect(page.getByText("整合性チェックは設計書上「未実装」")).toBeVisible();
  await expect(page.getByRole("button", { name: "整合性チェック" })).toBeDisabled();

  await page.goto(page.url().replace(/\/documents\/.*/, "/registration"));
  await expect(page.getByText("債務者", { exact: true })).toBeVisible();
  await expect(page.getByText("抵当権者", { exact: true })).toBeVisible();
  await expect(page.getByText("権利者", { exact: true })).toHaveCount(0);
});
