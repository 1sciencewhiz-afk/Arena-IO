# Architecture rules
- Keep gear validation and temporary hotbar composition in browser-safe arena rule helpers so persistence and gameplay share testable rules.
- Roll rarity before choosing a weapon so rarity probabilities stay stable as the weapon catalogue grows.
- Serialize loadout saves and surface failures; never silently discard purchase or consumption updates.
- Use Bun's built-in test runner for arena rule tests; no additional test dependency is needed.
- Keep magazine timing and turret firing eligibility in browser-safe combat rules so the match loop and tests share the same decisions.
- Keep edge color effects in shared CSS tokens on a pointer-transparent layer with reduced-motion fallbacks so controls and canvas remain unaffected.
