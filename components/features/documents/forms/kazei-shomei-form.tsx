"use client";

import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { ListSection } from "./list-section";
import type { KazeiShomeiOcr, KazeiShomeiLandItem, KazeiShomeiBuildingItem } from "@/types";

interface Props {
  data: KazeiShomeiOcr;
  onChange: (data: KazeiShomeiOcr) => void;
}

const emptyLand: KazeiShomeiLandItem = { location: "", groundNumber: "", category: "", area: 0, taxableStandardAmount: 0 };
const emptyBuilding: KazeiShomeiBuildingItem = {
  location: "",
  houseNumber: "",
  types: "",
  structure: "",
  floorArea: 0,
  landArea: 0,
  taxableStandardAmount: 0,
};

export function KazeiShomeiForm({ data, onChange }: Props) {
  return (
    <div className="space-y-6">
      <Field label="発行日" hint="YYYY/MM/DD">
        <Input auto className="max-w-xs" value={data.issueDate.value} onChange={(e) => onChange({ ...data, issueDate: { ...data.issueDate, value: e.target.value } })} />
      </Field>

      <ListSection
        title="土地"
        items={data.lands}
        onAdd={() => onChange({ ...data, lands: [...data.lands, emptyLand] })}
        onRemove={(i) => onChange({ ...data, lands: data.lands.filter((_, idx) => idx !== i) })}
        renderRow={(item, i) => (
          <div className="grid grid-cols-5 gap-2">
            <Input placeholder="所在" value={item.location} onChange={(e) => updateLand(data, onChange, i, { location: e.target.value })} />
            <Input placeholder="地番" value={item.groundNumber} onChange={(e) => updateLand(data, onChange, i, { groundNumber: e.target.value })} />
            <Input placeholder="地目" value={item.category} onChange={(e) => updateLand(data, onChange, i, { category: e.target.value })} />
            <Input type="number" placeholder="地積(㎡)" value={item.area} onChange={(e) => updateLand(data, onChange, i, { area: Number(e.target.value) })} />
            <Input type="number" placeholder="課税標準額" value={item.taxableStandardAmount} onChange={(e) => updateLand(data, onChange, i, { taxableStandardAmount: Number(e.target.value) })} />
          </div>
        )}
      />

      <ListSection
        title="建物"
        items={data.buildings}
        onAdd={() => onChange({ ...data, buildings: [...data.buildings, emptyBuilding] })}
        onRemove={(i) => onChange({ ...data, buildings: data.buildings.filter((_, idx) => idx !== i) })}
        renderRow={(item, i) => (
          <div className="grid grid-cols-6 gap-2">
            <Input placeholder="所在" value={item.location} onChange={(e) => updateBuilding(data, onChange, i, { location: e.target.value })} />
            <Input placeholder="家屋番号" value={item.houseNumber} onChange={(e) => updateBuilding(data, onChange, i, { houseNumber: e.target.value })} />
            <Input placeholder="種類" value={item.types} onChange={(e) => updateBuilding(data, onChange, i, { types: e.target.value })} />
            <Input placeholder="構造" value={item.structure} onChange={(e) => updateBuilding(data, onChange, i, { structure: e.target.value })} />
            <Input type="number" placeholder="床面積(㎡)" value={item.floorArea} onChange={(e) => updateBuilding(data, onChange, i, { floorArea: Number(e.target.value) })} />
            <Input type="number" placeholder="課税標準額" value={item.taxableStandardAmount} onChange={(e) => updateBuilding(data, onChange, i, { taxableStandardAmount: Number(e.target.value) })} />
          </div>
        )}
      />
    </div>
  );
}

function updateLand(data: KazeiShomeiOcr, onChange: (d: KazeiShomeiOcr) => void, index: number, patch: Partial<KazeiShomeiLandItem>) {
  const next = [...data.lands];
  next[index] = { ...next[index], ...patch };
  onChange({ ...data, lands: next });
}

function updateBuilding(data: KazeiShomeiOcr, onChange: (d: KazeiShomeiOcr) => void, index: number, patch: Partial<KazeiShomeiBuildingItem>) {
  const next = [...data.buildings];
  next[index] = { ...next[index], ...patch };
  onChange({ ...data, buildings: next });
}
