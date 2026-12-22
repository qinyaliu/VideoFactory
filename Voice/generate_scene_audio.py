import json
from pathlib import Path

import soundfile as sf
from kokoro_onnx import Kokoro

project_root = Path(__file__).resolve().parent.parent

script_file = project_root / "Video" / "src" / "long-video-template.json"
output_folder = project_root / "Video" / "public" / "scenes"

model_folder = project_root / "Voice" / "kokoromodels"

kokoro = Kokoro(
    str(model_folder / "kokoro-v1.0.onnx"),
    str(model_folder / "voices-v1.0.bin"),
)

data = json.loads(script_file.read_text(encoding="utf-8"))
scenes = data["scenes"]

output_folder.mkdir(parents=True, exist_ok=True)

for number, scene in enumerate(scenes, start=1):
    narration = scene["narration"].strip()
    if not narration:
        raise ValueError(f"Scene {number} has no narration.")

    samples, sample_rate = kokoro.create(
        narration,
        voice="af_heart",
        speed=1.0,
        lang="en-us",
    )

    output_file = output_folder / f"scene-{number:02d}.wav"
    sf.write(output_file, samples, sample_rate)

    duration = len(samples) / sample_rate
    print(f"Created {output_file.name} ({duration:.2f} seconds)")

print(f"Created voice clips for {len(scenes)} scenes.")