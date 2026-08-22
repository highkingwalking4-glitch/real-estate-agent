import { Sparkles, PenLine, Calculator } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { Traceable } from "@/types/common";

const CONFIG = {
  ocr: { label: "OCR自動反映", icon: Sparkles, variant: "default" as const },
  manual: { label: "手入力", icon: PenLine, variant: "neutral" as const },
  calculated: { label: "自動計算", icon: Calculator, variant: "default" as const },
};

/** 値の根拠(OCR由来/手入力/自動計算)を表示する。計算値は計算式もタイトル属性で確認できる。 */
export function TraceBadge({ trace }: { trace: Traceable<unknown> }) {
  const config = CONFIG[trace.source];
  const Icon = config.icon;
  return (
    <Badge variant={config.variant} title={trace.basis} className="gap-1">
      <Icon className="h-3 w-3" />
      {config.label}
    </Badge>
  );
}
