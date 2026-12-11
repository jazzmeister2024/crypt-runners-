# Story Mode preview (HTML): technical notes (updated 2026-12-11)

Copied from the claude.ai Project doc `claude/darkbarrow-story-preview-notes.md`, plus the work done 2026-12-10/11. This describes the HTML version only; the Godot rebuild does not reuse this code.

Live: https://jazzmeister2024.github.io/crypt-runners-/story-preview/ (`?test` for test mode). The older block-graphics prototype is `story-preview/blocks.html`.

**Publishing:** Pages is built from the **`gh-pages`** branch. After committing to `main`, copy `index.html` and `story-preview/{index.html,story.js,build_story.py}` (plus any new voice/music files) onto a `gh-pages` checkout, commit and push. Pushing `main` alone does not change the live site.

Story Mode runs **on the arcade engine**. Default mood: dark, creepy and mysterious; darkness stays dark but with low ambient light (dingy, not black).

## How it is built
- The story layer is `story-preview/story.js`. `python3 story-preview/build_story.py` (from the repo root) builds `story-preview/index.html` = root `index.html` + engine hooks (exact-string replacements, each must match once) + `story.js`.
- Everything story-only is in `var STORY` (= `S` inside story.js). Debug helpers: `STORY.dbgHeroes()`, `STORY.dbgV3()`, `STORY.dbgHBL()`, `__story.ev("...")`.
- Syntax check: run each `<script>` through `new Function` in node.

## World
- Regions 48×40 tiles (T=16 units), seamless overworld with neighbours built in a sandbox; height levels 0–3; cliffs, slopes, rope bridges, canyons, rivers with waterfalls.
- Hearthvale: houses are real buildings, same size inside and out (`HBL`), doors are the only way through walls (`S.hbHit`), inn door barred until Mother Greaves is spoken to, ceilings inside, door markings in 2D. Dawnfire tower: round keep (`S.TW`), radius 48, rooms tw1–tw3, magical beacon with glow and light.
- Trees must always touch the ground (game rule): kept clear of buildings (`TREE_CLEAR` 26), trunks sunk into the ground and reaching their crowns.
- Anything between the camera and a hero (trees, bushes, forest blocks) is hidden (`S.blocksView`).
- Any tree can be felled with an axe (heavy attack, 3 blows); swords cut through thickets (2 cuts); Elowen walks through all forest plants. Felled trees and cut thickets are saved (`S.flags.cut`).
- Weather every ~2–4 min: clouds roll in first and hide stars/moon, then drizzle/rain/storm/mist/snow; snow settles and slows you.
- Food is never placed where it can't be reached (`S.itemFix`).

## Cutscenes and camera
- Opening: Begin starts the mystical opening track and narrator; shots of the village, graveyard, tower and each hero (`S.playIntro`); skip any time; music continues seamlessly.
- Conversations are cutscenes: the camera cuts to each speaker (`S.dlgCamTick`, `S.clearYaw` picks an angle with nothing in the way), lines auto-advance when the recording ends, Escape skips, and the camera returns to exactly where it was.
- Close-ups are framed wider (zoom .46) with finer textures (`uTexD`) to avoid pixelation.

## Music and voices
See `voices-and-music.md`.

## Known open issues
- Dungeon wall textures looked "strange" in one screenshot (location never confirmed).
- Slow motion for characters genuinely walking in cutscenes: not done.
- In the woods, Korrin sometimes shows a hidden-hero outline with nothing in front of him (not caused by trees).
- The user asked whether each player's camera could hide things behind it only for that player (split-screen question): unanswered.
