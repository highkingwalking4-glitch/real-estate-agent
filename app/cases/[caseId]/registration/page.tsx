"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ArrowLeft, ArrowRight, FileDown, Copy } from "lucide-react";
import { AppHeader } from "@/components/features/case/app-header";
import { useCaseContext } from "@/components/features/case/case-context";
import { Button } from "@/components/ui/button";
import { PurposeSection } from "@/components/features/registration/purpose-section";
import { PartiesSection } from "@/components/features/registration/parties-section";
import { AttachmentsSection } from "@/components/features/registration/attachments-section";
import { TaxSection } from "@/components/features/registration/tax-section";
import { RealEstateSection } from "@/components/features/registration/real-estate-section";
import { ApplicationInfoSection } from "@/components/features/registration/application-info-section";
import { registrationApplicationRepository, caseRepository } from "@/lib/storage";
import { buildRegistrationApplicationFromCase } from "@/lib/domain/build-registration-application";
import { useAutosave } from "@/lib/storage/use-autosave";
import { nowIso } from "@/lib/id";
import { renderPdfBlob, downloadBlob } from "@/lib/document-generation/download";
import { RegistrationApplicationPdf } from "@/lib/document-generation/templates/RegistrationApplicationPdf";
import type { RegistrationApplication } from "@/types";

export default function RegistrationApplicationPage() {
  const router = useRouter();
  const { caseId, caseInfo, registration, refresh: refreshCase } = useCaseContext();
  const [application, setApplication] = React.useState<RegistrationApplication | null>(null);
  const [generating, setGenerating] = React.useState(false);

  const autosave = useAutosave<RegistrationApplication>(async (value) => {
    await registrationApplicationRepository.put(value);
  });

  React.useEffect(() => {
    if (!registration) return;
    (async () => {
      const list = await registrationApplicationRepository.listByCase(caseId);
      if (list[0]) {
        setApplication(list[0]);
      } else {
        const built = await buildRegistrationApplicationFromCase(caseId, registration.registrationType);
        await registrationApplicationRepository.put(built);
        setApplication(built);
        toast.info("アップロード済み書類の情報から登記申請書を自動作成しました。内容をご確認ください。");
      }
    })();
  }, [caseId, registration]);

  function handleChange(patch: Partial<RegistrationApplication>) {
    if (!application) return;
    const updated = { ...application, ...patch, updatedAt: nowIso() };
    setApplication(updated);
    autosave.trigger(updated);
  }

  async function handleCreatePdf() {
    if (!application || !caseInfo) return;
    setGenerating(true);
    try {
      const blob = await renderPdfBlob(<RegistrationApplicationPdf application={application} caseInfo={caseInfo} />);
      const generatedAt = nowIso();
      const updated = { ...application, pdfGeneratedAt: generatedAt };
      setApplication(updated);
      await registrationApplicationRepository.put(updated);
      downloadBlob(blob, `登記申請書_${caseInfo.caseName}.pdf`);
      if (caseInfo.status < 2) {
        await caseRepository.put({ ...caseInfo, status: 2, updatedAt: generatedAt });
        await refreshCase();
      }
      toast.success("登記申請書PDFを作成しました。");
    } finally {
      setGenerating(false);
    }
  }

  async function handleCopyContents() {
    if (!application) return;
    const text = [
      `登記の目的: ${application.purposeOfRegistration.value}`,
      `原因: ${application.cause.value}`,
      `課税価格: ${application.taxablePrice.total}円`,
      `登録免許税: ${application.registrationLicenseTax.amount}円`,
    ].join("\n");
    await navigator.clipboard.writeText(text);
    toast.success("入力内容をコピーしました。");
  }

  if (!application) {
    return (
      <>
        <AppHeader currentStep="registration" />
        <main className="mx-auto w-full max-w-4xl flex-1 px-6 py-12 text-center text-sm text-muted-foreground">
          登記申請書データを準備しています...
        </main>
      </>
    );
  }

  return (
    <>
      <AppHeader currentStep="registration" />
      <main className="mx-auto w-full max-w-4xl flex-1 space-y-4 px-6 py-6">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold">登記申請書のアウトプット確認（SC0501）</h2>
          <div className="flex gap-2">
            <Button variant="secondary" size="sm" onClick={handleCopyContents}>
              <Copy className="h-4 w-4" />
              コピー
            </Button>
            <div className="text-xs text-muted-foreground self-center">
              {autosave.status === "saving" && "保存中..."}
              {autosave.status === "saved" && "自動保存済み"}
            </div>
          </div>
        </div>

        <PurposeSection application={application} onChange={handleChange} />
        <PartiesSection application={application} onChange={handleChange} />
        <RealEstateSection application={application} onChange={handleChange} />
        <TaxSection application={application} onChange={handleChange} />
        <AttachmentsSection application={application} onChange={handleChange} />
        <ApplicationInfoSection application={application} onChange={handleChange} />

        <div className="flex items-center justify-between rounded-lg border border-border bg-white p-4">
          <Button variant="secondary" onClick={handleCreatePdf} disabled={generating}>
            <FileDown className="h-4 w-4" />
            作成する（登記申請書PDF）
          </Button>
          {application.pdfGeneratedAt && <span className="text-xs text-[var(--success)]">PDF作成済み</span>}
        </div>

        <div className="flex justify-between pb-8">
          <Button variant="secondary" onClick={() => router.push(`/cases/${caseId}/registration-menu`)}>
            <ArrowLeft className="h-4 w-4" />
            戻る
          </Button>
          <Button onClick={() => router.push("/cases")}>
            次へ（事件一覧に戻る）
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </main>
    </>
  );
}
