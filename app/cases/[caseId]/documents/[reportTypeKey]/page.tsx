"use client";

import * as React from "react";
import { useParams, useRouter } from "next/navigation";
import { toast } from "sonner";
import { ArrowLeft, ArrowRight, Download, ShieldCheck } from "lucide-react";
import { AppHeader } from "@/components/features/case/app-header";
import { useCaseContext } from "@/components/features/case/case-context";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dropzone } from "@/components/features/documents/dropzone";
import { OcrResultForm } from "@/components/features/documents/forms/ocr-result-form";
import { ConsistencyCheckPanel } from "@/components/features/documents/consistency-check-panel";
import {
  documentRepository,
  ocrResultRepository,
  consistencyCheckRepository,
  blobRepository,
} from "@/lib/storage";
import { useAutosave } from "@/lib/storage/use-autosave";
import { newId, nowIso } from "@/lib/id";
import { ocrEngine } from "@/lib/ocr/mock-engine";
import { runConsistencyCheck } from "@/lib/consistency-check/engine";
import { downloadCsv } from "@/lib/document-generation/download";
import { ocrResultToCsvRows } from "@/lib/document-generation/ocr-to-csv";
import { REPORT_TYPES_BY_REGISTRATION, getReportType } from "@/types/document";
import type { DocumentUpload, OcrResult, OcrResultRecord, ConsistencyCheckResult, ReportTypeKey } from "@/types";

export default function DocumentUploadPage() {
  const params = useParams<{ caseId: string; reportTypeKey: string }>();
  const router = useRouter();
  const { caseId, registration } = useCaseContext();
  const reportTypeKey = params.reportTypeKey as ReportTypeKey;
  const reportType = getReportType(reportTypeKey);

  const [document, setDocument] = React.useState<DocumentUpload | null>(null);
  const [ocrRecord, setOcrRecord] = React.useState<OcrResultRecord | null>(null);
  const [checkResult, setCheckResult] = React.useState<ConsistencyCheckResult | null>(null);
  const [uploading, setUploading] = React.useState(false);
  const [checking, setChecking] = React.useState(false);

  const autosave = useAutosave<OcrResult>(async (data) => {
    if (!ocrRecord) return;
    const updated = { ...ocrRecord, data };
    await ocrResultRepository.put(updated);
    setOcrRecord(updated);
  });

  const load = React.useCallback(async () => {
    const docs = await documentRepository.listByCase(caseId);
    const doc = docs.find((d) => d.reportTypeKey === reportTypeKey) ?? null;
    setDocument(doc);
    if (doc) {
      const ocrRecords = await ocrResultRepository.listByCase(caseId);
      const record = ocrRecords.find((r) => r.documentId === doc.id) ?? null;
      setOcrRecord(record);
      const checks = await consistencyCheckRepository.listByCase(caseId);
      const latest = checks
        .filter((c) => c.documentId === doc.id)
        .sort((a, b) => b.checkedAt.localeCompare(a.checkedAt))[0];
      setCheckResult(latest ?? null);
    } else {
      setOcrRecord(null);
      setCheckResult(null);
    }
  }, [caseId, reportTypeKey]);

  React.useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [caseId, reportTypeKey]);

  const runCheck = React.useCallback(
    async (documentId: string) => {
      if (!reportType.consistencyCheckImplemented) return;
      setChecking(true);
      try {
        const allOcr = await ocrResultRepository.listByCase(caseId);
        const result = await runConsistencyCheck({
          caseId,
          documentId,
          reportTypeKey,
          ocrResults: allOcr,
          getBlob: async (docId) => {
            const d = await documentRepository.get(docId);
            return d ? (await blobRepository.get(d.blobId)) ?? null : null;
          },
        });
        await consistencyCheckRepository.put(result);
        setCheckResult(result);
        const doc = await documentRepository.get(documentId);
        if (doc) await documentRepository.put({ ...doc, consistencyStatus: result.overallOk ? "ok" : "ng" });
        await load();
      } finally {
        setChecking(false);
      }
    },
    [caseId, reportTypeKey, reportType.consistencyCheckImplemented, load]
  );

  // 画面再訪時、既存データがNG状態なら自動再チェックする(設計書準拠)。
  const autoCheckedRef = React.useRef(false);
  React.useEffect(() => {
    if (!autoCheckedRef.current && document?.consistencyStatus === "ng") {
      autoCheckedRef.current = true;
      runCheck(document.id);
    }
  }, [document, runCheck]);

  async function handleFileSelected(file: File) {
    if (!registration) return;
    setUploading(true);
    try {
      const blobId = newId();
      await blobRepository.put(blobId, file);

      const documentId = document?.id ?? newId();
      const newDoc: DocumentUpload = {
        id: documentId,
        caseId,
        reportTypeKey,
        fileName: file.name,
        fileType: file.type,
        fileSize: file.size,
        blobId,
        uploadedAt: nowIso(),
        consistencyStatus: "unchecked",
      };
      await documentRepository.put(newDoc);
      setDocument(newDoc);

      const data = await ocrEngine.extract(reportTypeKey, file, { registrationType: registration.registrationType });
      const record: OcrResultRecord = {
        id: ocrRecord?.id ?? newId(),
        documentId,
        caseId,
        reportTypeKey,
        data,
        extractedAt: nowIso(),
      };
      await ocrResultRepository.put(record);
      setOcrRecord(record);
      toast.success("OCR処理が完了しました。内容をご確認ください。");
    } finally {
      setUploading(false);
    }
  }

  function handleFormChange(data: OcrResult) {
    if (!ocrRecord) return;
    const updated = { ...ocrRecord, data };
    setOcrRecord(updated);
    autosave.trigger(data);
  }

  function handleDownload() {
    if (!ocrRecord) return;
    downloadCsv(ocrResultToCsvRows(ocrRecord.data), `${reportType.label}_${caseId.slice(0, 8)}.csv`);
  }

  const reportKeys = registration ? REPORT_TYPES_BY_REGISTRATION[registration.registrationType] : [];
  const currentIndex = reportKeys.indexOf(reportTypeKey);
  const nextKey = reportKeys[currentIndex + 1];

  const ngLabels = new Set((checkResult?.items ?? []).filter((i) => !i.result).map((i) => i.itemName));

  return (
    <>
      <AppHeader currentStep="documents" />
      <main className="mx-auto w-full max-w-4xl flex-1 space-y-4 px-6 py-6">
        <Card>
          <CardHeader>
            <CardTitle>
              {reportType.label}（{reportType.screenId}）
            </CardTitle>
            <CardDescription>書類をアップロードするとOCRで内容を自動読取します。内容をご確認・修正のうえ整合性チェックを実行してください。</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <Dropzone onFileSelected={handleFileSelected} currentFileName={document?.fileName} disabled={uploading} />

            {ocrRecord && (
              <>
                <OcrResultForm data={ocrRecord.data} onChange={handleFormChange} ngLabels={ngLabels} />
                <div className="text-xs text-muted-foreground">
                  {autosave.status === "saving" && "保存中..."}
                  {autosave.status === "saved" && "自動保存済み"}
                  {autosave.status === "error" && "保存に失敗しました"}
                </div>
                <ConsistencyCheckPanel result={checkResult} notImplemented={!reportType.consistencyCheckImplemented} />
              </>
            )}
          </CardContent>
          <CardFooter className="justify-between">
            <div className="flex gap-2">
              <Button
                variant="secondary"
                onClick={handleDownload}
                disabled={!ocrRecord}
              >
                <Download className="h-4 w-4" />
                ダウンロード
              </Button>
              <Button
                variant="secondary"
                onClick={() => document && runCheck(document.id)}
                disabled={!document || !reportType.consistencyCheckImplemented || checking}
              >
                <ShieldCheck className="h-4 w-4" />
                整合性チェック
              </Button>
            </div>
            <Button
              onClick={() =>
                router.push(nextKey ? `/cases/${caseId}/documents/${nextKey}` : `/cases/${caseId}/quotation`)
              }
            >
              次へ
              <ArrowRight className="h-4 w-4" />
            </Button>
          </CardFooter>
        </Card>

        <Button variant="ghost" onClick={() => router.push(`/cases/${caseId}/documents`)}>
          <ArrowLeft className="h-4 w-4" />
          書類一覧へ戻る
        </Button>
      </main>
    </>
  );
}
