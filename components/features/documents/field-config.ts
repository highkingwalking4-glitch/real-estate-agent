import type { ReportTypeKey } from "@/types";

export interface FieldConfig {
  path: string; // OcrResultオブジェクトへのドットパス(Traceableの場合は末尾に".value")
  label: string;
  type?: "text" | "number" | "date" | "textarea";
  required?: boolean;
}

/**
 * 単純なスカラー項目のみで構成される書類種別のフィールド定義。
 * 家族情報リスト・明細リストを持つ書類(住民票/売買契約書/委任状/課税証明書/金銭貸借契約書)は
 * components/features/documents/forms/ 配下の専用コンポーネントで扱う。
 */
export const SIMPLE_FIELD_CONFIGS: Partial<Record<ReportTypeKey, FieldConfig[]>> = {
  koseki_tohon: [
    { path: "honseki.value", label: "本籍", required: true },
    { path: "name.value", label: "氏名", required: true },
  ],
  inkan_shomei: [
    { path: "name.value", label: "氏名", required: true },
    { path: "address.value", label: "住所", required: true },
    { path: "issueDate.value", label: "発行日", type: "date", required: true },
  ],
  toroku_shikibetsu_land: [
    { path: "propertyAddress.value", label: "不動産の住所", required: true },
    { path: "propertyNumber.value", label: "不動産番号", required: true },
    { path: "receivedDate.value", label: "受付年月日", type: "date" },
    { path: "receivedNumber.value", label: "受付番号" },
    { path: "purposeOfRegistration.value", label: "登記の目的" },
    { path: "registeredHolderName.value", label: "登記名義人氏名", required: true },
    { path: "registeredHolderAddress.value", label: "登記名義人住所", required: true },
  ],
  toroku_shikibetsu_building: [
    { path: "propertyAddress.value", label: "不動産の住所", required: true },
    { path: "propertyNumber.value", label: "不動産番号", required: true },
    { path: "houseNumber.value", label: "家屋番号" },
    { path: "receivedDate.value", label: "受付年月日", type: "date" },
    { path: "receivedNumber.value", label: "受付番号" },
    { path: "purposeOfRegistration.value", label: "登記の目的" },
    { path: "registeredHolderName.value", label: "登記名義人氏名", required: true },
    { path: "registeredHolderAddress.value", label: "登記名義人住所", required: true },
  ],
  toki_joho_land: [
    { path: "propertyNumber.value", label: "不動産番号" },
    { path: "location.value", label: "所在", required: true },
    { path: "groundNumberOrHouseNumber.value", label: "地番" },
    { path: "categoryOrType.value", label: "地目" },
    { path: "areaOrStructure.value", label: "地積" },
    { path: "ownerName.value", label: "所有者氏名", required: true },
    { path: "rankNumber.value", label: "順位番号" },
    { path: "purpose.value", label: "登記の目的" },
    { path: "receivedDate.value", label: "受付年月日", type: "date" },
    { path: "receivedNumber.value", label: "受付番号" },
    { path: "transferCause.value", label: "移転原因" },
    { path: "transferDate.value", label: "移転年月日", type: "date" },
    { path: "holderName.value", label: "権利者氏名" },
    { path: "holderAddress.value", label: "権利者住所" },
  ],
  toki_joho_building: [
    { path: "propertyNumber.value", label: "不動産番号" },
    { path: "location.value", label: "所在", required: true },
    { path: "groundNumberOrHouseNumber.value", label: "家屋番号" },
    { path: "categoryOrType.value", label: "種類" },
    { path: "areaOrStructure.value", label: "構造" },
    { path: "ownerName.value", label: "所有者氏名", required: true },
    { path: "rankNumber.value", label: "順位番号" },
    { path: "purpose.value", label: "登記の目的" },
    { path: "receivedDate.value", label: "受付年月日", type: "date" },
    { path: "receivedNumber.value", label: "受付番号" },
    { path: "transferCause.value", label: "移転原因" },
    { path: "transferDate.value", label: "移転年月日", type: "date" },
    { path: "holderName.value", label: "権利者氏名" },
    { path: "holderAddress.value", label: "権利者住所" },
  ],
  receipt: [
    { path: "buyer.value", label: "買主", required: true },
    { path: "saleDateTime.value", label: "売買日時", type: "date", required: true },
    { path: "landLocation.value", label: "土地の所在" },
    { path: "landCategory.value", label: "土地の地目" },
    { path: "landArea.value", label: "土地の地積", type: "number" },
    { path: "buildingHouseNumber.value", label: "建物の家屋番号" },
    { path: "buildingType.value", label: "建物の種類" },
    { path: "buildingStructure.value", label: "建物の構造" },
    { path: "buildingFloorArea.value", label: "建物の床面積", type: "number" },
    { path: "sellerName.value", label: "売主氏名", required: true },
    { path: "sellerAddress.value", label: "売主住所", required: true },
  ],
};
