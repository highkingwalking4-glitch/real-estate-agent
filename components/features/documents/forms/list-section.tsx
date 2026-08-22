"use client";

import * as React from "react";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ListSection<T>({
  title,
  items,
  onAdd,
  onRemove,
  renderRow,
}: {
  title: string;
  items: T[];
  onAdd: () => void;
  onRemove: (index: number) => void;
  renderRow: (item: T, index: number) => React.ReactNode;
}) {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <p className="text-sm font-semibold">{title}</p>
        <Button type="button" size="sm" variant="secondary" onClick={onAdd}>
          <Plus className="h-4 w-4" />
          {title}を追加する
        </Button>
      </div>
      <div className="space-y-2">
        {items.map((item, i) => (
          <div key={i} className="flex items-center gap-2 rounded-md border border-border p-2">
            <div className="flex-1">{renderRow(item, i)}</div>
            <Button type="button" variant="ghost" size="icon" onClick={() => onRemove(i)} title="削除">
              <Trash2 className="h-4 w-4 text-[var(--danger)]" />
            </Button>
          </div>
        ))}
        {items.length === 0 && <p className="text-xs text-muted-foreground">{title}情報が登録されていません。</p>}
      </div>
    </div>
  );
}
