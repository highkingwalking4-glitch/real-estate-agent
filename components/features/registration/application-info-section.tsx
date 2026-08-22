"use client";

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Alert } from "@/components/ui/alert";
import { CheckCircle2, XCircle } from "lucide-react";
import { manual } from "@/types/common";
import type { RegistrationApplication } from "@/types";

interface Props {
  application: RegistrationApplication;
  onChange: (patch: Partial<RegistrationApplication>) => void;
}

/** 申請情報・代理人以外の申請先情報と、書類アップロード段階の整合性チェック結果まとめ表示。 */
export function ApplicationInfoSection({ application, onChange }: Props) {
  const ngCount = application.consistencyCheckResults.filter((r) => !r.overallOk).length;
  const okCount = application.consistencyCheckResults.filter((r) => r.overallOk).length;

  return (
    <Card>
      <CardHeader>
        <CardTitle>申請情報・整合性チェック結果</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <Field label="申請日">
            <Input
              placeholder="YYYY/MM/DD"
              value={application.applicationDate?.value ?? ""}
              onChange={(e) => onChange({ applicationDate: manual(e.target.value) })}
            />
          </Field>
          <Field label="申請先（管轄法務局）" required>
            <Input
              value={application.applicationOffice?.value ?? ""}
              onChange={(e) => onChange({ applicationOffice: manual(e.target.value) })}
            />
          </Field>
        </div>

        {application.consistencyCheckResults.length === 0 ? (
          <Alert variant="warning">書類アップロード画面の整合性チェックがまだ実行されていません。書類確認画面で整合性チェックを実行してください。</Alert>
        ) : ngCount > 0 ? (
          <Alert variant="danger">
            <div className="flex items-center gap-2">
              <XCircle className="h-4 w-4" />
              <span>{ngCount}件の書類で整合性チェックNGがあります。書類確認画面に戻って修正してください。</span>
            </div>
          </Alert>
        ) : (
          <Alert variant="success">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4" />
              <span>アップロード済み書類（{okCount}件）はすべて整合性チェックOKです。</span>
            </div>
          </Alert>
        )}
      </CardContent>
    </Card>
  );
}
