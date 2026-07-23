import { currentUser } from "../../../lib/auth";
import { getPool } from "../../../lib/db";

const validDevice = (value: string | null) => !!value && /^[a-zA-Z0-9:_-]{8,100}$/.test(value);

export async function GET(request: Request) {
  try {
    const user = await currentUser(request);
    const deviceId = request.headers.get("x-device-id");
    if (!user && !validDevice(deviceId)) return Response.json({ error: "缺少有效的设备身份" }, { status: 400 });
    const result = user
      ? await getPool().query<{ task_data: unknown }>("SELECT task_data FROM practice_tasks WHERE user_id=$1 ORDER BY saved_at DESC LIMIT 100", [user.id])
      : await getPool().query<{ task_data: unknown }>("SELECT task_data FROM practice_tasks WHERE device_id=$1 AND user_id IS NULL ORDER BY saved_at DESC LIMIT 100", [deviceId]);
    return Response.json({ tasks: result.rows.map((row) => row.task_data) });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "读取任务失败" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await currentUser(request);
    const deviceId = request.headers.get("x-device-id");
    if (!validDevice(deviceId)) return Response.json({ error: "缺少有效的设备身份" }, { status: 400 });
    const task = await request.json() as Record<string, unknown>;
    if (typeof task.id !== "string" || typeof task.videoKey !== "string" || typeof task.title !== "string") return Response.json({ error: "任务字段不完整" }, { status: 400 });
    await getPool().query(`INSERT INTO practice_tasks(id,device_id,user_id,video_key,title,game,tag,status,saved_at,task_data)
      VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10::jsonb)
      ON CONFLICT(id) DO UPDATE SET user_id=COALESCE(EXCLUDED.user_id,practice_tasks.user_id),status=EXCLUDED.status,task_data=EXCLUDED.task_data`,
      [task.id, deviceId, user?.id ?? null, task.videoKey, task.title, task.game, task.tag, task.status, task.savedAt, JSON.stringify(task)]);
    return Response.json({ ok: true });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "保存任务失败" }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const user = await currentUser(request);
    const deviceId = request.headers.get("x-device-id");
    if (!user && !validDevice(deviceId)) return Response.json({ error: "缺少有效的设备身份" }, { status: 400 });
    const { id, status } = await request.json() as { id?: string; status?: string };
    if (!id || !["待实践", "做到了", "没做到", "这局不适合"].includes(status ?? "")) return Response.json({ error: "反馈参数无效" }, { status: 400 });
    if (user) await getPool().query("UPDATE practice_tasks SET status=$1,task_data=jsonb_set(task_data,'{status}',to_jsonb($1::text)) WHERE id=$2 AND user_id=$3", [status, id, user.id]);
    else await getPool().query("UPDATE practice_tasks SET status=$1,task_data=jsonb_set(task_data,'{status}',to_jsonb($1::text)) WHERE id=$2 AND device_id=$3 AND user_id IS NULL", [status, id, deviceId]);
    return Response.json({ ok: true });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "更新任务失败" }, { status: 500 });
  }
}
