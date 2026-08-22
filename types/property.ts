import type { Timestamp } from "./common";

export type PropertyKind = "land" | "building" | "site_right" | "exclusive_section";

interface PropertyCommon {
  id: string;
  caseId: string;
  kind: PropertyKind;
  realEstateNumber?: string;
  location: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

/** t_registration_land (TB_508) */
export interface LandProperty extends PropertyCommon {
  kind: "land";
  groundNumber: string; // 地番
  groundCategory: string; // 地目
  area: number; // 地積(㎡)
}

/** t_registration_buildings (TB_509) */
export interface BuildingProperty extends PropertyCommon {
  kind: "building";
  houseNumber: string; // 家屋番号
  types: string; // 種類
  structure: string; // 構造
  floorArea: number; // 床面積(㎡)
}

/**
 * t_registration_specialist (TB_510)。
 * 設計書上はBuildingPropertyと同一カラム構成だったが、SC0501画面設計書の表示項目
 * (符号・所在及び地番・地目・地積・敷地権の種類・敷地権の割合)を正として型を拡張している。
 * docs/open-questions.md #4 参照。
 */
export interface SiteRightProperty extends PropertyCommon {
  kind: "site_right";
  symbol: string; // 符号
  groundNumber: string; // 所在及び地番
  groundCategory: string; // 地目
  area: number; // 地積(㎡)
  siteRightType: string; // 敷地権の種類
  siteRightRatio: string; // 敷地権の割合 (例: "10000分の1234")
}

/** t_registration_exclusive (TB_108)。区分建物の専有部分。抵当権設定時のみ使用。 */
export interface ExclusiveSectionProperty extends PropertyCommon {
  kind: "exclusive_section";
  houseNumber: string;
  buildingName: string; // 建物の名称
  types: string;
  structure: string;
  floorArea: number;
}

export type Property = LandProperty | BuildingProperty | SiteRightProperty | ExclusiveSectionProperty;
