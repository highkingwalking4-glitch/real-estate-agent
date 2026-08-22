import { Document, Page, Text, View } from "@react-pdf/renderer";
import { pdfStyles } from "../pdf-styles";
import { formatManYen } from "@/lib/domain/money";
import type { RegistrationApplication, Case } from "@/types";

interface Props {
  application: RegistrationApplication;
  caseInfo: Case;
}

/** F02 登記申請書PDFテンプレート。SC0501登記申請書のアウトプット確認画面の項目に準拠。 */
export function RegistrationApplicationPdf({ application, caseInfo }: Props) {
  const isSale = application.registrationType === "sale";
  return (
    <Document title={`登記申請書_${caseInfo.caseName}`}>
      <Page size="A4" style={pdfStyles.page}>
        <Text style={pdfStyles.title}>登記申請書</Text>

        <View style={pdfStyles.section}>
          <View style={pdfStyles.row}>
            <Text style={pdfStyles.label}>登記の目的</Text>
            <Text style={pdfStyles.value}>{application.purposeOfRegistration.value}</Text>
          </View>
          <View style={pdfStyles.row}>
            <Text style={pdfStyles.label}>原因</Text>
            <Text style={pdfStyles.value}>
              {isSale
                ? application.cause.value
                : `${application.causeDate?.value ?? ""} ${application.causeEvent?.value ?? application.cause.value}`}
            </Text>
          </View>
          {!isSale && application.claimAmount && (
            <>
              <View style={pdfStyles.row}>
                <Text style={pdfStyles.label}>債権額</Text>
                <Text style={pdfStyles.value}>{formatManYen(application.claimAmount.value)}</Text>
              </View>
              <View style={pdfStyles.row}>
                <Text style={pdfStyles.label}>利息</Text>
                <Text style={pdfStyles.value}>{application.interestRate?.value}</Text>
              </View>
              <View style={pdfStyles.row}>
                <Text style={pdfStyles.label}>損害金</Text>
                <Text style={pdfStyles.value}>{application.penaltyRate?.value}</Text>
              </View>
            </>
          )}
        </View>

        {isSale ? (
          <View style={pdfStyles.section}>
            <Text style={pdfStyles.sectionTitle}>権利者</Text>
            {application.rightHolders.map((h) => (
              <Text key={h.id}>
                {h.address} {h.name}
              </Text>
            ))}
            <Text style={[pdfStyles.sectionTitle, { marginTop: 8 }]}>義務者</Text>
            {application.obligors.map((o) => (
              <Text key={o.id}>
                {o.address} {o.name}
              </Text>
            ))}
          </View>
        ) : (
          <View style={pdfStyles.section}>
            <Text style={pdfStyles.sectionTitle}>債務者</Text>
            {application.debtors.map((d) => (
              <Text key={d.id}>
                {d.address} {d.name}
              </Text>
            ))}
            <Text style={[pdfStyles.sectionTitle, { marginTop: 8 }]}>抵当権者</Text>
            {application.mortgagees.map((m) => (
              <Text key={m.id}>
                {m.address} {m.corporateName} {m.representative}
              </Text>
            ))}
            <Text style={[pdfStyles.sectionTitle, { marginTop: 8 }]}>抵当権設定者</Text>
            {application.mortgagors.map((m) => (
              <Text key={m.id}>
                {m.address} {m.name}
              </Text>
            ))}
          </View>
        )}

        <View style={pdfStyles.section}>
          <Text style={pdfStyles.sectionTitle}>添付情報</Text>
          <Text>{application.attachedDocuments.join("、")}</Text>
          {application.attachedDocumentsOther && <Text>その他: {application.attachedDocumentsOther}</Text>}
        </View>

        <View style={pdfStyles.section}>
          <View style={pdfStyles.row}>
            <Text style={pdfStyles.label}>課税価格</Text>
            <Text style={pdfStyles.value}>{formatManYen(application.taxablePrice.total)}</Text>
          </View>
          <View style={pdfStyles.row}>
            <Text style={pdfStyles.label}>登録免許税</Text>
            <Text style={pdfStyles.value}>{formatManYen(application.registrationLicenseTax.amount)}</Text>
          </View>
        </View>

        <View style={pdfStyles.section}>
          <Text style={pdfStyles.sectionTitle}>不動産の表示</Text>
          {application.lands.map((land) => (
            <Text key={land.id}>
              (土地) {land.location} {land.groundNumber} {land.groundCategory} {land.area}㎡
            </Text>
          ))}
          {application.buildings.map((b) => (
            <Text key={b.id}>
              (建物) {b.location} {b.houseNumber} {b.types} {b.structure} {b.floorArea}㎡
            </Text>
          ))}
          {application.siteRights.map((s) => (
            <Text key={s.id}>
              (敷地権) 符号{s.symbol} {s.groundNumber} {s.siteRightType} {s.siteRightRatio}
            </Text>
          ))}
        </View>

        <View style={pdfStyles.section}>
          <View style={pdfStyles.row}>
            <Text style={pdfStyles.label}>申請先</Text>
            <Text style={pdfStyles.value}>{application.applicationOffice?.value}</Text>
          </View>
          {isSale
            ? application.agents.map((a) => (
                <View key={a.id} style={pdfStyles.row}>
                  <Text style={pdfStyles.label}>代理人</Text>
                  <Text style={pdfStyles.value}>
                    {a.address} {a.name}
                  </Text>
                </View>
              ))
            : application.applicantAgents.map((a) => (
                <View key={a.id} style={pdfStyles.row}>
                  <Text style={pdfStyles.label}>申請人兼代理人</Text>
                  <Text style={pdfStyles.value}>
                    {a.address} {a.name}
                  </Text>
                </View>
              ))}
        </View>

        <Text style={pdfStyles.footer}>作成日: {new Date().toLocaleDateString("ja-JP")}</Text>
      </Page>
    </Document>
  );
}
