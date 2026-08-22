"use client";

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ListSection } from "@/components/features/documents/forms/list-section";
import { newId, nowIso } from "@/lib/id";
import type { RegistrationApplication, LandProperty, BuildingProperty, SiteRightProperty } from "@/types";

interface Props {
  application: RegistrationApplication;
  onChange: (patch: Partial<RegistrationApplication>) => void;
}

export function RealEstateSection({ application, onChange }: Props) {
  const showSiteRights = application.buildings.length > 0 || application.siteRights.length > 0;

  return (
    <Card>
      <CardHeader>
        <CardTitle>不動産の表示</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <ListSection
          title="土地"
          items={application.lands}
          onAdd={() =>
            onChange({
              lands: [
                ...application.lands,
                {
                  id: newId(),
                  caseId: application.caseId,
                  kind: "land",
                  location: "",
                  groundNumber: "",
                  groundCategory: "",
                  area: 0,
                  createdAt: nowIso(),
                  updatedAt: nowIso(),
                },
              ],
            })
          }
          onRemove={(i) => onChange({ lands: application.lands.filter((_, idx) => idx !== i) })}
          renderRow={(item: LandProperty, i) => (
            <div className="grid grid-cols-5 gap-2">
              <Input placeholder="不動産番号" value={item.realEstateNumber ?? ""} onChange={(e) => update(application, onChange, "lands", i, { realEstateNumber: e.target.value })} />
              <Input placeholder="所在" value={item.location} onChange={(e) => update(application, onChange, "lands", i, { location: e.target.value })} />
              <Input placeholder="地番" value={item.groundNumber} onChange={(e) => update(application, onChange, "lands", i, { groundNumber: e.target.value })} />
              <Input placeholder="地目" value={item.groundCategory} onChange={(e) => update(application, onChange, "lands", i, { groundCategory: e.target.value })} />
              <Input type="number" placeholder="地積(㎡)" value={item.area} onChange={(e) => update(application, onChange, "lands", i, { area: Number(e.target.value) })} />
            </div>
          )}
        />

        <ListSection
          title="建物"
          items={application.buildings}
          onAdd={() =>
            onChange({
              buildings: [
                ...application.buildings,
                {
                  id: newId(),
                  caseId: application.caseId,
                  kind: "building",
                  location: "",
                  houseNumber: "",
                  types: "",
                  structure: "",
                  floorArea: 0,
                  createdAt: nowIso(),
                  updatedAt: nowIso(),
                },
              ],
            })
          }
          onRemove={(i) => onChange({ buildings: application.buildings.filter((_, idx) => idx !== i) })}
          renderRow={(item: BuildingProperty, i) => (
            <div className="grid grid-cols-5 gap-2">
              <Input placeholder="不動産番号" value={item.realEstateNumber ?? ""} onChange={(e) => update(application, onChange, "buildings", i, { realEstateNumber: e.target.value })} />
              <Input placeholder="所在" value={item.location} onChange={(e) => update(application, onChange, "buildings", i, { location: e.target.value })} />
              <Input placeholder="家屋番号" value={item.houseNumber} onChange={(e) => update(application, onChange, "buildings", i, { houseNumber: e.target.value })} />
              <Input placeholder="種類/構造" value={item.types} onChange={(e) => update(application, onChange, "buildings", i, { types: e.target.value })} />
              <Input type="number" placeholder="床面積(㎡)" value={item.floorArea} onChange={(e) => update(application, onChange, "buildings", i, { floorArea: Number(e.target.value) })} />
            </div>
          )}
        />

        {showSiteRights && (
          <ListSection
            title="敷地権"
            items={application.siteRights}
            onAdd={() =>
              onChange({
                siteRights: [
                  ...application.siteRights,
                  {
                    id: newId(),
                    caseId: application.caseId,
                    kind: "site_right",
                    location: "",
                    symbol: "",
                    groundNumber: "",
                    groundCategory: "",
                    area: 0,
                    siteRightType: "",
                    siteRightRatio: "",
                    createdAt: nowIso(),
                    updatedAt: nowIso(),
                  },
                ],
              })
            }
            onRemove={(i) => onChange({ siteRights: application.siteRights.filter((_, idx) => idx !== i) })}
            renderRow={(item: SiteRightProperty, i) => (
              <div className="grid grid-cols-6 gap-2">
                <Input placeholder="符号" value={item.symbol} onChange={(e) => update(application, onChange, "siteRights", i, { symbol: e.target.value })} />
                <Input placeholder="所在及び地番" value={item.groundNumber} onChange={(e) => update(application, onChange, "siteRights", i, { groundNumber: e.target.value })} />
                <Input placeholder="地目" value={item.groundCategory} onChange={(e) => update(application, onChange, "siteRights", i, { groundCategory: e.target.value })} />
                <Input type="number" placeholder="地積(㎡)" value={item.area} onChange={(e) => update(application, onChange, "siteRights", i, { area: Number(e.target.value) })} />
                <Input placeholder="敷地権の種類" value={item.siteRightType} onChange={(e) => update(application, onChange, "siteRights", i, { siteRightType: e.target.value })} />
                <Input placeholder="敷地権の割合" value={item.siteRightRatio} onChange={(e) => update(application, onChange, "siteRights", i, { siteRightRatio: e.target.value })} />
              </div>
            )}
          />
        )}
      </CardContent>
    </Card>
  );
}

function update<K extends "lands" | "buildings" | "siteRights">(
  application: RegistrationApplication,
  onChange: (patch: Partial<RegistrationApplication>) => void,
  key: K,
  index: number,
  patch: Record<string, unknown>
) {
  const list = application[key] as unknown as Array<Record<string, unknown>>;
  const next = [...list];
  next[index] = { ...next[index], ...patch };
  onChange({ [key]: next } as unknown as Partial<RegistrationApplication>);
}
