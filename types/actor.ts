import type { Timestamp } from "./common";

/**
 * 登記申請における当事者の役割。t_registration_actor.role 及び
 * TB_506/507(義務者/権利者)、TB_104-107(債務者/抵当権者/抵当権設定者/申請人兼代理人) を集約。
 * 権利者・義務者は売買時のみ、債務者・抵当権者・抵当権設定者・申請人兼代理人は抵当権設定時のみ使用。
 */
export type ActorRole =
  | "right_holder" // 権利者 (000/001のうち001)
  | "obligor" // 義務者 (000)
  | "debtor" // 債務者
  | "mortgagee" // 抵当権者
  | "mortgagor" // 抵当権設定者
  | "applicant_agent" // 申請人兼代理人(抵当権設定)
  | "agent"; // 代理人(売買)

export const ACTOR_ROLE_LABEL: Record<ActorRole, string> = {
  right_holder: "権利者",
  obligor: "義務者",
  debtor: "債務者",
  mortgagee: "抵当権者",
  mortgagor: "抵当権設定者",
  applicant_agent: "申請人兼代理人",
  agent: "代理人",
};

/** t_actor + 役割別詳細テーブル(TB_038,039,104-107)を集約した当事者エンティティ。 */
export interface Actor {
  id: string;
  caseId: string;
  role: ActorRole;
  name: string;
  address: string;
  /** 権利者のみ: 住民票コード */
  residentVoteCode?: string;
  /** 抵当権者のみ: 会社法人番号 */
  corporateNumber?: string;
  /** 抵当権者のみ: 会社名 */
  corporateName?: string;
  /** 抵当権者のみ: 代表者 */
  representative?: string;
  /** 申請人兼代理人・代理人: 連絡先電話番号 */
  tel?: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface NewActorInput {
  role: ActorRole;
  name: string;
  address: string;
  residentVoteCode?: string;
  corporateNumber?: string;
  corporateName?: string;
  representative?: string;
  tel?: string;
}
