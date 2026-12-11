# DarkBarrow: shared rules for AI coding agents (Codex, Claude Code)

## What this repo is
`crypt-runners-` holds the **HTML version** of DarkBarrow, a Gauntlet-style four-hero dungeon game:
- `index.html`: the arcade game (one self-contained file, WebGL, no libraries). Live at https://jazzmeister2024.github.io/crypt-runners-/
- `story-preview/`: Story Mode ("The Long Night"), built from `index.html` + `story.js` by `python3 story-preview/build_story.py`. Live at https://jazzmeister2024.github.io/crypt-runners-/story-preview/
- `story-preview/voice/`, `story-preview/music/`: recorded voices and music (ElevenLabs). `story-preview/tools/`: recorders and the voice cast.
- `docs/design/`: the game's story, characters, places, voices, engine notes. `docs/godot/`: the plan for the Godot rebuild.

The HTML version is now the **MVP and reference**. New development happens in the Godot repo `jazzmeister2024/darkbarrow` (see `docs/godot/GODOT_PLAN.md`). Only make small fixes here unless asked.

## Publishing the HTML version
GitHub Pages serves the `gh-pages` branch. Commit to `main`, then copy the changed files onto `gh-pages` and push both. Pushing `main` alone changes nothing live.

## Working together (Codex + Claude Code)
- One branch per task (`claude/<topic>` or `codex/<topic>`), small pull requests into `main`, never push straight to `main` on the Godot repo.
- The other agent reviews each pull request; the owner merges.
- Say in every pull request what was tested and how (and attach a screenshot for anything visible).
- Don't reformat or rename files you aren't changing.
- Keep the game's rules in `docs/godot/GODOT_PLAN.md` ("Rules learned from the HTML version"); they are the owner's standing requirements.

## Style
- Mood: dark, creepy, mysterious, Celtic. Voices old and Celtic/Scottish, never American.
- Plain British English in text the player sees.

## Secrets
Never print or commit API keys (ElevenLabs key lives at `~/Developer/darkbarrow-voice/elevenlabs_key.txt` on the owner's Mac). Deleting ElevenLabs voices is permanent: only delete what the owner names.
