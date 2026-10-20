import { isGearId, MAX_HOTBAR, type GearCounts, type WeaponId } from "./weapons";

export function sanitizeGear(v: unknown): GearCounts {
  const out: GearCounts = {};
  if (v && typeof v === "object") {
    for (const [key, value] of Object.entries(v)) {
      const count = Math.floor(Number(value));
      if (isGearId(key) && Number.isSafeInteger(count) && count > 0) out[key] = count;
    }
  }
  return out;
}

export function composeFieldHotbar(base: WeaponId[], slots: (WeaponId | null)[]): WeaponId[] {
  const out: WeaponId[] = [];
  for (let i = 0; i < MAX_HOTBAR; i++) {
    const weapon = slots[i] ?? base[i];
    if (weapon && !isGearId(weapon) && !out.includes(weapon)) out.push(weapon);
  }
  return out.length ? out : ["pistol"];
}