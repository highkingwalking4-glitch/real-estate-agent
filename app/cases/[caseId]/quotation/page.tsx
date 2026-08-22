"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ArrowLeft, ArrowRight, Plus, Trash2, FileDown, FileCheck } from "lucide-react";
import { AppHeader } from "@/components/features/case/app-header";
import { useCaseContext } from "@/components/features/case/case-context";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { quotationRepository, caseRepository } from "@/lib/storage";
import { newId, nowIso } from "@/lib/id";
import { useAutosave } from "@/lib/storage/use-autosave";
import { summarizeQuotation, MAX_QUOTATION_AMOUNT_LINES, MAX_QUOTATION_OTHER_COST_LINES } from "@/lib/calculation/quotation-amount";
import { formatYen } from "@/lib/domain/money";
import { renderPdfBlob, downloadBlob } from "@/lib/document-generation/download";
import { QuotationPdf } from "@/lib/document-generation/templates/QuotationPdf";
import type { Quotation } from "@/types";
import { newQuotation } from "@/types/quotation";

export default function QuotationPage() {
  const router = useRouter();
  const { caseId, caseInfo, refresh } = useCaseContext();
  const [quotation, setQuotation] = React.useState<Quotation | null>(null);
  const [generating, setGenerating] = React.useState(false);

  const autosave = useAutosave<Quotation>(async (value) => {
    await quotationRepository.put(value);
  });

  React.useEffect(() => {
    (async () => {
      const list = await quotationRepository.listByCase(caseId);
      if (list[0]) {
        setQuotation(list[0]);
      } else {
        const created = newQuotation(caseId, newId(), nowIso());
        await quotationRepository.put(created);
        setQuotation(created);
      }
    })();
  }, [caseId]);

  function update(patch: Partial<Quotation>) {
    if (!quotation) return;
    const updated = { ...quotation, ...patch, updatedAt: nowIso() };
    setQuotation(updated);
    autosave.trigger(updated);
  }

  async function handleCreatePdf() {
    if (!quotation || !caseInfo) return;
    if (!quotation.sendTo1) {
      toast.error("宛先1は必須入力です。");
      return;
    }
    setGenerating(true);
    try {
      const blob = await renderPdfBlob(<QuotationPdf quotation={quotation} caseInfo={caseInfo} />);
      const generatedAt = nowIso();
      update({ pdfGeneratedAt: generatedAt });
      await quotationRepository.put({ ...quotation, pdfGeneratedAt: generatedAt });
      downloadBlob(blob, `見積書_${caseInfo.caseName}.pdf`);
      if (caseInfo.status < 1) {
        await caseRepository.put({ ...caseInfo, status: 1, updatedAt: nowIso() });
        await refresh();
      }
      toast.success("見積書PDFを作成しました。");
    } finally {
      setGenerating(false);
    }
  }

  if (!quotation) return null;
  const summary = summarizeQuotation(quotation.amounts, quotation.otherCosts);

  return (
    <>
      <AppHeader currentStep="quotation" />
      <main className="mx-auto w-full max-w-4xl flex-1 space-y-4 px-6 py-6">
        <Card>
          <CardHeader>
            <CardTitle>見積書のアウトプット確認（SC0301）</CardTitle>
            <CardDescription>報酬・登録免許税・その他費用を入力し、見積書PDFを作成します。</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <Field label="宛先1" required>
                <Input value={quotation.sendTo1} onChange={(e) => update({ sendTo1: e.target.value })} />
              </Field>
              <Field label="宛先2">
                <Input value={quotation.sendTo2 ?? ""} onChange={(e) => update({ sendTo2: e.target.value })} />
              </Field>
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between">
                <p className="text-sm font-semibold">報酬・登録免許税明細（最大{MAX_QUOTATION_AMOUNT_LINES}行）</p>
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={quotation.amounts.length >= MAX_QUOTATION_AMOUNT_LINES}
                  onClick={() =>
                    update({
                      amounts: [...quotation.amounts, { id: newId(), typeItemFlag: "fee", typeItem: "", amount: 0, tax: 0 }],
                    })
                  }
                >
                  <Plus className="h-4 w-4" />
                  行を追加する
                </Button>
              </div>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>種別</TableHead>
                    <TableHead>項目</TableHead>
                    <TableHead className="text-right">金額</TableHead>
                    <TableHead className="text-right">消費税</TableHead>
                    <TableHead />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {quotation.amounts.map((line, i) => (
                    <TableRow key={line.id}>
                      <TableCell>
                        <select
                          className="h-9 rounded-md border border-border-strong px-2 text-sm"
                          value={line.typeItemFlag}
                          onChange={(e) => {
                            const next = [...quotation.amounts];
                            next[i] = { ...line, typeItemFlag: e.target.value as "fee" | "tax" };
                            update({ amounts: next });
                          }}
                        >
                          <option value="fee">報酬</option>
                          <option value="tax">登録免許税</option>
                        </select>
                      </TableCell>
                      <TableCell>
                        <Input
                          value={line.typeItem}
                          onChange={(e) => {
                            const next = [...quotation.amounts];
                            next[i] = { ...line, typeItem: e.target.value };
                            update({ amounts: next });
                          }}
                        />
                      </TableCell>
                      <TableCell>
                        <Input
                          type="number"
                          className="text-right"
                          value={line.amount}
                          onChange={(e) => {
                            const next = [...quotation.amounts];
                            next[i] = { ...line, amount: Number(e.target.value) };
                            update({ amounts: next });
                          }}
                        />
                      </TableCell>
                      <TableCell>
                        <Input
                          type="number"
                          className="text-right"
                          value={line.tax}
                          onChange={(e) => {
                            const next = [...quotation.amounts];
                            next[i] = { ...line, tax: Number(e.target.value) };
                            update({ amounts: next });
                          }}
                        />
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => update({ amounts: quotation.amounts.filter((_, idx) => idx !== i) })}
                        >
                          <Trash2 className="h-4 w-4 text-[var(--danger)]" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between">
                <p className="text-sm font-semibold">その他費用（最大{MAX_QUOTATION_OTHER_COST_LINES}行）</p>
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={quotation.otherCosts.length >= MAX_QUOTATION_OTHER_COST_LINES}
                  onClick={() => update({ otherCosts: [...quotation.otherCosts, { id: newId(), label: "", amount: 0 }] })}
                >
                  <Plus className="h-4 w-4" />
                  行を追加する
                </Button>
              </div>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>項目</TableHead>
                    <TableHead className="text-right">金額</TableHead>
                    <TableHead />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {quotation.otherCosts.map((cost, i) => (
                    <TableRow key={cost.id}>
                      <TableCell>
                        <Input
                          value={cost.label}
                          onChange={(e) => {
                            const next = [...quotation.otherCosts];
                            next[i] = { ...cost, label: e.target.value };
                            update({ otherCosts: next });
                          }}
                        />
                      </TableCell>
                      <TableCell>
                        <Input
                          type="number"
                          className="text-right"
                          value={cost.amount}
                          onChange={(e) => {
                            const next = [...quotation.otherCosts];
                            next[i] = { ...cost, amount: Number(e.target.value) };
                            update({ otherCosts: next });
                          }}
                        />
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => update({ otherCosts: quotation.otherCosts.filter((_, idx) => idx !== i) })}
                        >
                          <Trash2 className="h-4 w-4 text-[var(--danger)]" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            <Field label="備考">
              <Textarea rows={3} value={quotation.memo ?? ""} onChange={(e) => update({ memo: e.target.value })} />
            </Field>

            <div className="flex items-center justify-end gap-6 border-t border-border pt-4 text-sm">
              <span>報酬小計: {formatYen(summary.feeSubtotal)}</span>
              <span>税小計: {formatYen(summary.taxSubtotal)}</span>
              <span>その他費用: {formatYen(summary.otherCostSubtotal)}</span>
              <span className="text-base font-semibold">合計: {formatYen(summary.total)}</span>
            </div>
          </CardContent>
          <CardFooter className="justify-between">
            <Button variant="secondary" onClick={handleCreatePdf} disabled={generating}>
              <FileDown className="h-4 w-4" />
              作成する（見積書PDF）
            </Button>
            {quotation.pdfGeneratedAt && (
              <span className="flex items-center gap-1 text-xs text-[var(--success)]">
                <FileCheck className="h-3.5 w-3.5" />
                PDF作成済み
              </span>
            )}
          </CardFooter>
        </Card>

        <div className="flex justify-between">
          <Button variant="secondary" onClick={() => router.push(`/cases/${caseId}/documents`)}>
            <ArrowLeft className="h-4 w-4" />
            戻る
          </Button>
          <Button onClick={() => router.push(`/cases/${caseId}/registration-menu`)}>
            次へ
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </main>
    </>
  );
}
