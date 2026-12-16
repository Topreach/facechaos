"""Export the current Android catalog and rule values for the iOS design handoff."""
from pathlib import Path
import json
import re
import subprocess

root = Path(__file__).resolve().parents[2]
source = root / "android-app/app/src/main/java/com/facechaos/mobile"
java_home = Path("C:/Program Files/Android/Android Studio/jbr/bin")
out = root / "dist/ios-reference-classes"
out.mkdir(parents=True, exist_ok=True)
helper = out / "ExportIOSReference.java"
helper.write_text('''package com.facechaos.mobile;
public final class ExportIOSReference {
 public static void main(String[] args){
  for(int mode=0;mode<15;mode++)for(int stage=1;stage<=5;stage++){
   MiniGame game=new MiniGame(mode,0,stage);
   System.out.println(mode+","+stage+","+game.goal()+","+game.hearts+","+game.pace()+","+GamePolicy.singleLife(mode)+","+CommercialPolicy.freeGame(mode));
  }
 }
}''', encoding="utf-8")
classes = "AnimalPatterns CommercialPolicy FlagQuiz GameCatalog GamePolicy GameSections MelodyCourse MiniGame RacingGame VoiceCourse".split()
subprocess.run([str(java_home / "javac.exe"), "--release", "17", "-d", str(out), *[str(source / (name + ".java")) for name in classes], str(helper)], check=True)
data = subprocess.check_output([str(java_home / "java.exe"), "-cp", str(out), "com.facechaos.mobile.ExportIOSReference"], text=True)
catalog = source.joinpath("GameCatalog.java").read_text(encoding="utf-8")
entries = re.findall(r'new Entry\((\d+),"([^"]+)","([^"]+)","([^"]+)","([^"]+)",(0x[0-9A-Fa-f]+)\)', catalog)
assert len(entries) == 15
games = []
icons = ["😮", "🏰", "🌸", "☁️", "🎵", "✨", "🍓", "😊", "🚀", "🐶", "🧠", "🪷", "🏎️", "🚙", "🌍"]
for mode, name, controls, description, instructions, color in entries:
    mode = int(mode)
    category = "head" if mode == 13 else "sound" if mode in (3, 4, 8, 9, 11, 12, 14) else "face"
    stages = []
    single_life = planned_free = False
    for row in data.splitlines():
        game_id, stage, goal, lives, pace, fatal, free = row.split(",")
        if int(game_id) == mode:
            single_life, planned_free = fatal == "true", free == "true"
            stages.append({"stage": int(stage), "goal": int(goal), "lives": int(lives), "speed": float(pace)})
    games.append({"id": mode, "name": name, "category": category, "controls": controls, "description": description, "instructions": instructions, "color": "#" + color[-6:], "icon": icons[mode], "singleLife": single_life, "plannedFree": planned_free, "stages": stages})
preview = root / "ios-app/DesignPreview"
reference = {"source": "Android version 68 / 0.21.2", "status": "iOS design reference; native port not implemented", "games": games}
preview.joinpath("catalog.js").write_text("window.FaceChaosCatalog = " + json.dumps(reference, ensure_ascii=False, indent=2) + ";\n", encoding="utf-8")
root.joinpath("ios-app/GameCatalog.reference.json").write_text(json.dumps(reference, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
print("Exported 15 games and 75 stage goals/lives/speeds from current Android rules")
