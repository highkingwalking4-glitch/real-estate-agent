import * as React from "react";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

interface FieldProps {
  label: string;
  htmlFor?: string;
  required?: boolean;
  error?: string;
  hint?: string;
  className?: string;
  children: React.ReactNode;
}

/**
 * 入力欄1つ分のラベル・本体・エラーメッセージのセット。設計書のNGパターン（フィールド下に個別メッセージ）を踏襲。
 * 子要素が単一の入力コンポーネントの場合、idを自動採番してLabelのhtmlForと紐づける
 * (スクリーンリーダー対応、およびE2Eテストでのgetprovide by labelを可能にするため)。
 */
export function Field({ label, htmlFor, required, error, hint, className, children }: FieldProps) {
  const generatedId = React.useId();
  const isSingleElement = React.isValidElement(children);
  const childProps = isSingleElement ? (children.props as { id?: string }) : undefined;

  // htmlForが明示指定された場合は、呼び出し側が対象コントロールに同じidを設定済みである前提とし、
  // children側には一切手を加えない(二重idによるラベル誤結合を防ぐ)。
  const resolvedId = htmlFor ?? childProps?.id ?? (isSingleElement ? generatedId : undefined);

  const content =
    !htmlFor && isSingleElement && !childProps?.id && resolvedId
      ? React.cloneElement(children as React.ReactElement<{ id?: string }>, { id: resolvedId })
      : children;

  return (
    <div className={cn("space-y-1.5", className)}>
      <Label htmlFor={resolvedId} required={required}>
        {label}
      </Label>
      {content}
      {hint && !error && <p className="text-xs text-muted-foreground">{hint}</p>}
      {error && (
        <p className="text-xs font-medium text-[var(--danger)]" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
