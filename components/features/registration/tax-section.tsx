"use client";

import { RefreshCw } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { formatManYen, formatYen } from "@/lib/domain/money";
import { calcRegistrationLicenseTax } from "@/lib/calculation/registration-license-tax";
import type { RegistrationApplication } from "@/types";

interface Props {
  application: RegistrationApplication;
  onChange: (patch: Partial<RegistrationApplication>) => void;
}

export function TaxSection({ application, onChange }: Props) {
  function recalculate() {
    const tax = calcRegistrationLicenseTax(application.taxablePrice.total);
    onChange({ registrationLicenseTax: tax });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>課税価格・登録免許税</CardTitle>
        <CardDescription>登録免許税は「課税標準額 × 20/1000」（設計書 API_123 記載の計算式）で自動計算されます。</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-3 gap-4">
          <Field label="課税価格（土地）">
            <Input
              type="number"
              value={application.taxablePrice.land ?? 0}
              onChange={(e) => onChange({ taxablePrice: { ...application.taxablePrice, land: Number(e.target.value) } })}
            />
          </Field>
          <Field label="課税価格（建物）">
            <Input
              type="number"
              value={application.taxablePrice.building ?? 0}
              onChange={(e) => onChange({ taxablePrice: { ...application.taxablePrice, building: Number(e.target.value) } })}
            />
          </Field>
          <Field label="課税価格 合計" required>
            <Input
              type="number"
              value={application.taxablePrice.total}
              onChange={(e) => onChange({ taxablePrice: { ...application.taxablePrice, total: Number(e.target.value) } })}
            />
          </Field>
        </div>

        <div className="rounded-md border border-border bg-surface-muted p-3 text-sm">
          <div className="flex items-center justify-between">
            <p className="font-semibold">登録免許税: {formatManYen(application.registrationLicenseTax.amount)}</p>
            <Button size="sm" variant="secondary" onClick={recalculate}>
              <RefreshCw className="h-3.5 w-3.5" />
              課税価格から再計算
            </Button>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            根拠: {application.registrationLicenseTax.formula} ／ 基準額 {formatYen(application.registrationLicenseTax.basis)} ／
            税率 {application.registrationLicenseTax.rate * 1000}/1000
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
