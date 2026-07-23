import base64
import json
import sys
from pathlib import Path

from analyze_videos import PROMPT


video_path = Path(sys.argv[1])
output_path = Path(sys.argv[2])
encoded = base64.b64encode(video_path.read_bytes()).decode("ascii")
payload = {
    "model": "qwen-vl-max",
    "input": {
        "messages": [{
            "role": "user",
            "content": [
                {"video": f"data:video/mp4;base64,{encoded}", "fps": 0.5},
                {"text": PROMPT},
            ],
        }]
    },
}
output_path.parent.mkdir(parents=True, exist_ok=True)
output_path.write_text(json.dumps(payload, ensure_ascii=False), encoding="utf-8")
print(output_path.stat().st_size)
