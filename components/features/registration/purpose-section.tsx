"use client";

import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { TraceBadge } from "@/components/ui/trace-badge";
import { manual } from "@/types/common";
import type { RegistrationApplication } from "@/types";

interface Props {
  application: RegistrationApplication;
  onChange: (patch: Partial<RegistrationApplication>) => void;
}

export function PurposeSection({ application, onChange }: Props) {
  const isSale = application.registrationType === "sale";
  return (
    <Card>
      <CardHeader>
        <CardTitle>登記の目的・原因</CardTitle>
      </CardHeader>
      <CardContent className="grid grid-cols-2 gap-4">
        <Field label="登記の目的" htmlFor="purpose-of-registration" required>
          <div className="flex items-center gap-2">
            <Input
              id="purpose-of-registration"
              value={application.purposeOfRegistration.value}
              onChange={(e) => onChange({ purposeOfRegistration: manual(e.target.value) })}
            />
            <TraceBadge trace={application.purposeOfRegistration} />
          </div>
        </Field>

        {isSale ? (
          <Field label="原因" htmlFor="cause" required>
            <div className="flex items-center gap-2">
              <Input id="cause" value={application.cause.value} onChange={(e) => onChange({ cause: manual(e.target.value) })} />
              <TraceBadge trace={application.cause} />
            </div>
          </Field>
        ) : (
          <>
            <Field label="原因日時">
              <Input
                value={application.causeDate?.value ?? ""}
                onChange={(e) => onChange({ causeDate: manual(e.target.value) })}
              />
            </Field>
            <Field label="原因事象">
              <Input
                value={application.causeEvent?.value ?? ""}
                onChange={(e) => onChange({ causeEvent: manual(e.target.value) })}
              />
            </Field>
            <Field label="債権額" required>
              <Input
                type="number"
                value={application.claimAmount?.value ?? 0}
                onChange={(e) => onChange({ claimAmount: manual(Number(e.target.value)) })}
              />
            </Field>
            <Field label="利息">
              <Input
                value={application.interestRate?.value ?? ""}
                onChange={(e) => onChange({ interestRate: manual(e.target.value) })}
              />
            </Field>
            <Field label="損害金">
              <Input
                value={application.penaltyRate?.value ?? ""}
                onChange={(e) => onChange({ penaltyRate: manual(e.target.value) })}
              />
            </Field>
          </>
        )}
      </CardContent>
    </Card>
  );
}
