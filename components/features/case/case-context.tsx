"use client";

import * as React from "react";
import type { Case, RegistrationInfo } from "@/types";
import { caseRepository, registrationRepository } from "@/lib/storage";

interface CaseContextValue {
  caseId: string;
  caseInfo: Case | null;
  registration: RegistrationInfo | null;
  loading: boolean;
  refresh: () => Promise<void>;
}

const CaseContext = React.createContext<CaseContextValue | null>(null);

export function CaseProvider({ caseId, children }: { caseId: string; children: React.ReactNode }) {
  const [caseInfo, setCaseInfo] = React.useState<Case | null>(null);
  const [registration, setRegistration] = React.useState<RegistrationInfo | null>(null);
  const [loading, setLoading] = React.useState(true);

  const refresh = React.useCallback(async () => {
    setLoading(true);
    const [c, regs] = await Promise.all([caseRepository.get(caseId), registrationRepository.listByCase(caseId)]);
    setCaseInfo(c ?? null);
    setRegistration(regs[0] ?? null);
    setLoading(false);
  }, [caseId]);

  React.useEffect(() => {
    refresh();
  }, [refresh]);

  return (
    <CaseContext.Provider value={{ caseId, caseInfo, registration, loading, refresh }}>
      {children}
    </CaseContext.Provider>
  );
}

export function useCaseContext(): CaseContextValue {
  const ctx = React.useContext(CaseContext);
  if (!ctx) throw new Error("useCaseContext must be used within CaseProvider");
  return ctx;
}
