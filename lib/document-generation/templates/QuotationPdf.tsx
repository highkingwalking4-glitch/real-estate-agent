import { Document, Page, Text, View } from "@react-pdf/renderer";
import { pdfStyles } from "../pdf-styles";
import { summarizeQuotation } from "@/lib/calculation/quotation-amount";
import { formatYen } from "@/lib/domain/money";
import type { Quotation, Case } from "@/types";

interface Props {
  quotation: Quotation;
  caseInfo: Case;
}

/** F01 見積書PDFテンプレート。SC0301見積書のアウトプット確認画面の内容に準拠。 */
export function QuotationPdf({ quotation, caseInfo }: Props) {
  const summary = summarizeQuotation(quotation.amounts, quotation.otherCosts);
  return (
    <Document title={`見積書_${caseInfo.caseName}`}>
      <Page size="A4" style={pdfStyles.page}>
        <Text style={pdfStyles.title}>御見積書</Text>

        <View style={pdfStyles.section}>
          <Text>{quotation.sendTo1}</Text>
          {quotation.sendTo2 && <Text>{quotation.sendTo2}</Text>}
        </View>

        <View style={pdfStyles.section}>
          <View style={pdfStyles.row}>
            <Text style={pdfStyles.label}>事件名</Text>
            <Text style={pdfStyles.value}>{caseInfo.caseName}</Text>
          </View>
          <View style={pdfStyles.row}>
            <Text style={pdfStyles.label}>事件番号</Text>
            <Text style={pdfStyles.value}>{caseInfo.caseNumber}</Text>
          </View>
        </View>

        <View style={pdfStyles.section}>
          <Text style={pdfStyles.sectionTitle}>報酬・登録免許税明細</Text>
          <View style={pdfStyles.table}>
            <View style={pdfStyles.tableHeaderRow}>
              <Text style={[pdfStyles.tableCellHeader, { flex: 2 }]}>種別・項目</Text>
              <Text style={[pdfStyles.tableCellHeader, { flex: 1, textAlign: "right" }]}>金額</Text>
              <Text style={[pdfStyles.tableCellHeader, { flex: 1, textAlign: "right" }]}>消費税</Text>
            </View>
            {quotation.amounts.map((line) => (
              <View key={line.id} style={pdfStyles.tableRow}>
                <Text style={[pdfStyles.tableCell, { flex: 2 }]}>
                  {line.typeItemFlag === "tax" ? "【税】" : "【報酬】"}
                  {line.typeItem}
                </Text>
                <Text style={[pdfStyles.tableCell, { flex: 1, textAlign: "right" }]}>{formatYen(line.amount)}</Text>
                <Text style={[pdfStyles.tableCell, { flex: 1, textAlign: "right" }]}>{formatYen(line.tax)}</Text>
              </View>
            ))}
          </View>
        </View>

        {quotation.otherCosts.length > 0 && (
          <View style={pdfStyles.section}>
            <Text style={pdfStyles.sectionTitle}>その他費用</Text>
            <View style={pdfStyles.table}>
              {quotation.otherCosts.map((cost) => (
                <View key={cost.id} style={pdfStyles.tableRow}>
                  <Text style={[pdfStyles.tableCell, { flex: 2 }]}>{cost.label}</Text>
                  <Text style={[pdfStyles.tableCell, { flex: 1, textAlign: "right" }]}>{formatYen(cost.amount)}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        <View style={pdfStyles.section}>
          <View style={pdfStyles.row}>
            <Text style={pdfStyles.label}>ご請求金額合計</Text>
            <Text style={[pdfStyles.value, { fontWeight: "bold", fontSize: 12 }]}>{formatYen(summary.total)}</Text>
          </View>
        </View>

        {quotation.memo && (
          <View style={pdfStyles.section}>
            <Text style={pdfStyles.sectionTitle}>備考</Text>
            <Text>{quotation.memo}</Text>
          </View>
        )}

        <Text style={pdfStyles.footer}>作成日: {new Date().toLocaleDateString("ja-JP")}</Text>
      </Page>
    </Document>
  );
}
