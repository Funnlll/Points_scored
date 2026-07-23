import base64
import json
import os
import sys
from pathlib import Path

import dashscope
from dashscope import MultiModalConversation


PROMPT = """请真实分析这个游戏视频，只依据视频画面和画面内可见字幕，不要根据文件名猜测，不要虚构音频内容。
输出严格 JSON，不要 Markdown。字段：
game（游戏名，无法确定写待核实）
object（角色/英雄/武器/地图/模式）
topic（攻略主题）
title（准确的中文标题，20字以内）
summary（一句话核心结论）
steps（数组，最多4项，每项含 text 和 timestamp，timestamp 必须是能从画面定位的 MM:SS）
conditions（适用条件数组）
exceptions（放弃/不适用条件数组）
difficulty（入门/进阶/高阶）
confidence（高/中/低）
confidence_reason（置信度依据）
visible_text（关键可见字幕数组）
如果视频主要是娱乐、剧情或集锦而非攻略，请在 topic 中如实标记，不要强行生成攻略。"""


def analyze(path: Path) -> dict:
    if path.stat().st_size < 7_500_000:
        payload = base64.b64encode(path.read_bytes()).decode("ascii")
        video_source = f"data:video/mp4;base64,{payload}"
    else:
        normalized = path.resolve().as_posix()
        video_source = f"file://{normalized}"
    messages = [{
        "role": "user",
        "content": [
            {"video": video_source, "fps": 0.5},
            {"text": PROMPT},
        ],
    }]
    response = MultiModalConversation.call(
        api_key=os.environ["DASHSCOPE_API_KEY"],
        model="qwen-vl-max",
        messages=messages,
    )
    if response.status_code != 200:
        raise RuntimeError(f"API error {response.code}: {response.message}")
    text = response.output.choices[0].message.content[0]["text"]
    text = text.strip()
    if text.startswith("```"):
        text = text.split("\n", 1)[1].rsplit("```", 1)[0].strip()
    return json.loads(text)


def main() -> None:
    source = Path(sys.argv[1])
    destination = Path(sys.argv[2])
    destination.parent.mkdir(parents=True, exist_ok=True)
    result = analyze(source)
    destination.write_text(json.dumps(result, ensure_ascii=False, indent=2), encoding="utf-8")
    print(json.dumps(result, ensure_ascii=False))


if __name__ == "__main__":
    main()
