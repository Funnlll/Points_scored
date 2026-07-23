const SYSTEM_PROMPT = `你是“上分待办”的游戏视频分析器。只能依据收到的视频关键帧和可见字幕作答，不得假装理解音频。返回严格 JSON，不要 Markdown。结构：{"game":"游戏名或未知游戏","object":"角色/模式/地图等对象","title":"准确标题","tag":"玩法教学|操作教学|机制攻略|隐藏技巧|剧情集锦|赛事集锦|其他","take":"一句话摘要","difficulty":"入门|进阶|高阶","steps":[{"time":"MM:SS","title":"步骤标题","detail":"具体说明"}],"conditions":["适用条件"],"exceptions":["放弃或调整条件"],"confidence":"高|中|低","confidenceReason":"依据"}。steps 生成 3-5 条；无法确认时明确写未知，不得编造。`;

export async function POST(request: Request) {
  try {
    const apiKey = process.env.DASHSCOPE_API_KEY;
    if (!apiKey) return Response.json({ error: "服务端尚未配置 DASHSCOPE_API_KEY" }, { status: 503 });

    const body = await request.json() as { frames?: string[]; duration?: number; fileName?: string };
    if (!Array.isArray(body.frames) || body.frames.length < 4) {
      return Response.json({ error: "至少需要 4 张有效关键帧" }, { status: 400 });
    }
    if (body.frames.length > 24 || body.frames.some((x) => typeof x !== "string" || !x.startsWith("data:image/jpeg;base64,"))) {
      return Response.json({ error: "关键帧格式或数量不符合要求" }, { status: 400 });
    }

    const endpoint = process.env.DASHSCOPE_BASE_URL ?? "https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions";
    const modelResponse = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({
        model: "qwen-vl-max",
        temperature: 0.1,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: [
            { type: "video", video: body.frames, fps: body.duration ? body.frames.length / body.duration : 1 },
            { type: "text", text: `文件名：${body.fileName ?? "未命名"}；时长约 ${Math.round(body.duration ?? 0)} 秒。请按帧在完整时长中的均匀位置估算步骤时间点。` },
          ] },
        ],
      }),
    });
    const payload = await modelResponse.json() as { choices?: Array<{ message?: { content?: string } }>; message?: string; code?: string; error?: { message?:string; code?:string } };
    if (!modelResponse.ok) return Response.json({ error: payload.error?.message ?? payload.message ?? payload.error?.code ?? payload.code ?? "模型请求失败" }, { status: modelResponse.status });
    const content = payload.choices?.[0]?.message?.content;
    if (!content) return Response.json({ error: "模型没有返回分析结果" }, { status: 502 });
    const cleaned = content.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
    return Response.json(JSON.parse(cleaned));
  } catch (error) {
    const message = error instanceof Error ? error.message : "视频解析失败";
    return Response.json({ error: message }, { status: 500 });
  }
}
