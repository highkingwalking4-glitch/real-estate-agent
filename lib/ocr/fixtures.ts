import { ocr } from "@/types/common";
import type {
  RegistrationType,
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

/**
 * OCRモック用の架空サンプルデータ。実在の人物・法人とは一切関係ない。
 * 登記種別(売買/抵当権設定)ごとに一貫した当事者設定にしている。
 */
const SALE = {
  seller: { name: "山田太郎", address: "東京都千代田区霞が関一丁目1番1号" },
  buyer: { name: "鈴木一郎", address: "東京都新宿区西新宿二丁目2番2号" },
  propertyAddress: "東京都千代田区霞が関一丁目1番地",
  contractDate: "2026/03/15",
};

const MORTGAGE = {
  mortgagor: { name: "佐藤花子", address: "大阪府大阪市北区梅田三丁目3番3号" },
  mortgagee: {
    name: "架空信用金庫株式会社",
    address: "大阪府大阪市中央区本町四丁目4番4号",
    representative: "代表取締役 田中次郎",
  },
  propertyAddress: "大阪府大阪市北区梅田三丁目3番地",
  contractDate: "2026/04/01",
};

function partyFor(registrationType: RegistrationType) {
  return registrationType === "sale"
    ? { name: SALE.seller.name, address: SALE.seller.address }
    : { name: MORTGAGE.mortgagor.name, address: MORTGAGE.mortgagor.address };
}

export function kosekiFixture(registrationType: RegistrationType): KosekiTohonOcr {
  const party = partyFor(registrationType);
  return {
    reportTypeKey: "koseki_tohon",
    honseki: ocr(party.address),
    name: ocr(party.name),
  };
}

export function juminhyoFixture(registrationType: RegistrationType): JuminhyoOcr {
  const party = partyFor(registrationType);
  return {
    reportTypeKey: "juminhyo",
    address: ocr(party.address),
    householder: ocr(party.name),
    issueDate: ocr("2026/02/01"),
    issuer: ocr("千代田区長"),
    familyMembers: [{ name: party.name, relationshipToHouseholder: "本人" }],
    myNumberPresent: false,
  };
}

export function inkanShomeiFixture(registrationType: RegistrationType): InkanShomeiOcr {
  const party = partyFor(registrationType);
  return {
    reportTypeKey: "inkan_shomei",
    name: ocr(party.name),
    address: ocr(party.address),
    issueDate: ocr("2026/02/01"),
    sealImageDetected: true,
  };
}

export function torokuShikibetsuFixture(
  kind: "toroku_shikibetsu_land" | "toroku_shikibetsu_building",
  registrationType: RegistrationType
): TorokuShikibetsuOcr {
  const address = registrationType === "sale" ? SALE.propertyAddress : MORTGAGE.propertyAddress;
  const party = registrationType === "sale" ? SALE.seller : MORTGAGE.mortgagor;
  return {
    reportTypeKey: kind,
    propertyAddress: ocr(address),
    propertyNumber: ocr("1234567890123"),
    houseNumber: kind === "toroku_shikibetsu_building" ? ocr("1番1") : undefined,
    receivedDate: ocr("2020/06/01"),
    receivedNumber: ocr("第12345号"),
    purposeOfRegistration: ocr("所有権移転"),
    registeredHolderName: ocr(party.name),
    registeredHolderAddress: ocr(party.address),
  };
}

export function tokiJohoFixture(
  kind: "toki_joho_land" | "toki_joho_building",
  registrationType: RegistrationType
): TokiJohoOcr {
  const address = registrationType === "sale" ? SALE.propertyAddress : MORTGAGE.propertyAddress;
  const party = registrationType === "sale" ? SALE.seller : MORTGAGE.mortgagor;
  return {
    reportTypeKey: kind,
    propertyNumber: ocr("1234567890123"),
    location: ocr(address),
    groundNumberOrHouseNumber: ocr("1番1"),
    categoryOrType: ocr(kind === "toki_joho_land" ? "宅地" : "居宅"),
    areaOrStructure: ocr(kind === "toki_joho_land" ? "165.28" : "木造かわらぶき2階建"),
    ownerName: ocr(party.name),
    rankNumber: ocr("2"),
    purpose: ocr("所有権移転"),
    receivedDate: ocr("2020/06/01"),
    receivedNumber: ocr("第12345号"),
    transferCause: ocr("売買"),
    transferDate: ocr("2020/06/01"),
    holderAddress: ocr(party.address),
    holderName: ocr(party.name),
  };
}

export function kazeiShomeiFixture(): KazeiShomeiOcr {
  return {
    reportTypeKey: "kazei_shomei",
    issueDate: ocr("2026/01/20"),
    lands: [
      {
        location: SALE.propertyAddress,
        groundNumber: "1番1",
        category: "宅地",
        area: 165.28,
        taxableStandardAmount: 18_500_000,
      },
    ],
    buildings: [
      {
        location: SALE.propertyAddress,
        houseNumber: "1番1",
        types: "居宅",
        structure: "木造かわらぶき2階建",
        floorArea: 98.76,
        landArea: 165.28,
        taxableStandardAmount: 9_200_000,
      },
    ],
  };
}

export function receiptFixture(): ReceiptOcr {
  return {
    reportTypeKey: "receipt",
    buyer: ocr(SALE.buyer.name),
    saleDateTime: ocr(SALE.contractDate),
    landLocation: ocr(SALE.propertyAddress),
    landCategory: ocr("宅地"),
    landArea: ocr(165.28),
    buildingHouseNumber: ocr("1番1"),
    buildingType: ocr("居宅"),
    buildingStructure: ocr("木造かわらぶき2階建"),
    buildingFloorArea: ocr(98.76),
    sellerName: ocr(SALE.seller.name),
    sellerAddress: ocr(SALE.seller.address),
  };
}

export function powerOfAttorneyFixture(registrationType: RegistrationType): PowerOfAttorneyOcr {
  const party = partyFor(registrationType);
  return {
    reportTypeKey: "power_of_attorney",
    appointments: [
      {
        agentAddress: "東京都港区虎ノ門一丁目1番1号",
        agentName: "司法書士 鈴木事務所 鈴木花子",
        purposeOfRegistration: registrationType === "sale" ? "所有権移転登記" : "抵当権設定登記",
        dateOfAppointment: registrationType === "sale" ? SALE.contractDate : MORTGAGE.contractDate,
        clientAddress: party.address,
        clientName: party.name,
      },
    ],
    sealImageDetected: true,
  };
}

export function saleContractFixture(): SaleContractOcr {
  return {
    reportTypeKey: "sale_contract",
    title: ocr("不動産売買契約書"),
    seller: ocr({ address: SALE.seller.address, name: SALE.seller.name }),
    purchasers: ocr([{ address: SALE.buyer.address, name: SALE.buyer.name }]),
    lands: [
      {
        location: SALE.propertyAddress,
        groundNumber: "1番1",
        groundCategory: "宅地",
        area: 165.28,
        share: "1分の1",
      },
    ],
    buildings: [
      {
        location: SALE.propertyAddress,
        houseNumber: "1番1",
        types: "居宅",
        structure: "木造かわらぶき2階建",
        floorArea: 98.76,
        share: "1分の1",
      },
    ],
    siteRights: [],
    priceInfo: {
      landPrice: 18_500_000,
      buildingPrice: 9_200_000,
      deposit: 1_000_000,
      remainingPayment: 26_700_000,
      total: 27_700_000,
    },
    ownershipTransferDate: ocr(SALE.contractDate),
    contractDate: ocr(SALE.contractDate),
  };
}

export function loanMortgageContractFixture(): LoanMortgageContractOcr {
  return {
    reportTypeKey: "loan_mortgage_contract",
    contractDate: ocr(MORTGAGE.contractDate),
    contractType: ocr("金銭消費貸借兼抵当権設定契約"),
    claimAmount: ocr(20_000_000),
    interestRate: ocr("年2.475%"),
    penaltyRate: ocr("年14.5%"),
    loanExecutionDate: ocr(MORTGAGE.contractDate),
    debtors: [{ address: MORTGAGE.mortgagor.address, name: MORTGAGE.mortgagor.name }],
    mortgagees: [
      {
        address: MORTGAGE.mortgagee.address,
        name: MORTGAGE.mortgagee.name,
        companyName: MORTGAGE.mortgagee.name,
        representative: MORTGAGE.mortgagee.representative,
      },
    ],
    mortgagors: [{ address: MORTGAGE.mortgagor.address, name: MORTGAGE.mortgagor.name }],
    lands: [
      {
        location: MORTGAGE.propertyAddress,
        groundNumber: "3番3",
        groundCategory: "宅地",
        area: 132.4,
      },
    ],
    buildings: [
      {
        location: MORTGAGE.propertyAddress,
        houseNumber: "3番3",
        types: "居宅",
        structure: "鉄骨造スレートぶき2階建",
        floorArea: 105.2,
      },
    ],
  };
}
