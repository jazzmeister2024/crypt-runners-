# Godot starter files

Copy these into the new `darkbarrow` repo, then copy the assets:

    cp -r story-preview/voice/.  <darkbarrow>/assets/audio/voice/
    cp story-preview/music/*.mp3 <darkbarrow>/assets/audio/music/
    cp story-preview/tools/voices.json <darkbarrow>/data/voice_cast.json

- `project.godot`: Godot 4.7, Forward+, autoloads Game, Voice, Music (Game and Music scripts still to write).
- `scripts/audio/voice_player.gd`: plays a line by `Who|text` key (same key as the HTML version) and hero battle sounds without repeats. Not yet run in Godot.
- `data/heroes.json`: the four heroes.
- `data/dialogue/greaves_arrive.json`: Mother Greaves' first conversation; every line has a recording.
