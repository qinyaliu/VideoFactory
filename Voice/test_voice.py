import json
from pathlib import Path

import soundfile as sf
from kokoro_onnx import Kokoro

project_root = Path(__file__).resolve().parent.parent

data_file = project_root / "Video" / "src" / "video-data.json"
model_folder = project_root / "Voice" / "kokoromodels"
output_file = project_root / "Video" / "public" / "narration.wav"

data = json.loads(data_file.read_text(encoding="utf-8"))

kokoro = Kokoro(
    str(model_folder / "kokoro-v1.0.onnx"),
    str(model_folder / "voices-v1.0.bin"),
)

samples, sample_rate = kokoro.create(
    data["narration"],
    voice="af_sarah",
    speed=1.0,
    lang="en-us",
)

output_file.parent.mkdir(parents=True, exist_ok=True)
sf.write(output_file, samples, sample_rate)

print(f"Created narration.wav for: {data['title']}")
