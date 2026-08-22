"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { newCaseSchema, type NewCaseFormValues } from "@/lib/validation/case";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import type { Case, RegistrationInfo } from "@/types";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initial?: { caseInfo: Case; registration: RegistrationInfo } | null;
  onSubmit: (values: NewCaseFormValues) => Promise<void>;
}

/** SC0101 事件の新規作成・編集ダイアログ。alertMessage_01/02の必須・桁数チェックをZodで実装。 */
export function CaseFormDialog({ open, onOpenChange, initial, onSubmit }: Props) {
  const form = useForm<NewCaseFormValues>({
    resolver: zodResolver(newCaseSchema),
    defaultValues: {
      caseNumber: "",
      caseManagementNumber: "",
      caseName: "",
      registrationType: "sale",
      customerName: "",
      settlementDate: "",
      borrowers: "",
      summary: "",
    },
  });

  React.useEffect(() => {
    if (open) {
      if (initial) {
        form.reset({
          caseNumber: initial.caseInfo.caseNumber,
          caseManagementNumber: initial.caseInfo.caseManagementNumber ?? "",
          caseName: initial.caseInfo.caseName,
          registrationType: initial.registration.registrationType,
          customerName: initial.registration.customerName,
          settlementDate: initial.registration.settlementDate,
          borrowers: initial.registration.borrowers ?? "",
          summary: initial.registration.summary ?? "",
        });
      } else {
        form.reset({
          caseNumber: "",
          caseManagementNumber: "",
          caseName: "",
          registrationType: "sale",
          customerName: "",
          settlementDate: "",
          borrowers: "",
          summary: "",
        });
      }
    }
  }, [open, initial, form]);

  const registrationType = form.watch("registrationType");

  const handleSubmit = form.handleSubmit(async (values) => {
    await onSubmit(values);
    onOpenChange(false);
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>{initial ? "事件を編集" : "事件を追加する"}</DialogTitle>
          <DialogDescription>
            事件番号・事件名・登記種別・決済日は必須項目です。
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Field label="事件番号" required error={form.formState.errors.caseNumber?.message} hint="10桁">
              <Input maxLength={10} {...form.register("caseNumber")} invalid={!!form.formState.errors.caseNumber} />
            </Field>
            <Field label="案件管理番号" error={form.formState.errors.caseManagementNumber?.message}>
              <Input {...form.register("caseManagementNumber")} />
            </Field>
          </div>
          <Field label="事件名" required error={form.formState.errors.caseName?.message}>
            <Input {...form.register("caseName")} invalid={!!form.formState.errors.caseName} />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="登記種別" required error={form.formState.errors.registrationType?.message}>
              <Select
                value={registrationType}
                onValueChange={(v) => form.setValue("registrationType", v as "sale" | "mortgage", { shouldValidate: true })}
              >
                <SelectTrigger invalid={!!form.formState.errors.registrationType}>
                  <SelectValue placeholder="選択してください" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="sale">売買（所有権移転登記）</SelectItem>
                  <SelectItem value="mortgage">抵当権設定登記</SelectItem>
                </SelectContent>
              </Select>
            </Field>
            <Field label="決済日" required error={form.formState.errors.settlementDate?.message} hint="YYYY/MM/DD">
              <Input placeholder="2026/03/20" {...form.register("settlementDate")} invalid={!!form.formState.errors.settlementDate} />
            </Field>
          </div>
          <Field label="顧客名" required error={form.formState.errors.customerName?.message}>
            <Input {...form.register("customerName")} invalid={!!form.formState.errors.customerName} />
          </Field>
          {registrationType === "mortgage" && (
            <Field label="借入先" error={form.formState.errors.borrowers?.message}>
              <Input {...form.register("borrowers")} />
            </Field>
          )}
          <Field label="概要" error={form.formState.errors.summary?.message}>
            <Textarea rows={3} {...form.register("summary")} />
          </Field>
          <DialogFooter>
            <Button type="button" variant="secondary" onClick={() => onOpenChange(false)}>
              キャンセル
            </Button>
            <Button type="submit" disabled={form.formState.isSubmitting}>
              {initial ? "更新する" : "追加する"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
