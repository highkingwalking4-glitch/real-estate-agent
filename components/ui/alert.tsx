import * as React from "react";
import { AlertTriangle, CheckCircle2, Info } from "lucide-react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const alertVariants = cva("flex items-start gap-2 rounded-md border p-3 text-sm", {
  variants: {
    variant: {
      danger: "border-[var(--danger)]/30 bg-[var(--danger-bg)] text-[var(--danger)]",
      success: "border-[var(--success)]/30 bg-[var(--success-bg)] text-[var(--success)]",
      warning: "border-[var(--warning)]/30 bg-[var(--warning-bg)] text-[var(--warning)]",
      info: "border-primary/30 bg-accent text-accent-foreground",
    },
  },
  defaultVariants: { variant: "info" },
});

const icons = {
  danger: AlertTriangle,
  success: CheckCircle2,
  warning: AlertTriangle,
  info: Info,
};

export interface AlertProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof alertVariants> {}

export function Alert({ className, variant = "info", children, ...props }: AlertProps) {
  const Icon = icons[variant ?? "info"];
  return (
    <div className={cn(alertVariants({ variant }), className)} role={variant === "danger" ? "alert" : undefined} {...props}>
      <Icon className="mt-0.5 h-4 w-4 shrink-0" />
      <div className="flex-1">{children}</div>
    </div>
  );
}
