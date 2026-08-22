import { seedSaleCase, seedMortgageCase, clearAllSampleData } from "./seed";

export { clearAllSampleData };

/** SC0101画面の「サンプルデータ投入」ボタンから呼び出す。売買・抵当権設定の各1ケースを作成する。 */
export async function seedSampleData(): Promise<{ saleCaseId: string; mortgageCaseId: string }> {
  const saleCaseId = await seedSaleCase();
  const mortgageCaseId = await seedMortgageCase();
  return { saleCaseId, mortgageCaseId };
}
