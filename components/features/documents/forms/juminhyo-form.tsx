"use client";

import { Plus, Trash2 } from "lucide-react";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import { newId } from "@/lib/id";
import type { JuminhyoOcr, FamilyMember } from "@/types";

interface Props {
  data: JuminhyoOcr;
  onChange: (data: JuminhyoOcr) => void;
  ngLabels: Set<string>;
}

export function JuminhyoForm({ data, onChange, ngLabels }: Props) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4">
        <Field label="住所" required>
          <Input auto invalid={ngLabels.has("住所")} value={data.address.value} onChange={(e) => onChange({ ...data, address: { ...data.address, value: e.target.value } })} />
        </Field>
        <Field label="世帯主" required>
          <Input auto value={data.householder.value} onChange={(e) => onChange({ ...data, householder: { ...data.householder, value: e.target.value } })} />
        </Field>
        <Field label="発行日" hint="YYYY/MM/DD">
          <Input auto value={data.issueDate.value} onChange={(e) => onChange({ ...data, issueDate: { ...data.issueDate, value: e.target.value } })} />
        </Field>
        <Field label="発行者">
          <Input auto value={data.issuer.value} onChange={(e) => onChange({ ...data, issuer: { ...data.issuer, value: e.target.value } })} />
        </Field>
      </div>

      <div className="flex items-center gap-2">
        <Checkbox
          id="myNumberPresent"
          checked={data.myNumberPresent}
          onCheckedChange={(checked) => onChange({ ...data, myNumberPresent: checked === true })}
        />
        <Label htmlFor="myNumberPresent">マイナンバーの記載がある</Label>
      </div>
      {data.myNumberPresent && (
        <Alert variant="danger">読取書類にマイナンバーが記載されています。（alertMessage_07）マイナンバーの記載がない住民票を再取得してください。</Alert>
      )}

      <div>
        <div className="mb-2 flex items-center justify-between">
          <p className="text-sm font-semibold">家族情報</p>
          <Button
            type="button"
            size="sm"
            variant="secondary"
            onClick={() =>
              onChange({
                ...data,
                familyMembers: [...data.familyMembers, { name: "", relationshipToHouseholder: "" }],
              })
            }
          >
            <Plus className="h-4 w-4" />
            行を追加する
          </Button>
        </div>
        <div className="space-y-2">
          {data.familyMembers.map((member, index) => (
            <FamilyMemberRow
              key={index}
              member={member}
              onChange={(m) => {
                const next = [...data.familyMembers];
                next[index] = m;
                onChange({ ...data, familyMembers: next });
              }}
              onRemove={() => onChange({ ...data, familyMembers: data.familyMembers.filter((_, i) => i !== index) })}
            />
          ))}
          {data.familyMembers.length === 0 && (
            <p className="text-xs text-muted-foreground">家族情報が登録されていません。</p>
          )}
        </div>
      </div>
    </div>
  );
}

function FamilyMemberRow({
  member,
  onChange,
  onRemove,
}: {
  member: FamilyMember;
  onChange: (m: FamilyMember) => void;
  onRemove: () => void;
}) {
  const rowId = newId();
  return (
    <div className="grid grid-cols-[1fr_1fr_1fr_1fr_auto] items-end gap-2 rounded-md border border-border p-2">
      <Field label="氏名" htmlFor={`${rowId}-name`}>
        <Input id={`${rowId}-name`} value={member.name} onChange={(e) => onChange({ ...member, name: e.target.value })} />
      </Field>
      <Field label="フリガナ" htmlFor={`${rowId}-kana`}>
        <Input id={`${rowId}-kana`} value={member.kana ?? ""} onChange={(e) => onChange({ ...member, kana: e.target.value })} />
      </Field>
      <Field label="続柄" htmlFor={`${rowId}-rel`}>
        <Input id={`${rowId}-rel`} value={member.relationshipToHouseholder} onChange={(e) => onChange({ ...member, relationshipToHouseholder: e.target.value })} />
      </Field>
      <Field label="生年月日" htmlFor={`${rowId}-birth`}>
        <Input id={`${rowId}-birth`} placeholder="YYYY/MM/DD" value={member.birthDate ?? ""} onChange={(e) => onChange({ ...member, birthDate: e.target.value })} />
      </Field>
      <Button type="button" variant="ghost" size="icon" onClick={onRemove} title="削除">
        <Trash2 className="h-4 w-4 text-[var(--danger)]" />
      </Button>
    </div>
  );
}
