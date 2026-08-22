"use client";

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ListSection } from "@/components/features/documents/forms/list-section";
import { newId } from "@/lib/id";
import type {
  RegistrationApplication,
  RightHolderDetail,
  ObligorDetail,
  DebtorDetail,
  MortgageeDetail,
  MortgagorDetail,
  ApplicantAgentDetail,
  AgentDetail,
} from "@/types";

interface Props {
  application: RegistrationApplication;
  onChange: (patch: Partial<RegistrationApplication>) => void;
}

const MAX_ROWS = 9;

export function PartiesSection({ application, onChange }: Props) {
  const isSale = application.registrationType === "sale";

  return (
    <Card>
      <CardHeader>
        <CardTitle>当事者</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {isSale ? (
          <>
            <ListSection
              title="権利者"
              items={application.rightHolders}
              onAdd={() =>
                application.rightHolders.length < MAX_ROWS &&
                onChange({ rightHolders: [...application.rightHolders, { id: newId(), name: "", address: "" }] })
              }
              onRemove={(i) => onChange({ rightHolders: application.rightHolders.filter((_, idx) => idx !== i) })}
              renderRow={(item: RightHolderDetail, i) => (
                <div className="grid grid-cols-3 gap-2">
                  <Input placeholder="氏名" value={item.name} onChange={(e) => updateAt(application, onChange, "rightHolders", i, { name: e.target.value })} />
                  <Input placeholder="住所" value={item.address} onChange={(e) => updateAt(application, onChange, "rightHolders", i, { address: e.target.value })} />
                  <Input
                    placeholder="住民票コード"
                    value={item.residentVoteCode ?? ""}
                    onChange={(e) => updateAt(application, onChange, "rightHolders", i, { residentVoteCode: e.target.value })}
                  />
                </div>
              )}
            />
            <ListSection
              title="義務者"
              items={application.obligors}
              onAdd={() =>
                application.obligors.length < MAX_ROWS &&
                onChange({ obligors: [...application.obligors, { id: newId(), name: "", address: "" }] })
              }
              onRemove={(i) => onChange({ obligors: application.obligors.filter((_, idx) => idx !== i) })}
              renderRow={(item: ObligorDetail, i) => (
                <div className="grid grid-cols-2 gap-2">
                  <Input placeholder="氏名" value={item.name} onChange={(e) => updateAt(application, onChange, "obligors", i, { name: e.target.value })} />
                  <Input placeholder="住所" value={item.address} onChange={(e) => updateAt(application, onChange, "obligors", i, { address: e.target.value })} />
                </div>
              )}
            />
            <ListSection
              title="代理人"
              items={application.agents}
              onAdd={() =>
                application.agents.length < MAX_ROWS &&
                onChange({ agents: [...application.agents, { id: newId(), name: "", address: "" }] })
              }
              onRemove={(i) => onChange({ agents: application.agents.filter((_, idx) => idx !== i) })}
              renderRow={(item: AgentDetail, i) => (
                <div className="grid grid-cols-3 gap-2">
                  <Input placeholder="氏名" value={item.name} onChange={(e) => updateAt(application, onChange, "agents", i, { name: e.target.value })} />
                  <Input placeholder="住所" value={item.address} onChange={(e) => updateAt(application, onChange, "agents", i, { address: e.target.value })} />
                  <Input placeholder="連絡先電話番号" value={item.tel ?? ""} onChange={(e) => updateAt(application, onChange, "agents", i, { tel: e.target.value })} />
                </div>
              )}
            />
          </>
        ) : (
          <>
            <ListSection
              title="債務者"
              items={application.debtors}
              onAdd={() =>
                application.debtors.length < MAX_ROWS &&
                onChange({ debtors: [...application.debtors, { id: newId(), name: "", address: "" }] })
              }
              onRemove={(i) => onChange({ debtors: application.debtors.filter((_, idx) => idx !== i) })}
              renderRow={(item: DebtorDetail, i) => (
                <div className="grid grid-cols-2 gap-2">
                  <Input placeholder="氏名" value={item.name} onChange={(e) => updateAt(application, onChange, "debtors", i, { name: e.target.value })} />
                  <Input placeholder="住所" value={item.address} onChange={(e) => updateAt(application, onChange, "debtors", i, { address: e.target.value })} />
                </div>
              )}
            />
            <ListSection
              title="抵当権者"
              items={application.mortgagees}
              onAdd={() =>
                application.mortgagees.length < MAX_ROWS &&
                onChange({ mortgagees: [...application.mortgagees, { id: newId(), address: "", corporateName: "" }] })
              }
              onRemove={(i) => onChange({ mortgagees: application.mortgagees.filter((_, idx) => idx !== i) })}
              renderRow={(item: MortgageeDetail, i) => (
                <div className="grid grid-cols-4 gap-2">
                  <Input
                    placeholder="会社法人番号"
                    value={item.corporateNumber ?? ""}
                    onChange={(e) => updateAt(application, onChange, "mortgagees", i, { corporateNumber: e.target.value })}
                  />
                  <Input placeholder="会社名" value={item.corporateName} onChange={(e) => updateAt(application, onChange, "mortgagees", i, { corporateName: e.target.value })} />
                  <Input placeholder="住所" value={item.address} onChange={(e) => updateAt(application, onChange, "mortgagees", i, { address: e.target.value })} />
                  <Input
                    placeholder="代表者"
                    value={item.representative ?? ""}
                    onChange={(e) => updateAt(application, onChange, "mortgagees", i, { representative: e.target.value })}
                  />
                </div>
              )}
            />
            <ListSection
              title="抵当権設定者"
              items={application.mortgagors}
              onAdd={() =>
                application.mortgagors.length < MAX_ROWS &&
                onChange({ mortgagors: [...application.mortgagors, { id: newId(), name: "", address: "" }] })
              }
              onRemove={(i) => onChange({ mortgagors: application.mortgagors.filter((_, idx) => idx !== i) })}
              renderRow={(item: MortgagorDetail, i) => (
                <div className="grid grid-cols-2 gap-2">
                  <Input placeholder="氏名" value={item.name} onChange={(e) => updateAt(application, onChange, "mortgagors", i, { name: e.target.value })} />
                  <Input placeholder="住所" value={item.address} onChange={(e) => updateAt(application, onChange, "mortgagors", i, { address: e.target.value })} />
                </div>
              )}
            />
            <ListSection
              title="申請人兼代理人"
              items={application.applicantAgents}
              onAdd={() =>
                application.applicantAgents.length < MAX_ROWS &&
                onChange({ applicantAgents: [...application.applicantAgents, { id: newId(), name: "", address: "" }] })
              }
              onRemove={(i) => onChange({ applicantAgents: application.applicantAgents.filter((_, idx) => idx !== i) })}
              renderRow={(item: ApplicantAgentDetail, i) => (
                <div className="grid grid-cols-3 gap-2">
                  <Input placeholder="氏名" value={item.name} onChange={(e) => updateAt(application, onChange, "applicantAgents", i, { name: e.target.value })} />
                  <Input placeholder="住所" value={item.address} onChange={(e) => updateAt(application, onChange, "applicantAgents", i, { address: e.target.value })} />
                  <Input placeholder="連絡先電話番号" value={item.tel ?? ""} onChange={(e) => updateAt(application, onChange, "applicantAgents", i, { tel: e.target.value })} />
                </div>
              )}
            />
          </>
        )}
      </CardContent>
    </Card>
  );
}

function updateAt<K extends keyof RegistrationApplication>(
  application: RegistrationApplication,
  onChange: (patch: Partial<RegistrationApplication>) => void,
  key: K,
  index: number,
  patch: Partial<
    RightHolderDetail & ObligorDetail & DebtorDetail & MortgageeDetail & MortgagorDetail & ApplicantAgentDetail & AgentDetail
  >
) {
  const list = application[key] as unknown as Array<Record<string, unknown>>;
  const next = [...list];
  next[index] = { ...next[index], ...patch };
  onChange({ [key]: next } as unknown as Partial<RegistrationApplication>);
}
