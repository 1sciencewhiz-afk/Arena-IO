import { expect, test } from "bun:test";
import { consumeRound, refreshMagazine, reloadSpec, turretCanFire } from "./combat-rules";

test("ranged magazines empty, block shots during reload, then refill", () => {
  let state;
  for (let i = 0; i < 12; i++) {
    const shot = consumeRound("pistol", state, 1000);
    expect(shot.fired).toBe(true);
    state = shot.state;
  }
  expect(state).toEqual({ rounds: 0, reloadUntil: 2600 });
  expect(consumeRound("pistol", state, 2599).fired).toBe(false);
  expect(consumeRound("pistol", state, 2600).state.rounds).toBe(11);
});
test("shotguns use one round per volley; switching does not cancel reloading", () => {
  const state = consumeRound("shotgun", { rounds: 1, reloadUntil: 0 }, 1000).state;
  expect(state.rounds).toBe(0);
  expect(refreshMagazine("shotgun", state, 2999).rounds).toBe(0);
  expect(refreshMagazine("shotgun", state, 3000).rounds).toBe(8);
});
test("fire rate upgrades shorten reloads; melee, gear, summons and deployables have no magazines", () => {
  expect(consumeRound("sniper", { rounds: 1, reloadUntil: 0 }, 1000, 0.5).state.reloadUntil).toBe(2400);
  for (const id of ["sword", "emp", "army", "mine", "turret"]) expect(reloadSpec(id)).toBeNull();
});
test("turrets fire only once armed, in range, with clear sight and outside safe zones", () => {
  expect(turretCanFire(700, 700, 0, 560, true, false)).toBe(true);
  expect(turretCanFire(699, 700, 0, 100, true, false)).toBe(false);
  expect(turretCanFire(700, 700, 701, 100, true, false)).toBe(false);
  expect(turretCanFire(700, 700, 0, 561, true, false)).toBe(false);
  expect(turretCanFire(700, 700, 0, 100, false, false)).toBe(false);
  expect(turretCanFire(700, 700, 0, 100, true, true)).toBe(false);
});