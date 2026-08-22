"use client";

import { SimpleFieldForm } from "./simple-field-form";
import { JuminhyoForm } from "./juminhyo-form";
import { KazeiShomeiForm } from "./kazei-shomei-form";
import { PowerOfAttorneyForm } from "./power-of-attorney-form";
import { SaleContractForm } from "./sale-contract-form";
import { LoanMortgageContractForm } from "./loan-mortgage-contract-form";
import { SIMPLE_FIELD_CONFIGS } from "../field-config";
import type { OcrResult } from "@/types";

interface Props {
  data: OcrResult;
  onChange: (data: OcrResult) => void;
  ngLabels: Set<string>;
}

/** 書類種別ごとのOCR結果編集フォームを切り替えるレジストリ。 */
export function OcrResultForm({ data, onChange, ngLabels }: Props) {
  switch (data.reportTypeKey) {
    case "juminhyo":
      return <JuminhyoForm data={data} onChange={onChange as (d: typeof data) => void} ngLabels={ngLabels} />;
    case "kazei_shomei":
      return <KazeiShomeiForm data={data} onChange={onChange as (d: typeof data) => void} />;
    case "power_of_attorney":
      return <PowerOfAttorneyForm data={data} onChange={onChange as (d: typeof data) => void} />;
    case "sale_contract":
      return <SaleContractForm data={data} onChange={onChange as (d: typeof data) => void} ngLabels={ngLabels} />;
    case "loan_mortgage_contract":
      return <LoanMortgageContractForm data={data} onChange={onChange as (d: typeof data) => void} />;
    default: {
      const fields = SIMPLE_FIELD_CONFIGS[data.reportTypeKey];
      if (!fields) return <p className="text-sm text-muted-foreground">この書類種別の編集フォームは未対応です。</p>;
      return <SimpleFieldForm fields={fields} data={data} onChange={onChange} ngLabels={ngLabels} />;
    }
  }
}
