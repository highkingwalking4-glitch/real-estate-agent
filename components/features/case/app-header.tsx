"use client";

import Link from "next/link";
import { FileText } from "lucide-react";
import { Steps, type StepItem } from "@/components/ui/steps";
import { Badge } from "@/components/ui/badge";
import { CASE_STATUS_LABEL } from "@/types";
import { useCaseContext } from "./case-context";

const STEPS: StepItem[] = [
  { key: "documents", label: "書類アップロード" },
  { key: "quotation", label: "見積書" },
  { key: "registration-menu", label: "申請書メニュー" },
  { key: "registration", label: "登記申請書" },
];

/** 案件詳細画面共通ヘッダー。現在の工程・案件基本情報を常時表示する。 */
export function AppHeader({ currentStep }: { currentStep: string }) {
  const { caseInfo, registration } = useCaseContext();

  return (
    <header className="border-b border-border bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-6 py-4">
        <div className="flex items-center justify-between">
          <Link href="/cases" className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <FileText className="h-5 w-5 text-primary" />
            不動産登記申請支援システム
          </Link>
          {caseInfo && (
            <div className="flex items-center gap-2 text-sm">
              <span className="font-medium">{caseInfo.caseName}</span>
              <span className="text-muted-foreground">（事件番号 {caseInfo.caseNumber}）</span>
              <Badge variant={caseInfo.status === 3 ? "success" : "default"}>
                {CASE_STATUS_LABEL[caseInfo.status]}
              </Badge>
              {registration && (
                <Badge variant="neutral">{registration.registrationType === "sale" ? "売買" : "抵当権設定"}</Badge>
              )}
            </div>
          )}
        </div>
        <Steps items={STEPS} currentKey={currentStep} />
      </div>
    </header>
  );
}
