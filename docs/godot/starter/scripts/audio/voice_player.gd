extends Node
## Plays the recorded ElevenLabs voices.
## Each line is found by a key made from "Who|text" (FNV-1a over UTF-16), the same
## key the HTML Story Mode uses, so the same index.json and mp3 files work here.
## A bracketed note in the speaker's name, e.g. "Captain Hale (far off)", is ignored.

signal line_finished

const VOICE_DIR := "res://assets/audio/voice/"

var _index: Dictionary = {}
var _hero_sounds: Dictionary = {}
var _last_hero_sound: Dictionary = {}
var _line_player: AudioStreamPlayer
var _hero_players: Array[AudioStreamPlayer] = []
var _cast: Dictionary = {}


func _ready() -> void:
	_index = _load_json(VOICE_DIR + "index.json")
	_hero_sounds = _load_json(VOICE_DIR + "hero.json")
	_cast = _load_json("res://data/voice_cast.json")
	_line_player = AudioStreamPlayer.new()
	_line_player.bus = "Master"
	add_child(_line_player)
	_line_player.finished.connect(func() -> void: line_finished.emit())
	for i in 4:
		var p := AudioStreamPlayer.new()
		add_child(p)
		_hero_players.append(p)


static func speaker_name(who: String) -> String:
	var i := who.find(" (")
	return who.substr(0, i) if i >= 0 else who


static func key(who: String, text: String) -> String:
	var h: int = 0x811c9dc5
	var data := (who + "|" + text).to_utf16_buffer()
	var i := 0
	while i + 1 < data.size():
		h ^= data[i] | (data[i + 1] << 8)
		h = (h * 0x01000193) & 0xffffffff
		i += 2
	return "%08x" % h


func has_line(who: String, text: String) -> bool:
	return _index.has(key(speaker_name(who), text))


## Plays a line. Returns its length in seconds, or 0.0 if there is no recording.
func play_line(who: String, text: String) -> float:
	var k := key(speaker_name(who), text)
	if not _index.has(k):
		return 0.0
	var stream := load(VOICE_DIR + str(_index[k])) as AudioStream
	if stream == null:
		return 0.0
	_line_player.stream = stream
	_line_player.play()
	return stream.get_length()


func stop_line() -> void:
	_line_player.stop()


func is_speaking() -> bool:
	return _line_player.playing


## Battle sounds: kind is atk, heavy, hurt, die or yay. Never repeats the last pick.
func hero_sound(hero_name: String, kind: String) -> void:
	var set: Dictionary = _hero_sounds.get(hero_name, {})
	var list: Array = set.get(kind, [])
	if list.is_empty():
		return
	var pick: String = list[randi() % list.size()]
	var last_key := hero_name + kind
	if list.size() > 1 and pick == _last_hero_sound.get(last_key, ""):
		pick = list[(list.find(pick) + 1) % list.size()]
	_last_hero_sound[last_key] = pick
	for p in _hero_players:
		if not p.playing:
			p.stream = load(VOICE_DIR + pick)
			p.play()
			return


func _load_json(path: String) -> Dictionary:
	if not FileAccess.file_exists(path):
		push_warning("Missing data file: " + path)
		return {}
	var parsed: Variant = JSON.parse_string(FileAccess.get_file_as_string(path))
	return parsed if parsed is Dictionary else {}
