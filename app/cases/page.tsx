"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { FileText, Plus, Sparkles, Pencil, Copy, Trash2, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { CaseFormDialog } from "@/components/features/case/case-form-dialog";
import { ConfirmDialog } from "@/components/features/case/confirm-dialog";
import { caseRepository, registrationRepository, caseService } from "@/lib/storage";
import { seedSampleData, clearAllSampleData } from "@/lib/sample-data";
import { CASE_STATUS_LABEL, type Case, type RegistrationInfo } from "@/types";
import type { NewCaseFormValues } from "@/lib/validation/case";

interface CaseRow {
  caseInfo: Case;
  registration: RegistrationInfo;
}

export default function CaseListPage() {
  const router = useRouter();
  const [rows, setRows] = React.useState<CaseRow[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [formOpen, setFormOpen] = React.useState(false);
  const [editTarget, setEditTarget] = React.useState<CaseRow | null>(null);
  const [deleteTarget, setDeleteTarget] = React.useState<CaseRow | null>(null);
  const [seeding, setSeeding] = React.useState(false);

  const load = React.useCallback(async () => {
    setLoading(true);
    const cases = await caseRepository.list();
    const withRegistration = await Promise.all(
      cases.map(async (c) => {
        const regs = await registrationRepository.listByCase(c.id);
        return regs[0] ? { caseInfo: c, registration: regs[0] } : null;
      })
    );
    setRows(withRegistration.filter((r): r is CaseRow => r !== null));
    setLoading(false);
  }, []);

  React.useEffect(() => {
    load();
  }, [load]);

  async function handleCreateOrUpdate(values: NewCaseFormValues) {
    if (editTarget) {
      const now = new Date().toISOString();
      await caseRepository.put({
        ...editTarget.caseInfo,
        caseNumber: values.caseNumber,
        caseManagementNumber: values.caseManagementNumber,
        caseName: values.caseName,
        updatedAt: now,
      });
      await registrationRepository.put({
        ...editTarget.registration,
        registrationType: values.registrationType,
        customerName: values.customerName,
        settlementDate: values.settlementDate,
        borrowers: values.borrowers,
        summary: values.summary,
        updatedAt: now,
      });
      toast.success("事件を更新しました。");
    } else {
      await caseService.create(values);
      toast.success("事件を追加しました。");
    }
    setEditTarget(null);
    await load();
  }

  async function handleDelete(row: CaseRow) {
    await caseService.remove(row.caseInfo.id);
    toast.success("事件を削除しました。");
    await load();
  }

  async function handleDuplicate(row: CaseRow) {
    await caseService.duplicate(row.caseInfo.id);
    toast.success("事件を複製しました。");
    await load();
  }

  async function handleSeed() {
    setSeeding(true);
    try {
      await seedSampleData();
      toast.success("サンプルデータ（売買・抵当権設定 各1件）を投入しました。");
      await load();
    } finally {
      setSeeding(false);
    }
  }

  async function handleClearSample() {
    await clearAllSampleData();
    toast.success("サンプルデータを削除しました。");
    await load();
  }

  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-border bg-white">
        <div className="mx-auto flex max-w-6xl items-center gap-2 px-6 py-4">
          <FileText className="h-5 w-5 text-primary" />
          <h1 className="text-sm font-semibold">不動産登記申請支援システム</h1>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 space-y-4 px-6 py-6">
        <Card>
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle>申請データ選択（SC0101）</CardTitle>
              <CardDescription>事件（案件）を選択して、書類アップロードから登記申請書作成までを進めます。</CardDescription>
            </div>
            <div className="flex gap-2">
              <Button variant="secondary" size="sm" onClick={handleSeed} disabled={seeding}>
                <Sparkles className="h-4 w-4" />
                サンプルデータ投入
              </Button>
              <Button
                size="sm"
                onClick={() => {
                  setEditTarget(null);
                  setFormOpen(true);
                }}
              >
                <Plus className="h-4 w-4" />
                事件を追加する
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <p className="py-8 text-center text-sm text-muted-foreground">読み込み中...</p>
            ) : rows.length === 0 ? (
              <div className="flex flex-col items-center gap-3 py-12 text-center">
                <p className="text-sm text-muted-foreground">
                  事件がまだ登録されていません。「事件を追加する」から新規作成するか、サンプルデータで操作を確認できます。
                </p>
                <Button variant="link" onClick={handleSeed}>
                  サンプルデータを投入して試す
                </Button>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>事件番号</TableHead>
                    <TableHead>事件名</TableHead>
                    <TableHead>登記種別</TableHead>
                    <TableHead>顧客名</TableHead>
                    <TableHead>決済日</TableHead>
                    <TableHead>ステータス</TableHead>
                    <TableHead className="text-right">操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rows.map((row) => (
                    <TableRow key={row.caseInfo.id}>
                      <TableCell>{row.caseInfo.caseNumber}</TableCell>
                      <TableCell className="font-medium">{row.caseInfo.caseName}</TableCell>
                      <TableCell>
                        <Badge variant="neutral">{row.registration.registrationType === "sale" ? "売買" : "抵当権設定"}</Badge>
                      </TableCell>
                      <TableCell>{row.registration.customerName}</TableCell>
                      <TableCell>{row.registration.settlementDate}</TableCell>
                      <TableCell>
                        <Badge variant={row.caseInfo.status === 3 ? "success" : "default"}>
                          {CASE_STATUS_LABEL[row.caseInfo.status]}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => {
                              setEditTarget(row);
                              setFormOpen(true);
                            }}
                            title="編集"
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button size="sm" variant="ghost" onClick={() => handleDuplicate(row)} title="複製">
                            <Copy className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => setDeleteTarget(row)}
                            title="削除"
                            className="text-[var(--danger)] hover:bg-[var(--danger-bg)]"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                          <Button size="sm" onClick={() => router.push(`/cases/${row.caseInfo.id}/documents`)}>
                            書類確認へ
                            <ArrowRight className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        {rows.some((r) => r.caseInfo.caseManagementNumber?.startsWith("SAMPLE-")) && (
          <div className="text-right">
            <Button variant="link" size="sm" onClick={handleClearSample}>
              サンプルデータのみ削除
            </Button>
          </div>
        )}
      </main>

      <CaseFormDialog
        open={formOpen}
        onOpenChange={(o) => {
          setFormOpen(o);
          if (!o) setEditTarget(null);
        }}
        initial={editTarget}
        onSubmit={handleCreateOrUpdate}
      />
      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
        title="事件を削除しますか？"
        description={`「${deleteTarget?.caseInfo.caseName}」に関連する全てのデータ（書類・見積書・登記申請書を含む）が削除されます。この操作は取り消せません。`}
        destructive
        confirmLabel="削除する"
        onConfirm={async () => {
          if (deleteTarget) await handleDelete(deleteTarget);
        }}
      />
    </div>
  );
}
