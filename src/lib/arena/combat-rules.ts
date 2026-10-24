import { WEAPONS, type WeaponId } from "./weapons";

export type Magazine = { rounds: number; reloadUntil: number };
export function reloadSpec(id: WeaponId) {
  const w = WEAPONS[id];
  if (w.melee || w.gear || w.placeable || w.summon || w.speed <= 0) return null;
  if (w.cooldown <= 0.12) return { capacity: 30, seconds: 2.4 };
  if (w.cooldown <= 0.3) return { capacity: 12, seconds: 1.6 };
  if (w.cooldown <= 0.8) return { capacity: 8, seconds: 2 };
  return { capacity: 3, seconds: 2.8 };
}

export function refreshMagazine(id: WeaponId, state: Magazine | undefined, now: number): Magazine | null {
  const spec = reloadSpec(id);
  if (!spec) return null;
  if (!state || (state.reloadUntil > 0 && now >= state.reloadUntil)) return { rounds: spec.capacity, reloadUntil: 0 };
  return state;
}

/** One round per attack, not per pellet; reloading continues while switched away. */
export function consumeRound(id: WeaponId, state: Magazine | undefined, now: number, reloadMultiplier = 1) {
  const spec = reloadSpec(id);
  const current = refreshMagazine(id, state, now);
  if (!spec || !current) return { fired: true, state: current };
  if (current.reloadUntil > now || current.rounds <= 0) return { fired: false, state: current };
  const rounds = current.rounds - 1;
  return { fired: true, state: { rounds, reloadUntil: rounds === 0 ? now + spec.seconds * 1000 * reloadMultiplier : 0 } };
}

export const TURRET_RANGE = 560;
export function turretCanFire(now: number, armed: number, nextShot: number, distance: number, visible: boolean, protectedTarget: boolean) {
  return now >= armed && now >= nextShot && distance <= TURRET_RANGE && visible && !protectedTarget;
}