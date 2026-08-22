"use client";

import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import type { RegistrationApplication } from "@/types";

interface Props {
  application: RegistrationApplication;
  onChange: (patch: Partial<RegistrationApplication>) => void;
}

/**
 * 添付書類・登記識別情報提供不可理由のカテゴリ。
 * 設計書(SC0501画面設計書)はチェックボックス+その他自由記述という構成のみを定義し、
 * 具体的なカテゴリ文言までは記載が無いため、登記実務上一般的な項目を暫定的に採用している
 * (docs/open-questions.md 参照。要確認事項)。
 */
const ATTACHMENT_CATEGORIES = ["登記原因証明情報", "住所証明情報", "代理権限証明情報", "資格証明情報", "登記識別情報"];
const NON_PROVISION_REASONS = ["失念", "失効申出", "登記識別情報が通知されていない"];

export function AttachmentsSection({ application, onChange }: Props) {
  function toggle(list: string[], value: string, checked: boolean) {
    return checked ? [...list, value] : list.filter((v) => v !== value);
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>添付情報</CardTitle>
        <CardDescription>該当する添付書類にチェックしてください。設計書上の項目のうち具体カテゴリ文言は暫定案です（docs/open-questions.md参照）。</CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <div>
          <p className="mb-2 text-sm font-semibold">添付書類</p>
          <div className="flex flex-wrap gap-4">
            {ATTACHMENT_CATEGORIES.map((cat) => (
              <label key={cat} className="flex items-center gap-2 text-sm">
                <Checkbox
                  checked={application.attachedDocuments.includes(cat)}
                  onCheckedChange={(checked) =>
                    onChange({ attachedDocuments: toggle(application.attachedDocuments, cat, checked === true) })
                  }
                />
                {cat}
              </label>
            ))}
          </div>
          <Field label="その他" className="mt-2">
            <Input
              value={application.attachedDocumentsOther ?? ""}
              onChange={(e) => onChange({ attachedDocumentsOther: e.target.value })}
            />
          </Field>
        </div>

        <div>
          <p className="mb-2 text-sm font-semibold">登記識別情報提供不可理由</p>
          <div className="flex flex-wrap gap-4">
            {NON_PROVISION_REASONS.map((reason) => (
              <label key={reason} className="flex items-center gap-2 text-sm">
                <Checkbox
                  checked={application.nonProvisionReasons.includes(reason)}
                  onCheckedChange={(checked) =>
                    onChange({ nonProvisionReasons: toggle(application.nonProvisionReasons, reason, checked === true) })
                  }
                />
                {reason}
              </label>
            ))}
          </div>
          <Field label="その他" className="mt-2">
            <Input
              value={application.nonProvisionReasonOther ?? ""}
              onChange={(e) => onChange({ nonProvisionReasonOther: e.target.value })}
            />
          </Field>
        </div>

        {application.registrationType === "mortgage" && (
          <Field label="登記完了証の交付方法">
            <Input
              value={application.registrationCertificateDeliveryMethod ?? ""}
              onChange={(e) => onChange({ registrationCertificateDeliveryMethod: e.target.value })}
            />
          </Field>
        )}
      </CardContent>
    </Card>
  );
}
