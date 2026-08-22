import type { ConsistencyCheckItem, OcrResultRecord, ReportTypeKey } from "@/types";
import { getReportType } from "@/types/document";
import { compareValues } from "./compare";
import { findOcr } from "./lookup";

type GetBlob = (documentId: string) => Promise<Blob | null>;

async function item(
  itemName: string,
  sourceValue: string,
  targetDocCategory: ReportTypeKey,
  targetItemName: string,
  targetValue: string,
  logic: ConsistencyCheckItem["comparisonLogic"],
  sealBlobs?: { source: Blob | null; target: Blob | null }
): Promise<ConsistencyCheckItem> {
  const outcome = await compareValues(sourceValue, targetValue, logic, sealBlobs);
  return {
    itemName,
    sourceValue,
    targetDocCategory: getReportType(targetDocCategory).label,
    targetItemName,
    targetValue,
    comparisonLogic: logic,
    result: outcome.result,
    message: outcome.message,
  };
}

/**
 * 書類種別ごとの整合性チェックルール。
 * 設計書(API_109 sheet3)の比較対象マトリクス(V1〜V38)の代表項目を実装したもの。
 * 全38項目の完全な再現ではなく、業務上重要な氏名・住所・日付・印影の突合を中心に実装している
 * (docs/design-compliance-review.md 参照)。
 */
export async function buildConsistencyCheckItems(
  reportTypeKey: ReportTypeKey,
  ocrResults: OcrResultRecord[],
  getBlob: GetBlob
): Promise<ConsistencyCheckItem[]> {
  const items: ConsistencyCheckItem[] = [];
  const inkan = findOcr(ocrResults, "inkan_shomei");
  const juminhyo = findOcr(ocrResults, "juminhyo");
  const saleContract = findOcr(ocrResults, "sale_contract");
  const receipt = findOcr(ocrResults, "receipt");
  const poa = findOcr(ocrResults, "power_of_attorney");
  const torokuLand = findOcr(ocrResults, "toroku_shikibetsu_land");
  const torokuBuilding = findOcr(ocrResults, "toroku_shikibetsu_building");
  const tokiLand = findOcr(ocrResults, "toki_joho_land");
  const tokiBuilding = findOcr(ocrResults, "toki_joho_building");

  switch (reportTypeKey) {
    case "sale_contract": {
      if (saleContract && inkan) {
        items.push(
          await item(
            "義務者氏名",
            saleContract.seller.value.name,
            "inkan_shomei",
            "氏名",
            inkan.name.value,
            "string"
          )
        );
        items.push(
          await item(
            "義務者住所",
            saleContract.seller.value.address,
            "inkan_shomei",
            "住所",
            inkan.address.value,
            "string"
          )
        );
      }
      if (saleContract && receipt) {
        items.push(
          await item(
            "契約日",
            saleContract.contractDate.value,
            "receipt",
            "売買日時",
            receipt.saleDateTime.value,
            "date"
          )
        );
      }
      break;
    }
    case "koseki_tohon": {
      // 戸籍謄本は氏名の突合のみ(本籍はクロスチェック対象書類が無いため対象外)。
      const koseki = findOcr(ocrResults, "koseki_tohon");
      if (koseki && inkan) {
        items.push(
          await item("氏名", koseki.name.value, "inkan_shomei", "氏名", inkan.name.value, "string")
        );
      }
      break;
    }
    case "juminhyo": {
      if (juminhyo && inkan) {
        items.push(
          await item("住所", juminhyo.address.value, "inkan_shomei", "住所", inkan.address.value, "string")
        );
      }
      break;
    }
    case "inkan_shomei": {
      if (inkan && saleContract) {
        items.push(
          await item("氏名", inkan.name.value, "sale_contract", "義務者氏名", saleContract.seller.value.name, "string")
        );
        const sourceBlob = await getBlob(inkan.documentId);
        const targetBlob = await getBlob(saleContract.documentId);
        items.push(
          await item("印影", "(印鑑証明書の印影)", "sale_contract", "印影", "(売買契約書の印影)", "seal", {
            source: sourceBlob,
            target: targetBlob,
          })
        );
      }
      break;
    }
    case "toroku_shikibetsu_land": {
      if (torokuLand && tokiLand) {
        items.push(
          await item(
            "登記名義人氏名",
            torokuLand.registeredHolderName.value,
            "toki_joho_land",
            "所有者氏名",
            tokiLand.ownerName.value,
            "string"
          )
        );
      }
      break;
    }
    case "toroku_shikibetsu_building": {
      if (torokuBuilding && tokiBuilding) {
        items.push(
          await item(
            "登記名義人氏名",
            torokuBuilding.registeredHolderName.value,
            "toki_joho_building",
            "所有者氏名",
            tokiBuilding.ownerName.value,
            "string"
          )
        );
      }
      break;
    }
    case "toki_joho_land": {
      if (tokiLand && torokuLand) {
        items.push(
          await item(
            "所有者氏名",
            tokiLand.ownerName.value,
            "toroku_shikibetsu_land",
            "登記名義人氏名",
            torokuLand.registeredHolderName.value,
            "string"
          )
        );
      }
      break;
    }
    case "toki_joho_building": {
      if (tokiBuilding && torokuBuilding) {
        items.push(
          await item(
            "所有者氏名",
            tokiBuilding.ownerName.value,
            "toroku_shikibetsu_building",
            "登記名義人氏名",
            torokuBuilding.registeredHolderName.value,
            "string"
          )
        );
      }
      break;
    }
    case "kazei_shomei": {
      // 課税証明書は課税価格計算の根拠として使用するため、単体の他書類との突合項目は設計書上明確でない。
      break;
    }
    case "receipt": {
      if (receipt && inkan) {
        items.push(
          await item("売主氏名", receipt.sellerName.value, "inkan_shomei", "氏名", inkan.name.value, "string")
        );
      }
      if (receipt && saleContract) {
        items.push(
          await item(
            "売買日時",
            receipt.saleDateTime.value,
            "sale_contract",
            "契約日",
            saleContract.contractDate.value,
            "date"
          )
        );
      }
      break;
    }
    case "power_of_attorney": {
      if (poa && inkan && poa.appointments[0]) {
        items.push(
          await item(
            "委任者氏名",
            poa.appointments[0].clientName,
            "inkan_shomei",
            "氏名",
            inkan.name.value,
            "string"
          )
        );
        const sourceBlob = await getBlob(poa.documentId);
        const targetBlob = await getBlob(inkan.documentId);
        items.push(
          await item("印影", "(委任状の印影)", "inkan_shomei", "印影", "(印鑑証明書の印影)", "seal", {
            source: sourceBlob,
            target: targetBlob,
          })
        );
      }
      break;
    }
    default:
      break;
  }

  return items;
}
