import json
import re
from pathlib import Path

import soundfile as sf
from kokoro_onnx import Kokoro

project_root = Path(__file__).resolve().parent.parent.parent
video_folder = project_root / "Video"

plan_file = video_folder / "src" / "preview-plan.json"
audio_folder = video_folder / "public" / "preview-audio"
durations_file = video_folder / "src" / "preview-audio-durations.json"

model_folder = project_root / "Voice" / "kokoromodels"

if not plan_file.exists():
    raise FileNotFoundError(
        f"Preview plan not found: {plan_file}\n"
        "The workflow page will create it when you submit an approved plan."
    )

plan = json.loads(plan_file.read_text(encoding="utf-8"))
audio_folder.mkdir(parents=True, exist_ok=True)

kokoro = Kokoro(
    str(model_folder / "kokoro-v1.0.onnx"),
    str(model_folder / "voices-v1.0.bin"),
)

durations = {}

for scene in plan["scenes"]:
    for beat in scene["beats"]:
        beat_id = beat["id"]
        narration = beat["narration"].strip()

        if not narration:
            raise ValueError(f"Beat {beat_id} has no narration.")

        safe_id = re.sub(r"[^A-Za-z0-9_-]", "-", beat_id)
        samples, sample_rate = kokoro.create(
            narration,
            voice="af_heart",
            speed=1.0,
            lang="en-us",
        )

        output_file = audio_folder / f"{safe_id}.wav"
        sf.write(output_file, samples, sample_rate)

        duration = len(samples) / sample_rate
        durations[beat_id] = duration
        print(f"Created {safe_id}.wav ({duration:.2f} seconds)")

durations_file.write_text(
    json.dumps(durations, indent=2),
    encoding="utf-8",
)
print(f"Saved timings for {len(durations)} sentence clips.")