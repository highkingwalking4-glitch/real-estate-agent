import { z } from "zod";

export const rightHolderSchema = z.object({
  id: z.string(),
  name: z.string().min(1, "権利者の氏名を入力してください。"),
  address: z.string().min(1, "権利者の住所を入力してください。"),
  residentVoteCode: z.string().optional(),
});

export const obligorSchema = z.object({
  id: z.string(),
  name: z.string().min(1, "義務者の氏名を入力してください。"),
  address: z.string().min(1, "義務者の住所を入力してください。"),
});

export const debtorSchema = z.object({
  id: z.string(),
  name: z.string().min(1, "債務者の氏名を入力してください。"),
  address: z.string().min(1, "債務者の住所を入力してください。"),
});

export const mortgageeSchema = z.object({
  id: z.string(),
  corporateNumber: z.string().optional(),
  address: z.string().min(1, "抵当権者の住所を入力してください。"),
  corporateName: z.string().min(1, "抵当権者の名称を入力してください。"),
  representative: z.string().optional(),
});

export const mortgagorSchema = z.object({
  id: z.string(),
  name: z.string().min(1, "抵当権設定者の氏名を入力してください。"),
  address: z.string().min(1, "抵当権設定者の住所を入力してください。"),
});

export const landSchema = z.object({
  id: z.string(),
  location: z.string().min(1, "所在を入力してください。"),
  groundNumber: z.string().min(1, "地番を入力してください。"),
  groundCategory: z.string().min(1, "地目を入力してください。"),
  area: z.number().positive("地積は正の数値で入力してください。"),
});

export const buildingSchema = z.object({
  id: z.string(),
  location: z.string().min(1, "所在を入力してください。"),
  houseNumber: z.string().min(1, "家屋番号を入力してください。"),
  types: z.string().min(1, "種類を入力してください。"),
  structure: z.string().min(1, "構造を入力してください。"),
  floorArea: z.number().positive("床面積は正の数値で入力してください。"),
});
