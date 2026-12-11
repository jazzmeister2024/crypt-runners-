# DarkBarrow Story Mode: The Long Night (design v5)

Copied from the claude.ai Project doc `claude/darkbarrow-story-long-night.md`. Related: `fellowship.md`, `hearthvale-region-brief.md`, `world-map.md`.

Agreed concept (2026-12-08): Story Mode is one of three modes alongside **Arcade/Melee** (the current game) and **DeathMatch** (planned). The Long Night is an open-world quest with one end goal (the Lich-Father's tomb, **the Pit of the Father**), branching routes and several endings.

Changes:
- v2 (2026-12-08): the **Dark Barrow** is now part of the world: the endless underworld beneath Aldermere where all three modes take place; the Lich-Father's tomb at its deepest point is the master barrow, whose mind controls every guardian below.
- v3 (2026-12-08): the Lich-Father's tomb is named **the Pit of the Father** (chosen "for now"). Full Lich-Father profile added (section 3).
- v4 (2026-12-08): **story first, not hordes**: missions, NPCs, puzzles, food, treasure and upgrades; fights are deliberate encounters and set-pieces. **Four fixed heroes** (the fellowship) replace hero creation in Story Mode. **One human leads**; AI heroes are helpers only. Map place names added.
- v5 (2026-12-08): user answers on the fellowship (names and classes approved; Hero Creator stays Arcade/DeathMatch only; heroes always revive). Hearthvale rough playable preview published.

Working docs on claude.ai (private to the user): world map whiteboard https://claude.ai/artifact/Jf9Kie6KeKL9CoGZXi7CfM, Hearthvale region brief https://claude.ai/artifact/6NLKxndK7jn79navEguqhG, The Fellowship https://claude.ai/artifact/FEMBnCmFwdHf81LvvAUbRF (copies of all three are in this folder). Playable preview: https://jazzmeister2024.github.io/crypt-runners-/story-preview/

---

## 1. Pitch
The sun has stopped rising. The dead walk wherever the darkness spreads. A fellowship of four heroes travels a dying kingdom, relighting ancient beacons to hold back the night, then descends into the Dark Barrow itself, down to the Pit of the Father, to face the mind that commands every crypt beneath the world. There are not enough Embers to save every land. What you save, what you sacrifice and what you learn on the way decide how the night ends.

## 2. The Dark Barrow (world lore)
- **What it is:** a vast maze of crypts, tombs and catacombs beneath the whole of Aldermere, far older than the kingdom. Every graveyard, cellar and cave in the land eventually connects to it.
- **The barrow-mouths:** places where the Dark Barrow comes close to the surface; doorways the dead can climb out of.
- **Why the Dawnfires matter:** the Order of the Ember built each Dawnfire directly over a barrow-mouth. The beacon's light seals the doorway beneath it. Every **beacon dungeon is a descent into the Dark Barrow's upper reaches.**
- **The Pit of the Father:** the master barrow at the deepest point, the Lich-Father's tomb. Every lesser barrow, guardian and inhabitant is bound to it and moved by his mind.
- **The Wardens:** each barrow's guardian (Arcade bosses; Story beacon-dungeon bosses) is a **Barrow-Warden** whose will has been replaced by the Lich's. He speaks through them and sees through their eyes. The dead think of themselves as his children.
- **Vael Khor:** the black citadel in the frozen north over the greatest barrow-mouth; its depths lead to the Pit of the Father.

| Mode | Setting |
|---|---|
| **Arcade/Melee** | Delving ever deeper into the Dark Barrow, level by level. Every guardian is one of the Lich-Father's Wardens (light touch of lore only). |
| **Story Mode** | The surface kingdom of Aldermere, its beacon dungeons, and the final descent to the Pit of the Father |
| **DeathMatch** (proposed) | Arenas in the Dark Barrow's halls: the Lich-Father sets the living against each other |

Geography: see `world-map.md`.

## 3. The Lich-Father
**Who he was.** Three hundred years ago, **Aurel Vane** was a priest-knight who discovered the barrow-mouths and designed the **Dawnfires**, beacons that sealed the doorways with captured sunlight. He founded the **Order of the Ember**. The people called him **the Father of the Dawn**.

**The betrayal.** Sunlight alone was not enough; his lieutenants secretly fuelled the beacons with **souls** (prisoners, then the poor, then their own initiates). When Aurel swore to expose them, they murdered him, sealed his body in the deepest tomb of the Dark Barrow, and rewrote history. He is remembered only as "Saint Aurel" on chapel windows.

**What he became.** In the dark he heard every soul the Dawnfires had burned, and they answered him. Over three centuries he bound the Dark Barrow's dead to his will; his tomb became the Pit of the Father. The dead call him **Father**.

**What he wants.** To end the Dawnfires forever by ending the light: he took the sun into his phylactery, the **Black Sun**. He believes endless night is a mercy.

**Personality.** Calm, patient, grieving; speaks gently through his Wardens; persuasive. A monster, and the only one telling the truth.

**Appearance.** Tall and skeletal, in charred Grandmaster's robes with the ember sigil burned black; the Black Sun (dark orb, burning golden corona) hangs inside his ribcage.

**Hidden truth (secret ending):** the soul-burning, Aurel's murder, and the Order's rewritten history.

## 4. The fellowship
Four fixed heroes (full profiles in `fellowship.md`):

| Hero | Class | Homeland | Exploration skills | Personal quest |
|---|---|---|---|---|
| **Korrin Ashmane** | Barbarian (great axe, throwing axes) | Ironspine highlands | Smash walls/gates, lift and throw boulders, intimidate | The Ashmane Barrow: his father Halvard is Ironspine's Warden |
| **Brynja Stormward** | Shieldmaiden (sword and shield, spear) | Saltmere | Guard others, hold doors/push blocks, command militia | The Dark Lighthouse: her sister is Vessa Tide |
| **Aldous Wren** | Wizard (staff, spell tome) | Kingsreach | Light, read Order script, dispel wards, Ember-sense | The Burned Ledger: key to the Ember Truth ending |
| **Elowen Thornwhisper** | Wood Elf ranger (longbow, twin daggers) | Whisperwood | Track, keen sight, lockpick and sneak, speak with beasts and elves | The Blight-Druid: her mentor Caradh |

- **How they meet:** Old Maren sends each an old Ember-keeper summons; they meet at Hearthvale's Lantern Inn on the first night.
- **One human player:** picks a lead hero and makes every decision. AI heroes follow, fight, heal and revive, comment and give opinions, and obey simple orders (follow, wait, guard, use skill). They never make story choices, accept quests, take key items or solve puzzles on their own. The player can switch to another hero at key moments. Companion **trust** rises or falls with the leader's choices.
- **Two to four humans:** one hero each, AI fills the rest; drop-in/drop-out; big story choices go to a vote (host breaks ties); two-skill puzzles become co-op moments.
- **Hero Creator:** Arcade and DeathMatch only.
- **Death:** heroes are always revived in Story Mode.

## 5. Core systems
### 5.1 Story-first play
Most play is travelling, talking, exploring and solving problems; fights punctuate the story. Horde battles are kept for set-pieces (the first night in Hearthvale, the Herald attack, the siege of Vael Khor).
- Main missions, side quests, personal quests (one per hero); NPC conversations (some need a hero's social skill); puzzles needing the right hero's skill or two heroes together; exploration; food (restores health, short buffs); treasure and gold; upgrades; journal (quest log, map notes, bestiary, lore pages).

### 5.2 The Dark Tide (world clock)
- Each region has a **darkness level** 0–3: 0 Lit (safe haven, shops, fast travel), 1 Dusk (patrols at the edges), 2 Night (villages under siege, NPCs flee or die), 3 Fallen (barrow-mouth fully open, towns become undead strongholds, NPCs return as named undead, routes change).
- The Tide advances one step in every unlit region each time the party completes a region's main quest (no real-time timer). Side quests can slow the Tide in a region, not stop it.

### 5.3 Embers and Dawnfires
- One Dawnfire per region at the bottom of its beacon dungeon. Lighting it costs one **Ember** and seals the barrow-mouth.
- Maren gives **4 Embers** at the end of Act I. Six Act II regions, four Embers: two regions will fall unless the party takes a darker path.
- Extra Embers at a cost: **the Witch's Ember** (Fenmoor; curses one hero; the coven allies with the Lich) and **the Soul Ember** (Kingsreach; sacrifice a living NPC; points to the Order's secret).
- The party may choose not to light a beacon it reaches.

### 5.4 The Wardens and the Lich's mind
- Defeating a region's Barrow-Warden severs one thread of the Lich-Father's hold. Fewer severed threads means more Wardens rise again in the finale and the Lich has more phases.
- The Lich speaks through his Wardens; lines change with the party's choices.
- Freed Wardens: some were Order knights; with the archive's lore (Aldous) they can be freed and fight for the party in Act III (e.g. Korrin's father Halvard).

### 5.5 Reputation
Factions: Crown (Kingsreach, Goldfield), Sylvan Court (Whisperwood), Deephold (Ironspine), Free Coast (Saltmere); the Fenmoor coven is a wild card. Reputation decides who fights at the final siege, which shops serve the party, and some ending variants.

### 5.6 Overworld
- Dark sky lit by torches, lanterns, burning villages and the beacons. Undead roam; **grave nests** work like Arcade generators.
- Region chunks connected by roads, rivers, passes and secret routes; fog of war reveals the map.
- Enterable places: villages, towns, the capital, camps, ruins, caves, crypts, keeps.

## 6. Structure
### Act I: Hearthvale (tutorial, ~1–1.5 h)
Detailed in `hearthvale-region-brief.md`. The four heroes arrive, meet at the Lantern Inn, defend the East Gate on the first night, descend the Hearthvale Undercroft (three floors, first Warden the Hollow Keeper, the Lich-Father's first words), relight the Dawnfire, then Maren gives the Ember pouch, explains the Tide, and the North Gate opens.

### Act II: The Kingdom of Aldermere (open world)
Six regions, any order (table in `world-map.md`). Personal quests: Whisperwood (Elowen), Saltmere (Brynja), Ironspine (Korrin), Kingsreach (Aldous).
Order effects: Saltmere left late → Vessa becomes the **Drowned Queen** Warden; Goldfield left late → refugees scattered, the abbey a necropolis; Kingsreach early → the Order's secret learned early.

**Mid-point: The Herald.** After the third region, **the Pale Cantor** attacks. With 3 beacons lit it can be driven off; otherwise it destroys a lit Dawnfire unless the party wins a defence battle.

### Act III: Vael Khor and the Pit of the Father (~2–3 h)
1. The Ashen March north across the Blight Wastes.
2. The Siege of Vael Khor (allies and freed Wardens by reputation).
3. The Descent into the deep Dark Barrow; un-severed Wardens rise again.
4. The Pit of the Father: up to three phases; last phase changes if the party knows the Order's secret.

## 7. Endings
| Ending | How | What happens |
|---|---|---|
| **Full Dawn** | 5–6 regions lit (needs a dark Ember), Lich defeated | The sun returns over an almost whole kingdom; the dark Ember's cost follows the party |
| **Grey Dawn** | 3–4 regions lit, Lich defeated | The sun returns over a scorched remnant |
| **The Broken Sun** | Phylactery shattered without the ritual (forced if fewer than 3 lit) | Every undead burns, and half the world with them |
| **The Night King** | Accept the Lich's offer | A hero takes the Lich's place (possible Arcade unlock) |
| **The Ember Truth** (secret) | Aldous's archive found, Soul Ember refused, the Lich spared | Heroes and Aurel end the Dawnfires together and free the souls |

## 8. Length estimate
Act I 1–1.5 h; Act II 12–18 h; Herald 0.5 h; Act III 2–3 h. One thorough run ~16–23 h; main path ~9–12 h.

Suggested build stages: 1) vertical slice (Hearthvale + Whisperwood + Saltmere + a short Pit ending); 2) Early Access / demo (+ Fenmoor, Goldfield); 3) full release.

## 9. Open questions
- Hand-built overworld vs generated (likely fixed layout with generated detail).
- A companion NPC from Fenmoor or Goldfield: user will decide later.
- Do heroes carry gear between Story and Arcade?
- "The Pit of the Father" is the working name.
- Names to check (trademark): Aldermere, Vael Khor, the Lich-Father, the four heroes, DarkBarrow.
