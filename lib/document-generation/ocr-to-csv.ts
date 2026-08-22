import type { OcrResult } from "@/types";

function tv(value: { value: unknown } | undefined): string {
  if (!value) return "";
  return String(value.value ?? "");
}

/** 書類アップロード画面の「ダウンロード」ボタン用。OCR結果を項目名/値のCSV行に変換する。 */
export function ocrResultToCsvRows(data: OcrResult): (string | number)[][] {
  const rows: (string | number)[][] = [["項目", "値"]];

  switch (data.reportTypeKey) {
    case "koseki_tohon":
      rows.push(["本籍", tv(data.honseki)], ["氏名", tv(data.name)]);
      break;
    case "juminhyo":
      rows.push(
        ["住所", tv(data.address)],
        ["世帯主", tv(data.householder)],
        ["発行日", tv(data.issueDate)],
        ["発行者", tv(data.issuer)],
        ["マイナンバー記載", data.myNumberPresent ? "あり" : "なし"]
      );
      data.familyMembers.forEach((m, i) => rows.push([`家族${i + 1} 氏名/続柄`, `${m.name} / ${m.relationshipToHouseholder}`]));
      break;
    case "inkan_shomei":
      rows.push(["氏名", tv(data.name)], ["住所", tv(data.address)], ["発行日", tv(data.issueDate)]);
      break;
    case "toroku_shikibetsu_land":
    case "toroku_shikibetsu_building":
      rows.push(
        ["不動産の所在", tv(data.propertyAddress)],
        ["不動産番号", tv(data.propertyNumber)],
        ["受付年月日", tv(data.receivedDate)],
        ["受付番号", tv(data.receivedNumber)],
        ["登記の目的", tv(data.purposeOfRegistration)],
        ["登記名義人氏名", tv(data.registeredHolderName)],
        ["登記名義人住所", tv(data.registeredHolderAddress)]
      );
      break;
    case "toki_joho_land":
    case "toki_joho_building":
      rows.push(
        ["不動産番号", tv(data.propertyNumber)],
        ["所在", tv(data.location)],
        ["所有者氏名", tv(data.ownerName)],
        ["登記の目的", tv(data.purpose)],
        ["受付年月日", tv(data.receivedDate)],
        ["権利者氏名", tv(data.holderName)],
        ["権利者住所", tv(data.holderAddress)]
      );
      break;
    case "kazei_shomei":
      rows.push(["発行日", tv(data.issueDate)]);
      data.lands.forEach((l, i) => rows.push([`土地${i + 1}`, `${l.location} ${l.groundNumber} 標準額${l.taxableStandardAmount}円`]));
      data.buildings.forEach((b, i) => rows.push([`建物${i + 1}`, `${b.location} ${b.houseNumber} 標準額${b.taxableStandardAmount}円`]));
      break;
    case "receipt":
      rows.push(["買主", tv(data.buyer)], ["売買日時", tv(data.saleDateTime)], ["売主氏名", tv(data.sellerName)], ["売主住所", tv(data.sellerAddress)]);
      break;
    case "power_of_attorney":
      data.appointments.forEach((a, i) => {
        rows.push(
          [`委任者${i + 1}`, `${a.clientAddress} ${a.clientName}`],
          [`代理人${i + 1}`, `${a.agentAddress} ${a.agentName}`],
          [`登記の目的${i + 1}`, a.purposeOfRegistration]
        );
      });
      break;
    case "sale_contract":
      rows.push(
        ["契約日", tv(data.contractDate)],
        ["売主", `${data.seller.value.address} ${data.seller.value.name}`],
        ["買主", data.purchasers.value.map((p) => `${p.address} ${p.name}`).join(" / ")]
      );
      data.lands.forEach((l, i) => rows.push([`土地${i + 1}`, `${l.location} ${l.groundNumber} ${l.area}㎡`]));
      data.buildings.forEach((b, i) => rows.push([`建物${i + 1}`, `${b.location} ${b.houseNumber} ${b.floorArea}㎡`]));
      rows.push(["代金合計", data.priceInfo.total]);
      break;
    case "loan_mortgage_contract":
      rows.push(
        ["契約日", tv(data.contractDate)],
        ["債権額", tv(data.claimAmount)],
        ["利率", tv(data.interestRate)],
        ["損害金利率", tv(data.penaltyRate)]
      );
      data.debtors.forEach((d, i) => rows.push([`債務者${i + 1}`, `${d.address} ${d.name}`]));
      data.mortgagees.forEach((m, i) => rows.push([`抵当権者${i + 1}`, `${m.address} ${m.companyName ?? m.name}`]));
      break;
    default:
      break;
  }

  return rows;
}
