import { describe, it, expect, beforeEach } from "vitest";
import { resetDbForTests } from "@/lib/storage/db";
import { caseService, caseRepository, registrationRepository, actorRepository } from "@/lib/storage";

describe("caseService (IndexedDB, fake-indexeddb)", () => {
  beforeEach(() => {
    resetDbForTests();
  });

  it("案件を新規作成すると事件情報と登記情報の両方が保存される", async () => {
    const { case: created, registration } = await caseService.create({
      caseNumber: "0000000099",
      caseName: "テスト事件",
      registrationType: "sale",
      customerName: "テスト太郎",
      settlementDate: "2026/03/20",
    });

    const fetched = await caseRepository.get(created.id);
    expect(fetched?.caseName).toBe("テスト事件");
    expect(fetched?.status).toBe(0);

    const regs = await registrationRepository.listByCase(created.id);
    expect(regs).toHaveLength(1);
    expect(regs[0].id).toBe(registration.id);
  });

  it("案件を削除すると関連データもすべて削除される(カスケード削除)", async () => {
    const { case: created } = await caseService.create({
      caseNumber: "0000000098",
      caseName: "削除テスト",
      registrationType: "sale",
      customerName: "テスト太郎",
      settlementDate: "2026/03/20",
    });
    await actorRepository.put({
      id: "actor-1",
      caseId: created.id,
      role: "obligor",
      name: "山田太郎",
      address: "東京都",
      createdAt: "2026-01-01",
      updatedAt: "2026-01-01",
    });

    await caseService.remove(created.id);

    expect(await caseRepository.get(created.id)).toBeUndefined();
    expect(await registrationRepository.listByCase(created.id)).toHaveLength(0);
    expect(await actorRepository.listByCase(created.id)).toHaveLength(0);
  });

  it("案件を複製すると当事者・不動産情報が新しい案件IDでコピーされる", async () => {
    const { case: created } = await caseService.create({
      caseNumber: "0000000097",
      caseName: "複製元",
      registrationType: "sale",
      customerName: "テスト太郎",
      settlementDate: "2026/03/20",
    });
    await actorRepository.put({
      id: "actor-2",
      caseId: created.id,
      role: "obligor",
      name: "山田太郎",
      address: "東京都",
      createdAt: "2026-01-01",
      updatedAt: "2026-01-01",
    });

    const duplicated = await caseService.duplicate(created.id);
    expect(duplicated.id).not.toBe(created.id);
    expect(duplicated.caseName).toContain("複製");

    const duplicatedActors = await actorRepository.listByCase(duplicated.id);
    expect(duplicatedActors).toHaveLength(1);
    expect(duplicatedActors[0].id).not.toBe("actor-2");
    expect(duplicatedActors[0].name).toBe("山田太郎");
  });
});
