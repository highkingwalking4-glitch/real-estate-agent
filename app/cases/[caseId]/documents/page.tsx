"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { CheckCircle2, XCircle, Circle, ArrowLeft, ArrowRight, RefreshCw } from "lucide-react";
import { AppHeader } from "@/components/features/case/app-header";
import { useCaseContext } from "@/components/features/case/case-context";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { documentRepository, ocrResultRepository, consistencyCheckRepository, blobRepository } from "@/lib/storage";
import { REPORT_TYPES_BY_REGISTRATION, getReportType } from "@/types/document";
import { runConsistencyCheck } from "@/lib/consistency-check/engine";
import type { DocumentUpload } from "@/types";

export default function DocumentsMenuPage() {
  const router = useRouter();
  const { caseId, registration, loading: caseLoading } = useCaseContext();
  const [documents, setDocuments] = React.useState<DocumentUpload[]>([]);
  const [checking, setChecking] = React.useState(false);

  const load = React.useCallback(async () => {
    const docs = await documentRepository.listByCase(caseId);
    setDocuments(docs);
  }, [caseId]);

  React.useEffect(() => {
    load();
  }, [load]);

  const reportKeys = registration ? REPORT_TYPES_BY_REGISTRATION[registration.registrationType] : [];

  async function handleBulkCheck() {
    setChecking(true);
    try {
      const allOcr = await ocrResultRepository.listByCase(caseId);
      const docs = await documentRepository.listByCase(caseId);
      for (const doc of docs) {
        const def = getReportType(doc.reportTypeKey);
        if (!def.consistencyCheckImplemented) continue;
        const result = await runConsistencyCheck({
          caseId,
          documentId: doc.id,
          reportTypeKey: doc.reportTypeKey,
          ocrResults: allOcr,
          getBlob: async (documentId) => {
            const document = await documentRepository.get(documentId);
            return document ? (await blobRepository.get(document.blobId)) ?? null : null;
          },
        });
        await consistencyCheckRepository.put(result);
        await documentRepository.put({ ...doc, consistencyStatus: result.overallOk ? "ok" : "ng" });
      }
      toast.success("整合性チェックを実行しました。");
      await load();
    } finally {
      setChecking(false);
    }
  }

  if (caseLoading) return null;

  return (
    <>
      <AppHeader currentStep="documents" />
      <main className="mx-auto w-full max-w-6xl flex-1 space-y-4 px-6 py-6">
        <Card>
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle>書類アップロード（SC0201）</CardTitle>
              <CardDescription>
                {registration?.registrationType === "mortgage"
                  ? "抵当権設定登記に必要な書類をアップロードしてください。"
                  : "所有権移転登記（売買）に必要な書類をアップロードしてください。"}
              </CardDescription>
            </div>
            <Button variant="secondary" size="sm" onClick={handleBulkCheck} disabled={checking}>
              <RefreshCw className={checking ? "h-4 w-4 animate-spin" : "h-4 w-4"} />
              整合性チェック（一括）
            </Button>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {reportKeys.map((key) => {
                const def = getReportType(key);
                const doc = documents.find((d) => d.reportTypeKey === key);
                return (
                  <Link
                    key={key}
                    href={`/cases/${caseId}/documents/${key}`}
                    className="flex items-center justify-between rounded-md border border-border bg-white px-4 py-3 text-sm hover:border-primary hover:shadow-sm transition"
                  >
                    <div>
                      <p className="font-medium">{def.label}</p>
                      <p className="text-xs text-muted-foreground">{doc ? doc.fileName : "未アップロード"}</p>
                    </div>
                    <StatusIcon status={doc?.consistencyStatus} implemented={def.consistencyCheckImplemented} />
                  </Link>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-between">
          <Button variant="secondary" onClick={() => router.push("/cases")}>
            <ArrowLeft className="h-4 w-4" />
            戻る
          </Button>
          <Button onClick={() => router.push(`/cases/${caseId}/quotation`)}>
            見積書へ進む
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </main>
    </>
  );
}

function StatusIcon({ status, implemented }: { status?: DocumentUpload["consistencyStatus"]; implemented: boolean }) {
  if (!implemented) return <Circle className="h-5 w-5 text-muted-foreground" />;
  if (status === "ok") return <CheckCircle2 className="h-5 w-5 text-[var(--success)]" />;
  if (status === "ng") return <XCircle className="h-5 w-5 text-[var(--danger)]" />;
  return <Circle className="h-5 w-5 text-muted-foreground" />;
}
