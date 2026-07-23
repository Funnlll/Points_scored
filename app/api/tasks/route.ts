import { currentUser } from "../../../lib/auth";
import { getPool } from "../../../lib/db";

const validDevice = (value: string | null) => !!value && /^[a-zA-Z0-9:_-]{8,100}$/.test(value);

export async function GET(request: Request) {
  try {
    const user = await currentUser(request);
    if (!user) return Response.json({ error: "请先登录" }, { status: 401 });
    const result = await getPool().query<{ task_data: unknown }>(
      "SELECT task_data FROM practice_tasks WHERE user_id=$1 ORDER BY saved_at DESC LIMIT 100",
      [user.id],
    );
    return Response.json({ tasks: result.rows.map((row) => row.task_data) });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "读取任务失败" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await currentUser(request);
    const deviceId = request.headers.get("x-device-id");
    if (!user) return Response.json({ error: "请先登录" }, { status: 401 });
    if (!validDevice(deviceId)) return Response.json({ error: "缺少有效的设备身份" }, { status: 400 });
    const task = await request.json() as Record<string, unknown>;
    if (typeof task.id !== "string" || typeof task.videoKey !== "string" || typeof task.title !== "string") return Response.json({ error: "任务字段不完整" }, { status: 400 });
    const result = await getPool().query(`INSERT INTO practice_tasks(id,device_id,user_id,video_key,title,game,tag,status,saved_at,task_data)
      VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10::jsonb)
      ON CONFLICT(id) DO UPDATE SET status=EXCLUDED.status,task_data=EXCLUDED.task_data
      WHERE practice_tasks.user_id=EXCLUDED.user_id
      RETURNING id`,
      [task.id, deviceId, user.id, task.videoKey, task.title, task.game, task.tag, task.status, task.savedAt, JSON.stringify(task)]);
    if (!result.rowCount) return Response.json({ error: "任务已属于其他账号" }, { status: 409 });
    return Response.json({ ok: true });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "保存任务失败" }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const user = await currentUser(request);
    if (!user) return Response.json({ error: "请先登录" }, { status: 401 });
    const { id, status } = await request.json() as { id?: string; status?: string };
    if (!id || !["待实践", "做到了", "没做到", "这局不适合"].includes(status ?? "")) return Response.json({ error: "反馈参数无效" }, { status: 400 });
    const result = await getPool().query("UPDATE practice_tasks SET status=$1,task_data=jsonb_set(task_data,'{status}',to_jsonb($1::text)) WHERE id=$2 AND user_id=$3 RETURNING id", [status, id, user.id]);
    if (!result.rowCount) return Response.json({ error: "任务不存在或不属于当前账号" }, { status: 404 });
    return Response.json({ ok: true });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "更新任务失败" }, { status: 500 });
  }
}
