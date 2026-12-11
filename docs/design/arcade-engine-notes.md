# DarkBarrow arcade game: design and engine notes (v91)

Summarised from the claude.ai Project doc `claude/crypt-runners-design.md` (2026-12-07). The arcade game is the single file `index.html` at the repo root.

Public website: https://jazzmeister2024.github.io/crypt-runners-/ (GitHub Pages serves `gh-pages`; `main` holds the same files; push to both).

## Engine facts
- One self-contained `index.html`: canvas + WebGL2 (fallback WebGL1), WebAudio, no outside libraries. Every figure, pose and Hero Creator hero is generated in code from primitives; 2D sprites are traced from the same models.
- The main script is wrapped in a block `{ … }` in the first `<script>` after `</main>`. Function names must be unique in the whole file (a second `function x(` silently replaces the first). If the 3D view throws, the game silently falls back to 2D: check console errors.
- Online players (clients) only receive `tiles`.
- Also in the repo: `manifest.webmanifest`, icons, `setup/supabase.sql` (accounts / online).

## Graphics history
v69 walls; v70–72 heroes, monsters, bosses; v73 doors, decor; v74 beasts, pick-ups; v75 texture maps; v76–v79 sculpting, hair, faces, belt gear; v80–v82 performance; v83–v85 hands grip weapons; v86 one smooth skin and cloth; v87 real lights on figures; v88 relaxed poses, cloth/hair physics; v89 soft shadow map; v90 jointed body animation, wounds, war cries; v91 graded joints (no tearing), helpers don't bunch.

## Combat and difficulty
| Setting | Easy | Normal | Hard |
|---|---|---|---|
| Generators | 3+⌊0.75n⌋ (max 7) | 3+⌊0.95n⌋ (max 8) | 3+⌊1.2n⌋ (max 10) |
| Respawn floor | 100 frames | 78 frames | 52 frames |
| Monster damage per level | .55 | .75 | 1 |
| Guardian health × | .8 | 1.05 | 1.5 |
| Guardian damage × | 1 | 1.15 | 1.35 |

All difficulties: monster melee ×1.9, enemy shots ×1.6, monster health ×2.1, at most 95 monsters; hero attack cooldown ×1.6. Heavy attack (90-frame cooldown): axe spin 2×2.4, sword bash 6.5 (knockback 26), arrows 5×3.2, orb 6.5 (× base damage). Hero health 800.

## Heroes and controls
| Slot | Hero | Keys (move · attack · heavy · potion/revive · weapon · dodge) |
|---|---|---|
| P1 | Barbarian | WASD · Space · left Shift · Q · E · C |
| P2 | Shieldmaiden | Arrows · / · M · . · , · right Shift |
| P3 | Wizard | TFGH · R · 7 · Y · 6 · 5 |
| P4 | Wood Elf | IJKL · U · [ · O · ; · ' |

Shared keys: V 3D, N map, B lock on, − and = zoom, Z and X turn camera, Page Up/Down look, P pause, Tab swap heroes, F full screen.
Gamepad: left stick move, A/RB attack, RT heavy, B (or LT) dodge, X potion (hold to revive), Y switch weapon, LB swap hero, View map, L3 2D/3D, Start pause, R3 lock on, d-pad zoom/turn, right stick look.
Touch: stick, Attack, Heavy, Dodge, Potion; tap an enemy to lock on.

## Features list (from v44 onwards)
Accounts, narrator names, weapons, Armoury, Hero Creator, controllers, phone layouts, companions; split screen and "a screen each" windows; lock-on, damage numbers, dodge, free look; fog of war, reviving; animated bosses; Drowned Vaults; heavy attacks, 2D lock-on, save slots; wading/swimming; online play (host + clients).

## Selling the game (discussed 2026-12-04)
Free demo on itch.io early; Steam page early; desktop build near launch; about $10 on Steam; consoles only if it sells. Be honest about AI use in Steam's disclosure. Trademark/domain checks for "DarkBarrow" still to do.

## Ideas for later
More swing key frames, death falls, idle gestures; screen shake; shadows on walls and a graphics settings menu; lava and spells as lights; wolves; breakable barrels, levers; map zoom/legend; mid-level saves; bestiary; second keyboard player.
