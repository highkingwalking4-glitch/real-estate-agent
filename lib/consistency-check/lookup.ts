import type {
  OcrResultRecord,
  ReportTypeKey,
  KosekiTohonOcr,
  JuminhyoOcr,
  InkanShomeiOcr,
  TorokuShikibetsuOcr,
  TokiJohoOcr,
  KazeiShomeiOcr,
  ReceiptOcr,
  PowerOfAttorneyOcr,
  SaleContractOcr,
  LoanMortgageContractOcr,
} from "@/types";

interface OcrByKey {
  koseki_tohon: KosekiTohonOcr;
  juminhyo: JuminhyoOcr;
  inkan_shomei: InkanShomeiOcr;
  toroku_shikibetsu_land: TorokuShikibetsuOcr;
  toroku_shikibetsu_building: TorokuShikibetsuOcr;
  toki_joho_land: TokiJohoOcr;
  toki_joho_building: TokiJohoOcr;
  kazei_shomei: KazeiShomeiOcr;
  receipt: ReceiptOcr;
  power_of_attorney: PowerOfAttorneyOcr;
  sale_contract: SaleContractOcr;
  loan_mortgage_contract: LoanMortgageContractOcr;
}

export function findOcr<K extends ReportTypeKey>(
  records: OcrResultRecord[],
  key: K
): (OcrByKey[K] & { documentId: string }) | undefined {
  const record = records.find((r) => r.reportTypeKey === key);
  if (!record) return undefined;
  return { ...(record.data as OcrByKey[K]), documentId: record.documentId };
}
