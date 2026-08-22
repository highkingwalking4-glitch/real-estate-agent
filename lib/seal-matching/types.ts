/**
 * 印鑑照合の抽象化。
 * 実機は ResNet101(ArcFaceで距離学習) によるベクトル類似度(コサイン類似度、閾値0.9)判定
 * (【不動産登記】AIモデル一覧.xlsx 記載)。ブラウザ完結のMVPでは実モデルを持たずMock実装とする。
 */
export interface SealMatchResult {
  similarity: number;
  threshold: number;
  matched: boolean;
}

export interface SealMatcher {
  compare(sealImageA: Blob | null, sealImageB: Blob | null): Promise<SealMatchResult>;
  detect(documentImage: Blob | null): Promise<{ detected: boolean; boundingBox?: { x: number; y: number; width: number; height: number } }>;
}
