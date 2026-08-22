import type { SealMatcher, SealMatchResult } from "./types";

const THRESHOLD = 0.9; // 【不動産登記】印鑑一致処理設計書(AIモデル一覧.xlsx記載の概要)準拠

/**
 * Mock実装。実際の画像特徴抽出は行わず、両方の画像が存在すれば一致(閾値以上)とみなす
 * 固定シミュレーションを返す。本番実装(ResNet101+ArcFace)に差し替える際はこのファイルのみ置き換える。
 */
export class MockSealMatcher implements SealMatcher {
  async compare(sealImageA: Blob | null, sealImageB: Blob | null): Promise<SealMatchResult> {
    if (!sealImageA || !sealImageB) {
      return { similarity: 0, threshold: THRESHOLD, matched: false };
    }
    const similarity = 0.97; // モック固定値
    return { similarity, threshold: THRESHOLD, matched: similarity >= THRESHOLD };
  }

  async detect(documentImage: Blob | null) {
    if (!documentImage) return { detected: false };
    return {
      detected: true,
      boundingBox: { x: 120, y: 80, width: 90, height: 90 },
    };
  }
}

export const sealMatcher: SealMatcher = new MockSealMatcher();
