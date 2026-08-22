import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { MockOcrEngine } from "@/lib/ocr/mock-engine";
import { MockSealMatcher } from "@/lib/seal-matching/mock-matcher";

/**
 * 個人情報を外部へ送信しないというMVP方針(依頼文16章)を技術的に担保するテスト。
 * OCR/印鑑照合のMock実装がfetch等のネットワーク通信を一切発生させないことを確認する。
 */
describe("OCR/印鑑照合はネットワーク通信を発生させない", () => {
  let fetchSpy: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    fetchSpy = vi.fn();
    vi.stubGlobal("fetch", fetchSpy);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("MockOcrEngine.extract はfetchを呼ばない", async () => {
    const engine = new MockOcrEngine();
    const file = new Blob(["dummy"]);
    await engine.extract("koseki_tohon", file, { registrationType: "sale" });
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("MockSealMatcher.compare/detect はfetchを呼ばない", async () => {
    const matcher = new MockSealMatcher();
    const blobA = new Blob(["a"]);
    const blobB = new Blob(["b"]);
    await matcher.compare(blobA, blobB);
    await matcher.detect(blobA);
    expect(fetchSpy).not.toHaveBeenCalled();
  });
});
