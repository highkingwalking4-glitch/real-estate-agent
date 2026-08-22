import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // AI向けのAGENTS.md/CLAUDE.mdを自動生成しない(既存のプロジェクトドキュメント運用と重複するため)。
  agentRules: false,
};

export default nextConfig;
