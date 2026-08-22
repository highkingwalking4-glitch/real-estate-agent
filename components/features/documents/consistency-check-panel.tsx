"use client";

import { CheckCircle2, XCircle, HelpCircle } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import type { ConsistencyCheckResult } from "@/types";

interface Props {
  result: ConsistencyCheckResult | null;
  notImplemented?: boolean;
}

/** 設計書のJudgeコンポーネント相当。整合性チェック結果のOK/NG表示と個別エラーメッセージ。 */
export function ConsistencyCheckPanel({ result, notImplemented }: Props) {
  if (notImplemented) {
    return (
      <Alert variant="warning">
        <div className="flex items-center gap-2">
          <HelpCircle className="h-4 w-4" />
          <span>この書類の整合性チェックは設計書上「未実装」と定義されています。手動で内容をご確認ください。</span>
        </div>
      </Alert>
    );
  }

  if (!result) {
    return <Badge variant="neutral">整合性チェック未実施</Badge>;
  }

  if (result.overallOk) {
    return (
      <Alert variant="success">
        <div className="flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4" />
          <span>整合性チェック OK（他書類との突合に問題はありません）</span>
        </div>
      </Alert>
    );
  }

  return (
    <div className="space-y-2">
      <Alert variant="danger">
        <div className="flex items-center gap-2">
          <XCircle className="h-4 w-4" />
          <span className="font-semibold">─ 内容に不備があります ─</span>
        </div>
      </Alert>
      <ol className="space-y-1 pl-4 text-sm">
        {result.items
          .filter((item) => !item.result)
          .map((item, index) => (
            <li key={index} className="list-decimal text-[var(--danger)]">
              <span className="font-medium">{item.itemName}</span>: {item.message}
            </li>
          ))}
      </ol>
    </div>
  );
}
