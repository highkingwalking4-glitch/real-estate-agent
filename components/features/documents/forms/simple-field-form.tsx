"use client";

import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { getPath, setPath } from "@/lib/path-access";
import type { FieldConfig } from "../field-config";
import type { OcrResult } from "@/types";

interface Props {
  fields: FieldConfig[];
  data: OcrResult;
  onChange: (data: OcrResult) => void;
  ngLabels: Set<string>;
}

/** OCR結果の単純スカラー項目を汎用的に描画するフォーム。自動転記項目は水色、NG項目は赤系で強調する。 */
export function SimpleFieldForm({ fields, data, onChange, ngLabels }: Props) {
  return (
    <div className="grid grid-cols-2 gap-4">
      {fields.map((field) => {
        const raw = getPath(data, field.path);
        const value = raw === undefined || raw === null ? "" : String(raw);
        const isNg = ngLabels.has(field.label);
        return (
          <Field key={field.path} label={field.label} required={field.required} className={fields.length % 2 === 1 && field === fields[fields.length - 1] ? "col-span-2" : undefined}>
            <Input
              type={field.type === "number" ? "number" : field.type === "date" ? "text" : "text"}
              placeholder={field.type === "date" ? "YYYY/MM/DD" : undefined}
              value={value}
              auto
              invalid={isNg}
              onChange={(e) => {
                const newValue = field.type === "number" ? Number(e.target.value) : e.target.value;
                onChange(setPath(data, field.path, newValue));
              }}
            />
          </Field>
        );
      })}
    </div>
  );
}
