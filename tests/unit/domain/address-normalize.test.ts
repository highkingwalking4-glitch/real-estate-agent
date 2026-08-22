import { describe, it, expect } from "vitest";
import { normalizeAddress, isSameAddress } from "@/lib/domain/address-normalize";

describe("normalizeAddress", () => {
  it("全角数字を半角化する", () => {
    expect(normalizeAddress("東京都千代田区霞が関１丁目")).toBe("東京都千代田区霞が関1丁目");
  });

  it("番地表記のゆらぎを吸収する", () => {
    expect(normalizeAddress("霞が関1丁目1番地1号")).toBe("霞が関1丁目1-1");
  });
});

describe("isSameAddress", () => {
  it("表記が異なっても同じ住所なら一致とみなす", () => {
    expect(isSameAddress("東京都千代田区霞が関１丁目1番1号", "東京都千代田区霞が関1丁目1-1")).toBe(true);
  });

  it("異なる住所は不一致", () => {
    expect(isSameAddress("東京都千代田区霞が関1丁目1-1", "東京都新宿区西新宿2丁目2-2")).toBe(false);
  });
});
