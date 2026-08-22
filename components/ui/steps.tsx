import * as React from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export interface StepItem {
  key: string;
  label: string;
}

interface StepsProps {
  items: StepItem[];
  currentKey: string;
  className?: string;
}

/** 現在どの工程にいるかを示すヘッダー用ステッパー。 */
export function Steps({ items, currentKey, className }: StepsProps) {
  const currentIndex = items.findIndex((i) => i.key === currentKey);
  return (
    <ol className={cn("flex flex-wrap items-center gap-1 text-xs", className)}>
      {items.map((item, index) => {
        const state = index < currentIndex ? "done" : index === currentIndex ? "current" : "upcoming";
        return (
          <li key={item.key} className="flex items-center gap-1">
            <span
              className={cn(
                "flex h-5 w-5 items-center justify-center rounded-full border text-[10px] font-semibold",
                state === "done" && "border-primary bg-primary text-white",
                state === "current" && "border-primary text-primary bg-white",
                state === "upcoming" && "border-border-strong text-muted-foreground bg-white"
              )}
            >
              {state === "done" ? <Check className="h-3 w-3" /> : index + 1}
            </span>
            <span
              className={cn(
                "font-medium",
                state === "current" ? "text-primary" : state === "done" ? "text-foreground" : "text-muted-foreground"
              )}
            >
              {item.label}
            </span>
            {index < items.length - 1 && <span className="mx-1 text-border-strong">›</span>}
          </li>
        );
      })}
    </ol>
  );
}
