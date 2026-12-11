# DarkBarrow voices and music with ElevenLabs (updated 2026-12-11)

Copied from the claude.ai Project doc `claude/darkbarrow-voices-todo.md`.

All Story Mode lines are recorded with a Celtic cast and live on main and gh-pages (`story-preview/voice/*.mp3` + `voice/index.json`, 335 lines incl. arcade announcer pieces). The user wants every voice old, Celtic/Scottish and mystical, not American; the game should stay dingy and atmospheric.

## Cast (story-preview/tools/voices.json, fields `eleven` + `eleven_name`)
- Narrator: Myrrdin (library, oR4uRy4fHDUGGISL0Rev), speed 0.9, style 0.5, `reverb: true` (soft hall reverb via reverb_ir.wav + reverb_filter.txt)
- Mother Greaves: designed preview, not a saved voice; her two lines (3f9c0dd6, a38264ef) were cut from a design sample and placed by hand; `eleven` is empty so the recorder leaves them alone
- Old Maren: Beatrice (library, kkPJzQOWz2Oz9cUaEaQd), the closest old woman available. The user said to forget a custom Maren voice for now (account is over its custom-voice limit: 15 of 10).
- The Lich-Father: Caleb with `fx: lich` (pitched down, undertone, long dark reverb; tools/fx_lich_filter.txt + fx_lich_ir.wav)
- User's own voices: Korrin = Cei 2, Captain Hale = Hunter, Joss Tanner = Bedwyr, Aldous = brigham, Brother Osric = Flameheart, The Hollow Keeper = Satan
- Kept: Brann Coldhand = Paul
- Library: Wenna Alba Mac, Brynja Isla Skye, Elowen Hannah, Hilde Tanner Clare, Sister Ada Maeve, Tamsin Louisamay

## How voice files are found
Each line's file name comes from a key: FNV-1a over the UTF-16 code units of `Who|text` (see `story-preview/tools/make_voices.py` `key()` and `S.vkey` in `story.js`). A bracketed note in the speaker's name, e.g. `Captain Hale (far off)`, is dropped before keying. Change a line's text and it needs re-recording.

## Also done
- Story Mode never uses the browser voice: unrecorded lines stay silent. Objectives are spoken without their running count (S.objSay) and all are recorded.
- Arcade game (root index.html) uses the narrator recordings (ARCN) and the hero battle sounds (heroRec).
- All lines levelled to -18 LUFS (the recorder does this automatically).
- Hero battle sounds: tools/make_hero_sounds.py, 23 per hero (atk, heavy, hurt, die, yay) with eleven_v3; voice/hero.json.
- Music (ElevenLabs Music API): story-preview/music/ opening (take 1), calm_village/wilds/crypt/dawnfire/haunted, battle_clash/undead/boss (battle levelled -17 LUFS, others -21). Opening plays from Begin and carries on; calm tracks by place; battle swells in quickly (about 0.45 s) when foes are within 240 units and eases back to calm after. Music on/off + volume in the top bar.

## How to run the recorders
The ElevenLabs key is on the user's Mac at `~/Developer/darkbarrow-voice/elevenlabs_key.txt`. Read it into `ELEVENLABS_API_KEY` without printing it, and never commit it. The account is paid (30k credits bought 2026-12-10).
Deleting ElevenLabs voices is permanent: only delete what the user names.
