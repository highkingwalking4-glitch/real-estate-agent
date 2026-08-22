"use client";

import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { ListSection } from "./list-section";
import type { LoanMortgageContractOcr, SaleContractPartyInfo, SaleContractLandItem, SaleContractBuildingItem } from "@/types";

interface Props {
  data: LoanMortgageContractOcr;
  onChange: (data: LoanMortgageContractOcr) => void;
}

const emptyParty: SaleContractPartyInfo = { address: "", name: "" };
const emptyLand: SaleContractLandItem = { location: "", groundNumber: "", groundCategory: "", area: 0 };
const emptyBuilding: SaleContractBuildingItem = { location: "", houseNumber: "", types: "", structure: "", floorArea: 0 };

function partyRows<K extends "debtors" | "mortgagees" | "mortgagors">(
  data: LoanMortgageContractOcr,
  onChange: (d: LoanMortgageContractOcr) => void,
  key: K,
  title: string,
  showCompany?: boolean
) {
  return (
    <ListSection
      title={title}
      items={data[key]}
      onAdd={() => onChange({ ...data, [key]: [...data[key], emptyParty] })}
      onRemove={(i) => onChange({ ...data, [key]: data[key].filter((_, idx) => idx !== i) })}
      renderRow={(item, i) => (
        <div className="grid grid-cols-4 gap-2">
          <Input
            placeholder="氏名/名称"
            value={item.name}
            onChange={(e) => {
              const next = [...data[key]];
              next[i] = { ...next[i], name: e.target.value };
              onChange({ ...data, [key]: next });
            }}
          />
          <Input
            className="col-span-2"
            placeholder="住所"
            value={item.address}
            onChange={(e) => {
              const next = [...data[key]];
              next[i] = { ...next[i], address: e.target.value };
              onChange({ ...data, [key]: next });
            }}
          />
          {showCompany && (
            <Input
              placeholder="代表者"
              value={item.representative ?? ""}
              onChange={(e) => {
                const next = [...data[key]];
                next[i] = { ...next[i], representative: e.target.value, companyName: item.name };
                onChange({ ...data, [key]: next });
              }}
            />
          )}
        </div>
      )}
    />
  );
}

/** SC0213 金銭消費貸借兼抵当権設定契約書。設計書に「整合性チェック未実装」と明記されている書類。 */
export function LoanMortgageContractForm({ data, onChange }: Props) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-3 gap-4">
        <Field label="契約日" required>
          <Input auto value={data.contractDate.value} onChange={(e) => onChange({ ...data, contractDate: { ...data.contractDate, value: e.target.value } })} />
        </Field>
        <Field label="契約種類">
          <Input auto value={data.contractType.value} onChange={(e) => onChange({ ...data, contractType: { ...data.contractType, value: e.target.value } })} />
        </Field>
        <Field label="貸付実行日">
          <Input auto value={data.loanExecutionDate.value} onChange={(e) => onChange({ ...data, loanExecutionDate: { ...data.loanExecutionDate, value: e.target.value } })} />
        </Field>
        <Field label="債権額" required>
          <Input auto type="number" value={data.claimAmount.value} onChange={(e) => onChange({ ...data, claimAmount: { ...data.claimAmount, value: Number(e.target.value) } })} />
        </Field>
        <Field label="利率">
          <Input auto value={data.interestRate.value} onChange={(e) => onChange({ ...data, interestRate: { ...data.interestRate, value: e.target.value } })} />
        </Field>
        <Field label="損害金利率">
          <Input auto value={data.penaltyRate.value} onChange={(e) => onChange({ ...data, penaltyRate: { ...data.penaltyRate, value: e.target.value } })} />
        </Field>
      </div>

      {partyRows(data, onChange, "debtors", "債務者")}
      {partyRows(data, onChange, "mortgagees", "抵当権者", true)}
      {partyRows(data, onChange, "mortgagors", "抵当権設定者")}

      <ListSection
        title="土地"
        items={data.lands}
        onAdd={() => onChange({ ...data, lands: [...data.lands, emptyLand] })}
        onRemove={(i) => onChange({ ...data, lands: data.lands.filter((_, idx) => idx !== i) })}
        renderRow={(item, i) => (
          <div className="grid grid-cols-4 gap-2">
            <Input
              placeholder="所在"
              value={item.location}
              onChange={(e) => {
                const next = [...data.lands];
                next[i] = { ...next[i], location: e.target.value };
                onChange({ ...data, lands: next });
              }}
            />
            <Input
              placeholder="地番"
              value={item.groundNumber}
              onChange={(e) => {
                const next = [...data.lands];
                next[i] = { ...next[i], groundNumber: e.target.value };
                onChange({ ...data, lands: next });
              }}
            />
            <Input
              placeholder="地目"
              value={item.groundCategory}
              onChange={(e) => {
                const next = [...data.lands];
                next[i] = { ...next[i], groundCategory: e.target.value };
                onChange({ ...data, lands: next });
              }}
            />
            <Input
              type="number"
              placeholder="地積(㎡)"
              value={item.area}
              onChange={(e) => {
                const next = [...data.lands];
                next[i] = { ...next[i], area: Number(e.target.value) };
                onChange({ ...data, lands: next });
              }}
            />
          </div>
        )}
      />

      <ListSection
        title="建物"
        items={data.buildings}
        onAdd={() => onChange({ ...data, buildings: [...data.buildings, emptyBuilding] })}
        onRemove={(i) => onChange({ ...data, buildings: data.buildings.filter((_, idx) => idx !== i) })}
        renderRow={(item, i) => (
          <div className="grid grid-cols-4 gap-2">
            <Input
              placeholder="所在"
              value={item.location}
              onChange={(e) => {
                const next = [...data.buildings];
                next[i] = { ...next[i], location: e.target.value };
                onChange({ ...data, buildings: next });
              }}
            />
            <Input
              placeholder="家屋番号"
              value={item.houseNumber}
              onChange={(e) => {
                const next = [...data.buildings];
                next[i] = { ...next[i], houseNumber: e.target.value };
                onChange({ ...data, buildings: next });
              }}
            />
            <Input
              placeholder="種類/構造"
              value={item.types}
              onChange={(e) => {
                const next = [...data.buildings];
                next[i] = { ...next[i], types: e.target.value };
                onChange({ ...data, buildings: next });
              }}
            />
            <Input
              type="number"
              placeholder="床面積(㎡)"
              value={item.floorArea}
              onChange={(e) => {
                const next = [...data.buildings];
                next[i] = { ...next[i], floorArea: Number(e.target.value) };
                onChange({ ...data, buildings: next });
              }}
            />
          </div>
        )}
      />
    </div>
  );
}
