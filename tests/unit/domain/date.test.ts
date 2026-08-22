import { describe, it, expect } from "vitest";
import { normalizeDate, convertEraDateToWestern, isSameDate } from "@/lib/domain/date";

describe("convertEraDateToWestern", () => {
  it("令和の和暦を西暦に変換する", () => {
    expect(convertEraDateToWestern("令和6年3月15日")).toBe("2024/03/15");
  });

  it("元年表記を1年として扱う", () => {
    expect(convertEraDateToWestern("令和元年5月1日")).toBe("2019/05/01");
  });

  it("平成の和暦を西暦に変換する", () => {
    expect(convertEraDateToWestern("平成31年4月1日")).toBe("2019/04/01");
  });

  it("和暦でない場合はnullを返す", () => {
    expect(convertEraDateToWestern("2026/03/15")).toBeNull();
  });
});

describe("normalizeDate", () => {
  it("YYYY-MM-DD をYYYY/MM/DDに統一する", () => {
    expect(normalizeDate("2026-3-5")).toBe("2026/03/05");
  });

  it("YYYY年MM月DD日 をYYYY/MM/DDに統一する", () => {
    expect(normalizeDate("2026年3月5日")).toBe("2026/03/05");
  });
});

describe("isSameDate", () => {
  it("表記が異なっても同じ日付なら一致とみなす", () => {
    expect(isSameDate("2026/03/15", "令和8年3月15日")).toBe(true);
  });

  it("異なる日付は不一致", () => {
    expect(isSameDate("2026/03/15", "2026/03/16")).toBe(false);
  });
});
