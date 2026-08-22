"use client";

import { useParams } from "next/navigation";
import { CaseProvider } from "@/components/features/case/case-context";

export default function CaseLayout({ children }: { children: React.ReactNode }) {
  const params = useParams<{ caseId: string }>();
  return (
    <CaseProvider caseId={params.caseId}>
      <div className="flex min-h-screen flex-col">{children}</div>
    </CaseProvider>
  );
}
