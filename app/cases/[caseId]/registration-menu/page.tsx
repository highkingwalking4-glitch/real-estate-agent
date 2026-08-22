"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ArrowLeft, FileSignature, FilePenLine, Stamp, ScrollText, Building2 } from "lucide-react";
import { AppHeader } from "@/components/features/case/app-header";
import { useCaseContext } from "@/components/features/case/case-context";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

/** SC0401 各種申請書作成メニュー画面。「受領資料から登記申請書の作成」のみ活性(設計書準拠)。 */
export default function RegistrationMenuPage() {
  const router = useRouter();
  const { caseId } = useCaseContext();

  const disabledButtons = [
    { icon: FilePenLine, label: "自製した登記申請書の修正" },
    { icon: Stamp, label: "委任状自動作成" },
    { icon: ScrollText, label: "登記原因証明情報自動作成" },
    { icon: Building2, label: "家屋証明書自動作成" },
  ];

  return (
    <>
      <AppHeader currentStep="registration-menu" />
      <main className="mx-auto w-full max-w-3xl flex-1 space-y-4 px-6 py-6">
        <Card>
          <CardHeader>
            <CardTitle>各種申請書作成メニュー（SC0401）</CardTitle>
            <CardDescription>作成方法を選択してください。</CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              onClick={() => router.push(`/cases/${caseId}/registration`)}
              className="flex flex-col items-start gap-2 rounded-lg border-2 border-primary bg-accent p-4 text-left transition hover:shadow-sm"
            >
              <FileSignature className="h-6 w-6 text-primary" />
              <span className="font-semibold text-primary">受領資料から登記申請書の作成</span>
              <span className="text-xs text-muted-foreground">アップロード済みの書類・整合性チェック結果をもとに登記申請書を自動作成します。</span>
            </button>
            {disabledButtons.map(({ icon: Icon, label }) => (
              <button
                key={label}
                disabled
                onClick={() => toast.info("この機能は準備中です。")}
                className="flex cursor-not-allowed flex-col items-start gap-2 rounded-lg border border-border bg-surface-muted p-4 text-left opacity-60"
              >
                <Icon className="h-6 w-6 text-muted-foreground" />
                <span className="font-semibold text-muted-foreground">{label}</span>
                <span className="text-xs text-muted-foreground">準備中（設計書上、本MVPでは未実装）</span>
              </button>
            ))}
          </CardContent>
        </Card>

        <Button variant="secondary" onClick={() => router.push(`/cases/${caseId}/quotation`)}>
          <ArrowLeft className="h-4 w-4" />
          戻る
        </Button>
      </main>
    </>
  );
}
