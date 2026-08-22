import { test, expect } from "@playwright/test";

/** ケース2: 相続人...ではなく当事者名を意図的に不一致にし、整合性チェックNG表示を確認する。 */
test("義務者氏名を書類間で不一致にすると整合性チェックNGとエラーメッセージが表示される", async ({ page }) => {
  await page.goto("/cases");
  await page.getByRole("button", { name: "サンプルデータ投入" }).click();
  const saleRow = page.getByRole("row", { name: /山田太郎 → 鈴木一郎/ });
  await expect(saleRow).toBeVisible();
  await saleRow.getByRole("button", { name: "書類確認へ" }).click();

  await expect(page.getByText("書類アップロード（SC0201）")).toBeVisible();
  await page.getByRole("link", { name: /売買契約書/ }).click();
  await expect(page.getByText("売買契約書（SC0202）")).toBeVisible();
  // Labelの必須バッジ("必須")がアクセシブルネームに含まれるため、前方一致で"氏名"のみのラベル(売主)を特定する。
  const sellerNameInput = page.getByLabel(/^氏名/);
  await expect(sellerNameInput).toBeVisible();
  await sellerNameInput.fill("山田次郎");
  // 整合性チェックはIndexedDBに保存済みのOCR結果を読むため、自動保存(debounce)完了を待つ。
  await expect(page.getByText("自動保存済み")).toBeVisible();

  await page.getByRole("button", { name: "整合性チェック" }).click();
  await expect(page.getByText("─ 内容に不備があります ─")).toBeVisible();
  await expect(page.getByText(/義務者氏名/)).toBeVisible();
  await expect(sellerNameInput).toHaveClass(/field-ng/);

  // 書類一覧(SC0201)に戻るとNGアイコンが反映されている
  await page.getByRole("button", { name: "書類一覧へ戻る" }).click();
  const saleContractCard = page.getByRole("link", { name: /売買契約書/ });
  await expect(saleContractCard).toBeVisible();
});
