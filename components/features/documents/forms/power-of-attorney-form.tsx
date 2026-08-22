"use client";

import { Plus, Trash2 } from "lucide-react";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import type { PowerOfAttorneyOcr, PowerOfAttorneyAppointment } from "@/types";

interface Props {
  data: PowerOfAttorneyOcr;
  onChange: (data: PowerOfAttorneyOcr) => void;
}

const emptyAppointment: PowerOfAttorneyAppointment = {
  agentAddress: "",
  agentName: "",
  purposeOfRegistration: "",
  dateOfAppointment: "",
  clientAddress: "",
  clientName: "",
};

export function PowerOfAttorneyForm({ data, onChange }: Props) {
  return (
    <div className="space-y-4">
      {!data.sealImageDetected && <Alert variant="danger">印鑑画像が検出されませんでした。（alertMessage_06）</Alert>}
      <div className="mb-2 flex items-center justify-between">
        <p className="text-sm font-semibold">委任事項</p>
        <Button
          type="button"
          size="sm"
          variant="secondary"
          onClick={() => onChange({ ...data, appointments: [...data.appointments, emptyAppointment] })}
        >
          <Plus className="h-4 w-4" />
          委任事項を追加する
        </Button>
      </div>
      <div className="space-y-3">
        {data.appointments.map((a, index) => (
          <div key={index} className="space-y-2 rounded-md border border-border p-3">
            <div className="grid grid-cols-2 gap-3">
              <Field label="委任者氏名" required>
                <Input auto value={a.clientName} onChange={(e) => update(data, onChange, index, { clientName: e.target.value })} />
              </Field>
              <Field label="委任者住所" required>
                <Input auto value={a.clientAddress} onChange={(e) => update(data, onChange, index, { clientAddress: e.target.value })} />
              </Field>
              <Field label="代理人氏名" required>
                <Input auto value={a.agentName} onChange={(e) => update(data, onChange, index, { agentName: e.target.value })} />
              </Field>
              <Field label="代理人住所" required>
                <Input auto value={a.agentAddress} onChange={(e) => update(data, onChange, index, { agentAddress: e.target.value })} />
              </Field>
              <Field label="登記の目的">
                <Input auto value={a.purposeOfRegistration} onChange={(e) => update(data, onChange, index, { purposeOfRegistration: e.target.value })} />
              </Field>
              <Field label="受任日" hint="YYYY/MM/DD">
                <Input auto value={a.dateOfAppointment} onChange={(e) => update(data, onChange, index, { dateOfAppointment: e.target.value })} />
              </Field>
            </div>
            <div className="flex justify-end">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => onChange({ ...data, appointments: data.appointments.filter((_, i) => i !== index) })}
              >
                <Trash2 className="h-4 w-4 text-[var(--danger)]" />
                この委任事項を削除
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function update(
  data: PowerOfAttorneyOcr,
  onChange: (d: PowerOfAttorneyOcr) => void,
  index: number,
  patch: Partial<PowerOfAttorneyAppointment>
) {
  const next = [...data.appointments];
  next[index] = { ...next[index], ...patch };
  onChange({ ...data, appointments: next });
}
