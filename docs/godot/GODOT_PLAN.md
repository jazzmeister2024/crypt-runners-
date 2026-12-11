# DarkBarrow in Godot: plan (agreed 2026-12-11)

## Decisions so far
- The HTML arcade game and Story Mode stay as they are in this repo (`crypt-runners-`) as the **MVP and reference**. They are not deleted or replaced.
- The Godot version is a **fresh build** in a **new private repo `jazzmeister2024/darkbarrow`** (the user creates it on GitHub). It is a rebuild, not a code translation: use this repo's docs, voices, music and story text, and the live game as the reference for behaviour and feel.
- **Proper 3D meshes**, not models built from code. The user wants to make them **with AI** (see "Models" below).
- Development with **Claude Code and Codex together** on the user's Mac, each on its own branch, reviewing each other's pull requests.
- **Engine:** Godot 4.7.x (4.7.1 was the latest stable on 2026-12-11), GDScript, Forward+ renderer for desktop. A web build can come later.
- **First playable slice:** Hearthvale village, the four heroes, Mother Greaves' first conversation as a voiced cutscene, and one fight at the East Gate.

## What carries over unchanged
| Asset | Where it is now | Notes |
|---|---|---|
| 335 recorded voice lines | `story-preview/voice/*.mp3` + `index.json` | File name = FNV-1a key of `Who|text` (UTF-16), bracketed notes dropped from the name. Keep line text identical or re-record. |
| Hero battle sounds (atk, heavy, hurt, die, yay) | `story-preview/voice/hero/` + `hero.json` | 23 per hero |
| 9 music tracks | `story-preview/music/` | opening, calm_*, battle_* |
| Voice cast and recorder scripts | `story-preview/tools/` | ElevenLabs; run on the Mac |
| Story, characters, places, quests | `docs/design/` | |
| All dialogue text | `story-preview/story.js` (search `S.say(` and `who:`) | Extract to JSON per conversation |

## Rules learned from the HTML version (keep them)
- Mood: dark, creepy, mysterious; dingy low ambient light, never pitch black; mystical Celtic voices, never American.
- Trees always touch the ground; nothing (trees, bushes, buildings) may ever block the view of the player's hero — fade or hide it.
- Buildings are the same size inside and out; walls can only be crossed at doors; unlocked doors always let you in and out; interiors have ceilings.
- Any tree can be felled with an axe; swords cut through bushes/thickets; Elowen (Wood Elf) passes through all forest plants.
- Food and pick-ups are never placed where they can't be reached.
- Conversations are cutscenes: cut to each speaker, frame them clearly with nothing in the way, no walking on the spot, auto-advance when the line ends, skip any time, and return the camera exactly to where the player had it.
- Cutscenes must not look pixelated.
- Music: opening track carries on seamlessly after the intro; calm music by place; battle music crossfades in quickly when a fight starts and back to calm after; on/off and volume in the top bar.
- Weather: clouds roll in before rain/snow and hide the stars and moon.
- Story Mode starts outside; the inn is barred until you've spoken to Mother Greaves.

## Suggested project layout (darkbarrow repo)
```
project.godot
AGENTS.md / CLAUDE.md          shared rules for Codex and Claude Code
assets/audio/voice/            copied from story-preview/voice (index.json, hero.json, mp3s)
assets/audio/music/            copied from story-preview/music
assets/models/heroes/<id>/<id>.glb   AI-made, rigged
assets/models/village/ props/
data/heroes.json               the four heroes (id, name, class, weapon, colour, speed, health, model path)
data/dialogue/<id>.json        one file per conversation: lines [{who, text}], on_end
data/voice_cast.json           copy of story-preview/tools/voices.json
scenes/village/village.tscn
scripts/core/game.gd           autoload: state, hero roster, input actions
scripts/audio/voice_player.gd  autoload: voice lines by key + hero battle sounds
scripts/audio/music_director.gd autoload: calm/battle crossfades, volume, on/off
scripts/heroes/hero.gd         CharacterBody3D, movement, attacks, companion follow
scripts/camera/follow_camera.gd  follow/orbit/zoom, hides anything blocking the hero
scripts/dialogue/dialogue_cutscene.gd  speaker cuts, subtitles, auto-advance, skip, camera restore
scripts/world/                 trees (fell/cut/pass rules), doors, buildings
docs/                          plan, model pipeline, porting notes
tools/                         asset import scripts
```
A starter for some of these is in `docs/godot/starter/` (voice player, project settings, hero list, the Greaves conversation, all checked against the recordings).

## Models with AI
Tools that make textured, rigged 3D models from a text prompt or a picture: **Meshy** (auto-rig in under a minute, large animation library, commercial use on free and paid plans per its site; has an API) and **Tripo** (text/image to 3D, texturing, rigging, animation). Workflow that keeps a consistent look:
1. Agree a style sheet first (palette, proportions, how gritty, poly budget).
2. Make a concept picture per character (front and side) in that style.
3. Image → 3D in Meshy or Tripo; ask for a low-poly / game-ready mesh with PBR textures.
4. Auto-rig as humanoid; apply animations named `Idle, Walk, Run, Attack, Heavy, Hit, Die, Talk` (more later).
5. Export GLB, real-world scale (1 unit = 1 m, heroes about 1.8 m), into `assets/models/...`; check in Godot.
6. Record the prompt, tool, plan and licence for every model in `docs/ASSET_LOG.md` (needed for Steam's AI disclosure).
Characters first: Korrin, Brynja, Aldous, Elowen, Mother Greaves, Old Maren, Captain Hale, skeleton, ghoul, Grave Knight. Then village kit: timber houses with real interiors, palisade, inn, smithy, chapel, Dawnfire tower, trees, bushes, props.

## Testing
Claude Code and Codex run Godot on the Mac: `godot --headless --path . --quit` to import and check scripts, a test scene runner for automated checks, and screenshots via `--write-movie` or a capture script. Each pull request says how it was tested.
