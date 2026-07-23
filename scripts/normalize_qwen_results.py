import json
from pathlib import Path


analysis_dir = Path("analysis")
for index in range(1, 7):
    raw = json.loads((analysis_dir / f"raw-video-{index}.json").read_text(encoding="utf-8"))
    text = raw["output"]["choices"][0]["message"]["content"][0]["text"].strip()
    if text.startswith("```"):
        text = text.split("\n", 1)[1].rsplit("```", 1)[0].strip()
    data = json.loads(text)
    (analysis_dir / f"video-{index}.json").write_text(
        json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    print(index, data.get("game"), data.get("title"), data.get("confidence"))
