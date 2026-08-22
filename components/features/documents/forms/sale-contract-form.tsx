"use client";

import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Plus, Trash2 } from "lucide-react";
import { ListSection } from "./list-section";
import type { SaleContractOcr, SaleContractLandItem, SaleContractBuildingItem, SaleContractPartyInfo } from "@/types";

interface Props {
  data: SaleContractOcr;
  onChange: (data: SaleContractOcr) => void;
  ngLabels: Set<string>;
}

const emptyLand: SaleContractLandItem = { location: "", groundNumber: "", groundCategory: "", area: 0 };
const emptyBuilding: SaleContractBuildingItem = { location: "", houseNumber: "", types: "", structure: "", floorArea: 0 };
const emptyParty: SaleContractPartyInfo = { address: "", name: "" };

export function SaleContractForm({ data, onChange, ngLabels }: Props) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4">
        <Field label="契約日" required>
          <Input
            auto
            invalid={ngLabels.has("契約日")}
            value={data.contractDate.value}
            onChange={(e) => onChange({ ...data, contractDate: { ...data.contractDate, value: e.target.value } })}
          />
        </Field>
        <Field label="所有権移転日">
          <Input
            auto
            value={data.ownershipTransferDate.value}
            onChange={(e) => onChange({ ...data, ownershipTransferDate: { ...data.ownershipTransferDate, value: e.target.value } })}
          />
        </Field>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2 rounded-md border border-border p-3">
          <p className="text-sm font-semibold">売主（義務者）</p>
          <Field label="氏名" required>
            <Input
              auto
              invalid={ngLabels.has("義務者氏名")}
              value={data.seller.value.name}
              onChange={(e) => onChange({ ...data, seller: { ...data.seller, value: { ...data.seller.value, name: e.target.value } } })}
            />
          </Field>
          <Field label="住所" required>
            <Input
              auto
              invalid={ngLabels.has("義務者住所")}
              value={data.seller.value.address}
              onChange={(e) => onChange({ ...data, seller: { ...data.seller, value: { ...data.seller.value, address: e.target.value } } })}
            />
          </Field>
        </div>
        <div className="space-y-2 rounded-md border border-border p-3">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold">買主（権利者）</p>
            <Button
              type="button"
              size="sm"
              variant="secondary"
              onClick={() => onChange({ ...data, purchasers: { ...data.purchasers, value: [...data.purchasers.value, emptyParty] } })}
            >
              <Plus className="h-4 w-4" />
              追加
            </Button>
          </div>
          {data.purchasers.value.map((p, i) => (
            <div key={i} className="space-y-2 border-t border-border pt-2 first:border-t-0 first:pt-0">
              <Field label={`買主${i + 1} 氏名`} required>
                <Input auto value={p.name} onChange={(e) => updatePurchaser(data, onChange, i, { name: e.target.value })} />
              </Field>
              <Field label={`買主${i + 1} 住所`} required>
                <Input auto value={p.address} onChange={(e) => updatePurchaser(data, onChange, i, { address: e.target.value })} />
              </Field>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => onChange({ ...data, purchasers: { ...data.purchasers, value: data.purchasers.value.filter((_, idx) => idx !== i) } })}
              >
                <Trash2 className="h-4 w-4 text-[var(--danger)]" />
                削除
              </Button>
            </div>
          ))}
        </div>
      </div>

      <ListSection
        title="土地"
        items={data.lands}
        onAdd={() => onChange({ ...data, lands: [...data.lands, emptyLand] })}
        onRemove={(i) => onChange({ ...data, lands: data.lands.filter((_, idx) => idx !== i) })}
        renderRow={(item, i) => (
          <div className="grid grid-cols-4 gap-2">
            <Input placeholder="所在" value={item.location} onChange={(e) => updateLand(data, onChange, i, { location: e.target.value })} />
            <Input placeholder="地番" value={item.groundNumber} onChange={(e) => updateLand(data, onChange, i, { groundNumber: e.target.value })} />
            <Input placeholder="地目" value={item.groundCategory} onChange={(e) => updateLand(data, onChange, i, { groundCategory: e.target.value })} />
            <Input type="number" placeholder="地積(㎡)" value={item.area} onChange={(e) => updateLand(data, onChange, i, { area: Number(e.target.value) })} />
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
            <Input placeholder="所在" value={item.location} onChange={(e) => updateBuilding(data, onChange, i, { location: e.target.value })} />
            <Input placeholder="家屋番号" value={item.houseNumber} onChange={(e) => updateBuilding(data, onChange, i, { houseNumber: e.target.value })} />
            <Input placeholder="種類/構造" value={item.types} onChange={(e) => updateBuilding(data, onChange, i, { types: e.target.value })} />
            <Input type="number" placeholder="床面積(㎡)" value={item.floorArea} onChange={(e) => updateBuilding(data, onChange, i, { floorArea: Number(e.target.value) })} />
          </div>
        )}
      />

      <div className="rounded-md border border-border p-3">
        <p className="mb-2 text-sm font-semibold">代金情報</p>
        <div className="grid grid-cols-4 gap-3">
          <Field label="土地代金">
            <Input type="number" value={data.priceInfo.landPrice ?? 0} onChange={(e) => onChange({ ...data, priceInfo: { ...data.priceInfo, landPrice: Number(e.target.value) } })} />
          </Field>
          <Field label="建物代金">
            <Input type="number" value={data.priceInfo.buildingPrice ?? 0} onChange={(e) => onChange({ ...data, priceInfo: { ...data.priceInfo, buildingPrice: Number(e.target.value) } })} />
          </Field>
          <Field label="手付金">
            <Input type="number" value={data.priceInfo.deposit ?? 0} onChange={(e) => onChange({ ...data, priceInfo: { ...data.priceInfo, deposit: Number(e.target.value) } })} />
          </Field>
          <Field label="合計" required>
            <Input type="number" value={data.priceInfo.total} onChange={(e) => onChange({ ...data, priceInfo: { ...data.priceInfo, total: Number(e.target.value) } })} />
          </Field>
        </div>
      </div>
    </div>
  );
}

function updatePurchaser(data: SaleContractOcr, onChange: (d: SaleContractOcr) => void, index: number, patch: Partial<SaleContractPartyInfo>) {
  const next = [...data.purchasers.value];
  next[index] = { ...next[index], ...patch };
  onChange({ ...data, purchasers: { ...data.purchasers, value: next } });
}

function updateLand(data: SaleContractOcr, onChange: (d: SaleContractOcr) => void, index: number, patch: Partial<SaleContractLandItem>) {
  const next = [...data.lands];
  next[index] = { ...next[index], ...patch };
  onChange({ ...data, lands: next });
}

function updateBuilding(data: SaleContractOcr, onChange: (d: SaleContractOcr) => void, index: number, patch: Partial<SaleContractBuildingItem>) {
  const next = [...data.buildings];
  next[index] = { ...next[index], ...patch };
  onChange({ ...data, buildings: next });
}
