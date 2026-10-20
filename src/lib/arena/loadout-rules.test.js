import { describe, expect, test } from "bun:test";
import { ALL_WEAPONS, GEAR_IDS, GEAR_PRICE, WEAPON_ROLL_COST, UPGRADE_MAX, RARITY_META, WEAPONS, rollRandomWeapon, upgradeCost, MAX_HOTBAR, ZERO_UPGRADES, maxHp } from "./weapons";
import { composeFieldHotbar, sanitizeGear } from "./loadout-rules";
import { buildWorld, inSafeZone, safeSpawn, DEFAULT_CONFIG, randomLootWeapon } from "./world";

describe("gear store and progression", () => {
  test("all six accessories are excluded from battlefield and crate pools", () => {
    expect(GEAR_IDS).toHaveLength(6);
    for (const id of GEAR_IDS) expect(ALL_WEAPONS).not.toContain(id);
    for (let i = 0; i < 1000; i++) {
      const rng = () => i / 1000;
      expect(GEAR_IDS).not.toContain(rollRandomWeapon(rng));
      expect(GEAR_IDS).not.toContain(randomLootWeapon(rng));
    }
  });
  test("gear quantities retain purchases above 9999 without a storage cap", () => {
    expect(sanitizeGear({ emp: 10000, flashbang: 1000000 })).toEqual({ emp: 10000, flashbang: 1000000 });
    expect(sanitizeGear({ emp: -1, pistol: 10, barricade: Infinity })).toEqual({});
  });
  test("each accessory has its separate kill-point price", () => {
    expect(GEAR_PRICE).toEqual({ heal_beacon: 6, smoke_grenade: 4, emp: 10, flashbang: 6, barricade: 5, energy_shield: 10 });
  });
  test("weapon crates cost 12 and upgrades cost 3, 6, 9", () => {
    expect(WEAPON_ROLL_COST).toBe(12);
    expect([0, 1, 2].map(upgradeCost)).toEqual([3, 6, 9]);
  });
  test("rarity rolls preserve 70%, 22%, 6.5%, 1.5% regardless of catalogue size", () => {
    const counts = { common: 0, rare: 0, epic: 0, legendary: 0 };
    for (let i = 0; i < 10000; i++) {
      let calls = 0;
      const id = rollRandomWeapon(() => calls++ === 0 ? (i + 0.5) / 10000 : 0.5);
      counts[WEAPONS[id].rarity]++;
    }
    expect(counts).toEqual({ common: 7000, rare: 2200, epic: 650, legendary: 150 });
    expect(RARITY_META.legendary.weight).toBe(1.5);
  });
  test("only four weapons are carried and temporary pickups do not alter owned weapons", () => {
    expect(MAX_HOTBAR).toBe(4);
    const base = ["pistol", "shotgun", "sniper", "sword"];
    expect(composeFieldHotbar(base, [null, "nuke", null, null])).toEqual(["pistol", "nuke", "sniper", "sword"]);
    expect(base).toEqual(["pistol", "shotgun", "sniper", "sword"]);
    expect(composeFieldHotbar(base, [null, null, null, null])).toEqual(base);
    expect(composeFieldHotbar([...base, "army"], [])).toHaveLength(4);
  });
  test("health upgrade level five means 175 HP and every spawn is safe", () => {
    expect(UPGRADE_MAX.health).toBe(5);
    expect(maxHp({ ...ZERO_UPGRADES, health: 5 })).toBe(175);
    const world = buildWorld("STORETEST", DEFAULT_CONFIG);
    for (let i = 0; i < 100; i++) {
      const spawn = safeSpawn(world, () => i / 100);
      expect(inSafeZone(world, spawn.x, spawn.y)).toBe(true);
    }
  });
});