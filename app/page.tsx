"use client";

import { useEffect, useRef, useState } from "react";

type View = "feed" | "profile" | "task";
type AnalysisResult = { game:string; object:string; title:string; tag:string; take:string; difficulty:string; steps:Array<{time:string;title:string;detail:string}>; conditions:string[]; exceptions:string[]; confidence:string; confidenceReason:string };
type PracticeTask = { id:string; videoKey:string; title:string; game:string; tag:string; status:"待实践"|"做到了"|"没做到"|"这局不适合"; savedAt:number; videoIndex?:number; sourceTitle?:string; difficulty?:string; isCollection?:boolean; trigger?:string; execution?:string; abort?:string; success?:string; evidence?:string[] };
type AuthUser = { id:string; phone:string; nickname:string; avatar:string|null };

async function extractVideoFrames(input: File|string, count = 12): Promise<{ frames:string[]; duration:number }> {
  const local = input instanceof File;
  const source = local ? URL.createObjectURL(input) : input;
  const media = document.createElement("video");
  media.muted = true; media.preload = "auto"; media.src = source;
  await new Promise<void>((resolve, reject) => { media.onloadedmetadata = () => resolve(); media.onerror = () => reject(new Error("无法读取视频文件")); });
  const duration = Number.isFinite(media.duration) ? media.duration : 0;
  if (duration < 2) { if(local)URL.revokeObjectURL(source); throw new Error("视频至少需要 2 秒"); }
  const canvas = document.createElement("canvas");
  const scale = Math.min(1, 480 / Math.max(media.videoWidth, media.videoHeight));
  canvas.width = Math.max(1, Math.round(media.videoWidth * scale)); canvas.height = Math.max(1, Math.round(media.videoHeight * scale));
  const ctx = canvas.getContext("2d"); if (!ctx) throw new Error("浏览器无法提取关键帧");
  const frames:string[] = [];
  for (let i=0;i<count;i++) {
    media.currentTime = Math.min(duration - .05, (duration * i) / Math.max(1, count - 1));
    await new Promise<void>((resolve, reject) => { const timer=setTimeout(()=>reject(new Error("关键帧提取超时")),8000); media.onseeked=()=>{clearTimeout(timer);resolve()}; });
    ctx.drawImage(media,0,0,canvas.width,canvas.height); frames.push(canvas.toDataURL("image/jpeg",.68));
  }
  if(local)URL.revokeObjectURL(source); return { frames, duration };
}

const videos = [
  { id: 1, src: "/demo-videos/demo-1.mp4", game: "王者荣耀", object: "六耳猕猴 / 老夫子 / 对抗路", author: "示例视频 01", title: "六耳猕猴对抗路实战教学", tag: "玩法教学", accent: "#18d9cf", likes: "2.8万", take: "视频详细讲解了六耳猕猴在对抗路的技能连招、铭文出装及对线技巧。", time: "00:00", difficulty: "进阶", steps: [{time:"00:00",title:"掌握一技能秒杀机制",detail:"理解高爆发窗口与起手时机"},{time:"00:15",title:"二级完成技能组合",detail:"利用连招争取对线击杀"},{time:"00:30",title:"对线老夫子时反打",detail:"用技能规避控制并寻找反打窗口"},{time:"01:20",title:"配置铭文与出装",detail:"强化中期切后排能力"}], conditions:["对抗路对线环境","以六耳猕猴为主力英雄","面对高爆发或控制型英雄"], exceptions:["远程消耗型英雄对线时需调整打法","不适用于团队辅助定位"], confidenceReason:"具体操作演示、连招、铭文和出装信息完整，且有可见字幕辅助。" },
  { id: 2, src: "/demo-videos/demo-2.mp4", game: "洛克王国", object: "精灵 / 地图 / 炼金壶", author: "示例视频 02", title: "洛克王国超实用隐藏技巧", tag: "隐藏技巧", accent: "#ff4c66", likes: "1.6万", take: "视频展示了拍照、地图点亮、护盾触发、精灵信息查看、恢复道具使用与快速采集等隐藏技巧。", time: "00:16", difficulty: "入门", steps: [{time:"00:16",title:"从结束界面打开相机",detail:"点击相机图标回看游戏画面"},{time:"00:23",title:"靠近炼金壶点亮地图",detail:"跑图时触发地图自动点亮"},{time:"00:30",title:"用星灵之泪触发护盾增益",detail:"击打高级护盾获得对应效果"},{time:"00:45",title:"查看精灵完整资料",detail:"从分享卡牌查看编号、描述、初遇时间和性格"}], conditions:["已登录《洛克王国》","已完成基础任务并解锁对应功能"], exceptions:["部分技巧可能随版本更新失效","新手需先熟悉基础操作"], confidenceReason:"多个界面操作和可见字幕可相互验证。" },
  { id: 3, src: "/demo-videos/demo-3.mp4", game: "云顶之弈", object: "S16 / 海克斯典籍 / 羁绊", author: "示例视频 03", title: "S16 海克斯典籍全新玩法解析", tag: "机制攻略", accent: "#6da8ff", likes: "9,430", take: "视频介绍了 S16 海克斯典籍模式中各羁绊的激活条件与效果，以及科技钥匙、秩序钥匙等关键机制。", time: "00:05", difficulty: "进阶", steps: [{time:"00:05",title:"理解约德尔人的两种钥匙",detail:"区分秩序钥匙与科技钥匙的属性加成"},{time:"00:29",title:"激活比尔吉沃特羁绊",detail:"利用金币奖励与英雄召唤机制"},{time:"01:03",title:"解锁班德尔城增益",detail:"同时登场三个三星约德尔人"},{time:"01:28",title:"比较其他地区羁绊",detail:"按阵容选择诺克萨斯、弗雷尔卓德或暗影岛等效果"}], conditions:["S16 海克斯典籍模式","已完成特定任务并取得羁绊钥匙","熟悉云顶之弈基础机制"], exceptions:["不适用于其他模式或版本","开发版本内容以上线实装为准"], confidenceReason:"羁绊名称、激活条件和界面信息在画面中连续出现。" },
  { id: 4, src: "/demo-videos/demo-4.mp4", game: "王者荣耀", object: "曜 / 连招 / 出装", author: "示例视频 04", title: "曜实战连招与操作详解", tag: "操作教学", accent: "#f5c451", likes: "7,821", take: "视频通过实战演示和字幕讲解，解析了曜的技能机制、连招技巧、操作设置和不同出装流派。", time: "00:00", difficulty: "进阶", steps: [{time:"00:00",title:"理解曜的被动机制",detail:"观察双剑机制在战斗中的应用"},{time:"02:15",title:"练习 12A 消耗连招",detail:"同时用 3A 应对近身威胁"},{time:"03:15",title:"优化操作设置",detail:"调整优先攻击目标和自动追击距离"},{time:"03:36",title:"按阵容选择出装",detail:"在暴击流与冰脉流之间做选择"}], conditions:["正在使用曜","已熟悉英雄基础技能","希望提升操作细节"], exceptions:["完全不了解曜的新手应先学习基础技能","其他英雄不可直接照搬连招"], confidenceReason:"实战画面、设置界面和可见字幕能对应关键结论。" },
  { id: 5, src: "/demo-videos/demo-5.mp4", game: "三角洲行动", object: "潜行 / 武器 / 地图", author: "示例视频 05", title: "战术潜行与心理博弈", tag: "剧情集锦", accent: "#a986ff", likes: "1.2万", take: "玩家通过伪装与心理战术完成潜行任务，并在保险库区域清理敌人。该视频偏娱乐集锦，并非完整教学。", time: "00:05", difficulty: "进阶", steps: [{time:"00:05",title:"利用声音误导敌人",detail:"转移对方注意力，为潜行创造空间"},{time:"00:37",title:"从高处发起突袭",detail:"利用地形快速接近目标"},{time:"01:12",title:"远程处理关键目标",detail:"使用狙击枪完成击杀"},{time:"02:08",title:"进入保险库清理残敌",detail:"推进前再次确认区域风险"}], conditions:["团队配合稳定","具备潜行与伪装技巧","熟悉地图布局"], exceptions:["敌人警觉性过高","队友已经暴露位置","现场干扰过大"], confidenceReason:"画面动作清晰，但剧情语义可能依赖音频，因此仅作有限总结。" },
  { id: 6, src: "/demo-videos/demo-6.mp4", game: "Valorant", object: "EDG / CHICHOO / ZmjjKK", author: "示例视频 06", title: "EDG 选手精彩操作集锦", tag: "赛事集锦", accent: "#ff8a5c", likes: "5,206", take: "视频展示了 EDG 战队在 Valorant 比赛中的高光时刻和选手表现，属于赛事娱乐内容，不是操作攻略。", time: "00:00", difficulty: "入门", steps: [{time:"00:00",title:"赛事开场",detail:"主持人介绍比赛内容"},{time:"00:06",title:"CHICHOO 交战片段",detail:"展示比赛中的激烈对抗"},{time:"00:15",title:"ZmjjKK 完成关键击杀",detail:"关键回合出现高光操作"},{time:"00:28",title:"EDG 庆祝胜利",detail:"队员完成比赛后的庆祝画面"}], conditions:["Valorant 游戏爱好者","希望观看电竞赛事集锦"], exceptions:["不作为新手教学使用","不应将剪辑片段当作完整战术攻略"], confidenceReason:"队名、选手和比赛画面可识别；内容性质明确为赛事集锦。" },
];

export default function Home() {
  const [index, setIndex] = useState(0);
  const [panel, setPanel] = useState(true);
  const [view, setView] = useState<View>("feed");
  const [selected, setSelected] = useState<number[]>([1]);
  const [level, setLevel] = useState("会基础操作");
  const [goal, setGoal] = useState("学支援");
  const [quick, setQuick] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [uploadedUrl, setUploadedUrl] = useState("");
  const [uploadedName, setUploadedName] = useState("");
  const [analysisStage, setAnalysisStage] = useState(0);
  const [uploadedAnalysis, setUploadedAnalysis] = useState<AnalysisResult | null>(null);
  const [analysisError, setAnalysisError] = useState("");
  const [tasks, setTasks] = useState<PracticeTask[]>([]);
  const [tasksLoaded, setTasksLoaded] = useState(false);
  const [openedTask, setOpenedTask] = useState<PracticeTask | null>(null);
  const [deviceId, setDeviceId] = useState("");
  const [taskSyncError, setTaskSyncError] = useState("");
  const [user, setUser] = useState<AuthUser|null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  const [authMode, setAuthMode] = useState<"login"|"register">("login");
  const [authPhone, setAuthPhone] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [authBusy, setAuthBusy] = useState(false);
  const [shareText, setShareText] = useState("");
  const [linkBusy, setLinkBusy] = useState(false);
  const [sourceKind, setSourceKind] = useState<"file"|"douyin"|"">("");
  const [welcome, setWelcome] = useState(true);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const video = uploadedAnalysis ? { ...uploadedAnalysis, id:0, src:"", author:"本地上传", accent:"#12d8cb", likes:"—", time:uploadedAnalysis.steps[0]?.time ?? "00:00" } : videos[index];
  const isCollection = video.tag.includes("集锦");
  const taskStep = video.steps[0];
  const taskAction = isCollection ? `复盘“${taskStep.title}”片段` : taskStep.title;
  const currentVideoKey = uploadedAnalysis ? `${sourceKind||"upload"}:${uploadedName}:${video.title}` : `demo:${video.id}`;
  const taskData = { videoKey:openedTask?.videoKey ?? currentVideoKey, title:openedTask?.title ?? taskAction, game:openedTask?.game ?? video.game, tag:openedTask?.tag ?? video.tag, sourceTitle:openedTask?.sourceTitle ?? video.title, difficulty:openedTask?.difficulty ?? video.difficulty, isCollection:openedTask?.isCollection ?? isCollection, trigger:openedTask?.trigger ?? (isCollection?`播放到 ${taskStep.time} 附近的关键片段`:`${video.conditions[0]}时，准备执行该技巧`), execution:openedTask?.execution ?? video.steps.slice(0,3).map(step=>step.title).join(" → "), abort:openedTask?.abort ?? video.exceptions[0], success:openedTask?.success ?? (isCollection?`能够复述“${taskStep.detail}”并指出画面依据`:`完成一次“${taskAction}”，并记录是否符合视频中的适用条件`), evidence:openedTask?.evidence ?? video.steps.slice(0,3).map(step=>step.time) };
  const pendingTasks = tasks.filter((task) => task.status === "待实践");
  const practicedTasks = tasks.filter((task) => task.status !== "待实践");
  const attemptedGames = new Set(tasks.map((task) => task.game));

  useEffect(() => () => { if (uploadedUrl.startsWith("blob:")) URL.revokeObjectURL(uploadedUrl); if (timerRef.current) clearInterval(timerRef.current); }, [uploadedUrl]);
  useEffect(() => { fetch("/api/auth/me").then(response=>response.json()).then((data:{user:AuthUser|null})=>setUser(data.user)).catch(()=>setUser(null)).finally(()=>setAuthChecked(true)); }, []);
  useEffect(() => {
    if (!authChecked) return;
    if (!user) {
      let guestTasks:PracticeTask[]=[];
      try {
        const saved=localStorage.getItem("rank-up-tasks:guest");
        if(saved) guestTasks=JSON.parse(saved);
      } catch {}
      const id=localStorage.getItem("rank-up-device-id")||crypto.randomUUID();
      localStorage.setItem("rank-up-device-id",id);
      setDeviceId(id);
      setTasks(guestTasks.sort((a,b)=>b.savedAt-a.savedAt));
      setTasksLoaded(true);
      setTaskSyncError("");
      return;
    }
    (async () => {
      const cacheKey=`rank-up-tasks:${user.id}`;
      let cachedTasks:PracticeTask[]=[];
      try {
        const saved=localStorage.getItem(cacheKey);
        if(saved) cachedTasks=JSON.parse(saved);
      } catch {}
      const id=localStorage.getItem("rank-up-device-id")||crypto.randomUUID();
      localStorage.setItem("rank-up-device-id",id);
      setDeviceId(id);
      try {
        await fetch("/api/auth/claim",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({deviceId:id})});
        const response=await fetch("/api/tasks",{headers:{"x-device-id":id}});
        const data=await response.json() as {tasks?:PracticeTask[];error?:string};
        if(!response.ok) throw new Error(data.error||"数据库读取失败");
        const remote=(data.tasks||[]).sort((a,b)=>b.savedAt-a.savedAt);
        setTasks(remote);
        localStorage.setItem(cacheKey,JSON.stringify(remote));
        setTaskSyncError("");
      } catch(error) {
        setTasks(cachedTasks);
        setTaskSyncError(error instanceof Error?error.message:"数据库连接失败");
      } finally {
        setTasksLoaded(true);
      }
    })();
  }, [authChecked,user]);
  useEffect(() => {
    if(!tasksLoaded) return;
    const cacheKey=user?`rank-up-tasks:${user.id}`:"rank-up-tasks:guest";
    localStorage.setItem(cacheKey,JSON.stringify(tasks));
  }, [tasks,tasksLoaded,user]);

  const saveCurrentTask = () => {
    const now=Date.now();
    const task:PracticeTask={ id:`${currentVideoKey}:${now}`, videoKey:currentVideoKey, title:taskAction, game:video.game, tag:video.tag, status:"待实践", savedAt:now, videoIndex:uploadedAnalysis?undefined:index, sourceTitle:video.title, difficulty:video.difficulty, isCollection, trigger:taskData.trigger, execution:taskData.execution, abort:taskData.abort, success:taskData.success, evidence:taskData.evidence };
    setTasks((old) => [task, ...old.filter((item)=>item.videoKey!==currentVideoKey || item.status!=="待实践")]);
    if(user&&deviceId) fetch("/api/tasks",{method:"POST",headers:{"Content-Type":"application/json","x-device-id":deviceId},body:JSON.stringify(task)}).then(async response=>{if(!response.ok)throw new Error(((await response.json()) as {error?:string}).error||"保存失败")}).then(()=>setTaskSyncError("")).catch(error=>setTaskSyncError(error.message));
    setFeedback("ready");
  };

  const recordFeedback = (status: PracticeTask["status"]) => {
    setFeedback(status);
    const existing=tasks.find(task=>task.videoKey===taskData.videoKey&&task.status==="待实践");
    const updated:PracticeTask=existing?{...existing,status}:{id:`${taskData.videoKey}:${Date.now()}`,videoKey:taskData.videoKey,title:taskData.title,game:taskData.game,tag:taskData.tag,status,savedAt:Date.now(),sourceTitle:taskData.sourceTitle,difficulty:taskData.difficulty,isCollection:taskData.isCollection,trigger:taskData.trigger,execution:taskData.execution,abort:taskData.abort,success:taskData.success,evidence:taskData.evidence};
    setTasks((old) => existing?old.map(task=>task.id===existing.id?updated:task):[updated,...old]);
    setOpenedTask((old)=>old&&old.videoKey===taskData.videoKey?{...old,status}:old);
    if(user&&deviceId) fetch("/api/tasks",{method:existing?"PATCH":"POST",headers:{"Content-Type":"application/json","x-device-id":deviceId},body:JSON.stringify(existing?{id:existing.id,status}:updated)}).then(async response=>{if(!response.ok)throw new Error(((await response.json()) as {error?:string}).error||"反馈保存失败")}).then(()=>setTaskSyncError("")).catch(error=>setTaskSyncError(error.message));
  };

  const openHistoryTask = (task: PracticeTask) => {
    const inferredIndex=typeof task.videoIndex==="number"?task.videoIndex:(task.videoKey.startsWith("demo:")?Number(task.videoKey.split(":")[1])-1:undefined);
    if(typeof inferredIndex === "number" && inferredIndex>=0) { setIndex(inferredIndex); setUploadedUrl(""); setUploadedAnalysis(null); }
    setOpenedTask(task); setFeedback(task.status==="待实践"?"ready":task.status); setView("task");
  };

  const handleFile = async (file?: File) => {
    if (!file) return;
    if (uploadedUrl.startsWith("blob:")) URL.revokeObjectURL(uploadedUrl);
    setUploadedUrl(URL.createObjectURL(file));
    setUploadedName(file.name);
    setSourceKind("file");
    setWelcome(false);
    setAnalysisStage(1);
    setUploadedAnalysis(null);
    setOpenedTask(null);
    setAnalysisError("");
    setShowAdd(false);
    try {
      const extracted = await extractVideoFrames(file);
      setAnalysisStage(2);
      const response = await fetch("/api/analyze", { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({ ...extracted, fileName:file.name }) });
      setAnalysisStage(3);
      const result = await response.json() as AnalysisResult & { error?:string };
      if (!response.ok || result.error) throw new Error(result.error || "模型解析失败");
      if (!result.steps?.length || !result.conditions?.length || !result.exceptions?.length) throw new Error("模型结果缺少必要字段，请重试");
      setUploadedAnalysis(result); setAnalysisStage(4);
    } catch (error) {
      setAnalysisError(error instanceof Error ? error.message : "解析失败，请重试"); setAnalysisStage(0);
    }
  };

  const handleShareLink = async () => {
    if(!shareText.trim()){setAnalysisError("请先粘贴抖音分享链接或完整分享文本");return}
    setLinkBusy(true);setAnalysisError("");
    try{
      const response=await fetch("/api/douyin/resolve",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({text:shareText})});
      const resolved=await response.json() as {title?:string;videoUrl?:string;error?:string};
      if(!response.ok||!resolved.videoUrl)throw new Error(resolved.error||"没有取得可播放的视频");
      if(uploadedUrl.startsWith("blob:"))URL.revokeObjectURL(uploadedUrl);
      setUploadedUrl(resolved.videoUrl);setUploadedName(resolved.title||"抖音分享视频");setSourceKind("douyin");setWelcome(false);setShowAdd(false);setUploadedAnalysis(null);setOpenedTask(null);setAnalysisStage(1);
      const extracted=await extractVideoFrames(resolved.videoUrl);setAnalysisStage(2);
      const analysisResponse=await fetch("/api/analyze",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...extracted,fileName:resolved.title||"抖音分享视频"})});setAnalysisStage(3);
      const result=await analysisResponse.json() as AnalysisResult&{error?:string};if(!analysisResponse.ok||result.error)throw new Error(result.error||"模型解析失败");
      if(!result.steps?.length||!result.conditions?.length||!result.exceptions?.length)throw new Error("模型结果缺少必要字段，请重试");
      setUploadedAnalysis(result);setAnalysisStage(4);
    }catch(error){setAnalysisError(error instanceof Error?error.message:"读取链接失败，请重试");setAnalysisStage(0)}finally{setLinkBusy(false)}
  };

  const openFullscreen = async () => {
    const player = videoRef.current;
    if (!player) return;
    if (player.requestFullscreen) await player.requestFullscreen();
    else {
      const iosPlayer = player as HTMLVideoElement & { webkitEnterFullscreen?: () => void };
      iosPlayer.webkitEnterFullscreen?.();
    }
  };

  const seekToTimeline = (timestamp: string) => {
    const player = videoRef.current;
    if (!player) return;
    const parts = timestamp.split(":").map(Number);
    if (parts.some(Number.isNaN)) return;
    const seconds = parts.reduce((total, part) => total * 60 + part, 0);
    const seek = () => {
      const target = Number.isFinite(player.duration)
        ? Math.min(seconds, Math.max(0, player.duration - 0.05))
        : seconds;
      player.currentTime = target;
      void player.play().catch(() => undefined);
    };
    if (player.readyState >= 1) seek();
    else player.addEventListener("loadedmetadata", seek, { once: true });
    if (window.matchMedia("(max-width: 900px)").matches) setPanel(false);
  };

  const toggleVideo = (id: number) => setSelected((old) => {
    if (old.includes(id)) return old.filter((x) => x !== id);
    const target = videos.find((v) => v.id === id);
    const base = videos.find((v) => v.id === old[0]);
    if (base && target && (target.game !== base.game || target.tag !== base.tag)) return [id];
    return old.length < 5 ? [...old, id] : old;
  });

  const logout = async () => {
    await fetch("/api/auth/logout", { method:"POST" });
    setUser(null); setTasksLoaded(false); setTasks([]);
  };

  const submitAuth = async (event:React.FormEvent) => {
    event.preventDefault(); setAuthError("");
    if(!/^1[3-9]\d{9}$/.test(authPhone)){setAuthError("请输入正确的 11 位手机号");return}
    if(authPassword.length<8){setAuthError("密码至少需要 8 位");return}
    setAuthBusy(true);
    try{
      const response=await fetch(`/api/auth/${authMode}`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({phone:authPhone,password:authPassword})});
      const data=await response.json() as {user?:AuthUser;error?:string};
      if(!response.ok||!data.user)throw new Error(data.error||"操作失败，请稍后重试");
      setUser(data.user); setShowAuth(false); setAuthPassword(""); setTasksLoaded(false);
    }catch(error){setAuthError(error instanceof Error?error.message:"操作失败，请稍后重试")}finally{setAuthBusy(false)}
  };

  return (
    <main className="app-shell">
      <header className="topbar">
        <button className="brand" onClick={() => {setView("feed");setWelcome(true)}}><span>↗</span> 上分待办</button>
        <div className="demo-pill"><i /> AI 视频解析</div>
        <nav>
          <button className={view === "feed" ? "active" : ""} onClick={() => setView("feed")}>解析视频</button>
          <button className={view === "task" ? "active" : ""} onClick={() => {setOpenedTask(null);setView("task")}}>待实践</button>
          <button className={view === "profile" ? "active" : ""} onClick={() => setView("profile")}>我的进度</button>
        </nav>
        <div className="account-area">{user?<><button className="account-user" onClick={()=>setView("profile")}>{user.avatar?<img src={user.avatar} alt=""/>:<i>{user.nickname.slice(0,1)}</i>}<span>{user.nickname}</span></button><button className="logout" onClick={logout}>退出</button></>:<button className="phone-login" onClick={()=>setShowAuth(true)}>登录 / 注册</button>}</div>
      </header>

      <section className={`workspace ${view !== "feed" || panel ? "panel-open" : ""}`}>
        <div className="video-stage">
          {welcome&&view==="feed"?<section className="welcome-input"><div className="welcome-mark">✦</div><span>AI 游戏视频攻略助手</span><h1>把游戏视频交给 AI<br/><em>拆成下一局能实践的攻略</em></h1><p>支持任意游戏。粘贴抖音分享链接，自动识别关键操作、适用条件和放弃条件。</p><div className="welcome-link"><input value={shareText} onChange={event=>setShareText(event.target.value)} placeholder="粘贴抖音分享链接或完整分享文本" onKeyDown={event=>{if(event.key==="Enter")handleShareLink()}}/><button disabled={linkBusy} onClick={handleShareLink}>{linkBusy?"解析中…":"解析视频 →"}</button></div>{analysisError&&<div className="welcome-error">{analysisError}</div>}<div className="welcome-divider"><i/>或<i/></div><label className="welcome-upload">↑ 上传本地视频<input type="file" accept="video/mp4,video/quicktime,video/webm" onChange={event=>handleFile(event.target.files?.[0])}/></label><small>视频只用于本次分析 · 请确保你拥有相应使用权限</small><button className="browse-demos" onClick={()=>{setWelcome(false);setAnalysisError("")}}>暂时没有视频？浏览 6 个真实示例 <b>→</b></button></section>:<>
          <div className="video-card" style={{ "--accent": video.accent } as React.CSSProperties}>
            <div className="video-art"><video ref={videoRef} key={uploadedUrl || video.src} className="uploaded-video" src={uploadedUrl || video.src} controls autoPlay muted loop playsInline /><span className="moment real-video">{uploadedUrl ? sourceKind==="douyin"?"抖音链接":"本地上传" : `真实示例 ${index + 1}/6`}</span><button className="fullscreen-watch" onClick={openFullscreen}>⛶ 全屏观看</button></div>
            <div className="video-copy">
              <strong>{uploadedUrl ? sourceKind==="douyin"?"抖音分享视频":"本地视频" : `@${video.author}`}</strong><p>{uploadedUrl ? uploadedName : video.title}</p><div><span>{uploadedUrl ? "自动识别中" : video.game}</span><span>{uploadedUrl ? "对象待识别" : video.object}</span><span>{uploadedUrl ? sourceKind==="douyin"?"链接导入":"本地上传" : video.tag}</span></div>
            </div>
            <aside className="social"><button>♡<small>{video.likes}</small></button><button>◯<small>826</small></button><button>☆<small>收藏</small></button><button className="ai-orb" onClick={() => setPanel(true)}>AI<small>拆攻略</small></button></aside>
            <div className="progress"><i/></div>
          </div>
          <div className="feed-controls"><button disabled={index === 0} onClick={() => {setOpenedTask(null);setFeedback("");setIndex(index - 1)}}>↑</button><span>{index + 1} / 6</span><button disabled={index === 5} onClick={() => {setOpenedTask(null);setFeedback("");setIndex(index + 1)}}>↓</button></div>
          {!panel && <button className="restore" onClick={() => setPanel(true)}>AI 已拆好 · 查看攻略 →</button>}
          </>}
        </div>

        {view==="feed"&&panel&&welcome&&<aside className="ai-panel welcome-panel"><div className="welcome-panel-inner"><span>解析后，你会得到</span><h2>不是一段泛泛总结，<br/>而是一张可执行任务卡。</h2><ol><li><b>01</b><div><strong>30 秒核心结论</strong><p>快速判断这个视频是否值得学。</p></div></li><li><b>02</b><div><strong>按时间线拆解</strong><p>关键操作对应到视频中的具体时刻。</p></div></li><li><b>03</b><div><strong>适用与放弃条件</strong><p>告诉你什么时候照做，什么时候不要硬套。</p></div></li><li><b>04</b><div><strong>下一局实践任务</strong><p>把攻略变成一件能够验证的小目标。</p></div></li></ol><div className="welcome-example"><i>✓</i><p><b>支持所有游戏类型</b><span>MOBA、FPS、战术竞技、自走棋、休闲与单机游戏</span></p></div></div></aside>}

        {view === "feed" && panel && !welcome && <aside className="ai-panel">
          <div className="panel-head"><div><span className="spark">✦</span><strong>AI 拆攻略</strong></div><div><button title="最小化" onClick={() => setPanel(false)}>—</button><button title="关闭" onClick={() => setPanel(false)}>×</button></div></div>
          <div className="panel-scroll">
            <div className="source-row"><span style={{background: video.accent}}>▶</span><div><b>{uploadedUrl ? uploadedName : video.author}</b><small>{uploadedUrl ? "游戏与内容对象正在识别" : `${video.game} · ${video.object} · ${video.tag}`}</small></div><em>{uploadedUrl && analysisStage < 4 ? `解析 ${analysisStage}/4` : "分析完成"}</em></div>
            {analysisError ? <div className="analysis-error"><b>解析失败</b><p>{analysisError}</p><button onClick={()=>setShowAdd(true)}>重新选择视频</button></div> : uploadedUrl && analysisStage < 4 ? <div className="pipeline"><label>真实解析进度</label>{["浏览器提取视频关键帧","调用 qwen-vl-max 识别内容","生成结构化攻略","校验并呈现结果"].map((x,i)=><div className={analysisStage>i?"done":analysisStage===i?"running":""} key={x}><i>{analysisStage>i?"✓":i+1}</i><span>{x}</span><b>{analysisStage>i?"完成":analysisStage===i?"处理中":"等待"}</b></div>)}<small>视频仅在本机播放；发送给模型的是压缩关键帧，不包含音频。</small></div> : <div className="verdict"><label><i/> 30 秒结论</label><h1>{video.take}</h1><p>自动识别：<b>{`${video.game} · ${video.object}`}</b></p><div className="confidence">置信度：{uploadedAnalysis?.confidence ?? "高"} <span>{video.confidenceReason}</span></div></div>}
            <div className="section-title"><b>按视频时间线拆解</b><button>纠正内容</button></div>
            <ol className="steps">{video.steps.map((step, i)=><li key={`${step.time}-${i}`}><b>{i+1}</b><div><strong>{step.title}</strong><span>{step.detail}</span></div><button className="timeline-seek" type="button" onClick={()=>seekToTimeline(step.time)} aria-label={`跳转到视频 ${step.time}`}>{step.time} ↗</button></li>)}</ol>
            <details open><summary>适用条件与放弃条件 <span>⌄</span></summary><div className="conditions"><div><i className="yes">✓</i><p><b>适合参考</b><span>{video.conditions.join("；")}</span></p></div><div><i className="no">×</i><p><b>这次先放弃或调整</b><span>{video.exceptions.join("；")}</span></p></div></div></details>
            <div className="evidence"><span>信息来源</span><b>qwen-vl-max · 视频画面＋可见字幕</b><small>置信依据：{video.confidenceReason}</small></div>
            <section className="controversy-box"><div className="controversy-title"><span>⚡</span><div><b>争议检测</b><small>只检查同一游戏、同一主题的有效样本</small></div><em>暂无争议</em></div></section>
            <section className="other-views"><div className="section-title"><b>其他观点提示</b><span>用于补充思考，不参与强制比较</span></div><div><i>1</i><p><b>先核对版本和适用环境</b><span>{video.exceptions[0]}</span></p></div><div><i>2</i><p><b>换一个操作目标观察</b><span>{video.conditions[0]}时可以参考；条件变化后应重新判断。</span></p></div></section>
          </div>
          <div className="panel-actions"><button className="ghost" onClick={() => setShowAdd(true)}>＋ 添加视频</button><button className="primary" onClick={() => setView("task")}>下一局试试 <span>→</span></button></div>
        </aside>}

      {showAuth&&<div className="modal-backdrop" onClick={()=>setShowAuth(false)}><section className="auth-modal" onClick={event=>event.stopPropagation()}><button className="modal-close" onClick={()=>setShowAuth(false)}>×</button><span>上分待办账号 · 可选</span><h2>{authMode==="login"?"欢迎回来":"创建你的账号"}</h2><p>{authMode==="login"?"登录后可跨设备同步进度；不登录也可以继续使用，数据仅保存在本机。":"注册用于跨设备同步；游客状态下的数据仍保留在当前浏览器，不会自动混入账号。"}</p><div className="auth-tabs"><button className={authMode==="login"?"active":""} onClick={()=>{setAuthMode("login");setAuthError("")}}>密码登录</button><button className={authMode==="register"?"active":""} onClick={()=>{setAuthMode("register");setAuthError("")}}>手机号注册</button></div><form onSubmit={submitAuth}><label>手机号码<input inputMode="numeric" autoComplete="tel" maxLength={11} value={authPhone} onChange={event=>setAuthPhone(event.target.value.replace(/\D/g,""))} placeholder="请输入 11 位手机号码"/></label><label>密码<input type="password" autoComplete={authMode==="login"?"current-password":"new-password"} maxLength={72} value={authPassword} onChange={event=>setAuthPassword(event.target.value)} placeholder={authMode==="login"?"请输入密码":"请设置至少 8 位密码"}/></label>{authError&&<div className="auth-error">{authError}</div>}<button className="auth-submit" disabled={authBusy}>{authBusy?"处理中…":authMode==="login"?"登录":"注册并登录"}</button></form><small>关闭此窗口即可继续以游客身份使用。</small></section></div>}

      {showAdd && <div className="modal-backdrop" onClick={() => setShowAdd(false)}><section className="add-modal" onClick={(e)=>e.stopPropagation()}><button className="modal-close" onClick={()=>setShowAdd(false)}>×</button><span>添加游戏视频</span><h2>任何游戏，都可以开始解析</h2><p>系统会自动识别游戏、模式、角色、武器或地图；识别不准时你可以随时纠正。</p><label className="upload-zone"><b>↑ 上传本地视频</b><small>MP4 / MOV / WebM · 建议 10 分钟以内</small><input type="file" accept="video/mp4,video/quicktime,video/webm" onChange={(e)=>handleFile(e.target.files?.[0])}/></label><div className="or"><i/>或<i/></div><div className="link-input"><input value={shareText} onChange={event=>setShareText(event.target.value)} placeholder="粘贴抖音分享链接或完整分享文本"/><button disabled={linkBusy} onClick={handleShareLink}>{linkBusy?"读取中…":"读取链接"}</button></div>{analysisError&&<div className="link-error">{analysisError}</div>}<div className="api-ready"><i>⌁</i><p><b>TikHub 视频解析已连接</b><small>取得视频后会自动抽取关键帧，并交给 qwen-vl-max 分析</small></p></div><small className="permission-note">请仅解析你有权使用的公开视频；视频地址仅用于本次分析</small></section></div>}

      {view === "task" && <aside className="ai-panel mobile-feature-panel"><div className="panel-scroll"><section className="page task-page">
        <div className="page-title"><div><button onClick={() => setView("feed")}>← 返回视频</button><h1>下一局，只练这一件事</h1><p>根据当前攻略和你的条件，生成一个可验证任务。</p></div><button className={`quick-toggle ${quick?"on":""}`} onClick={()=>setQuick(!quick)}><i/> 10 秒快速模式</button></div>
        <div className="task-layout">
          {!quick && <aside className="preferences"><span>01 · 个人条件</span><h3>让建议更适合你</h3><label>当前熟练度</label><div className="chips">{["刚开始","会基础操作","熟练"].map(x=><button className={level===x?"active":""} onClick={()=>setLevel(x)} key={x}>{x}</button>)}</div><label>本次学习目标</label><div className="chips">{["学操作","学决策","学配合","学资源"].map(x=><button className={goal===x?"active":""} onClick={()=>setGoal(x)} key={x}>{x}</button>)}</div><label>训练强度</label><select><option>简单尝试</option><option>正常练习</option><option>进阶挑战</option></select><small>字段会根据识别到的游戏类型动态调整</small></aside>}
          <article className={`practice-card ${quick?"quick":""}`}><div className="card-top"><span>{openedTask?"历史任务":"待实践"} · {taskData.game} / {taskData.tag}</span><b>{openedTask?new Date(openedTask.savedAt).toLocaleDateString("zh-CN"):"基于当前视频"}</b></div><div className="task-number">NEXT <strong>{openedTask?"↺":String(video.id).padStart(2,"0")}</strong></div><label>{taskData.isCollection?"你的单一复盘目标":"你的单一训练目标"}</label><h1>{taskData.isCollection?"观看关键片段并复述":"下一局尝试一次"}<br/><em>{taskData.title}</em></h1><p className="why">任务来自“{taskData.sourceTitle}”，难度为“{taskData.difficulty}”，并按“{level}”阶段呈现。{openedTask?.videoKey.startsWith("upload:")?"这是本地上传视频的任务快照；刷新后原始视频文件需重新选择。":taskData.isCollection?"该视频属于娱乐集锦，因此只生成观察与复盘任务。":"只验证这一项动作，不根据整局输赢判断效果。"}</p><div className="task-points"><div><b>触发</b><p>{taskData.trigger}</p></div>{!quick&&<div><b>执行</b><p>{taskData.execution}</p></div>}<div className="abort"><b>放弃</b><p>{taskData.abort}</p></div><div><b>成功</b><p>{taskData.success}</p></div></div>{!quick&&<div className="card-sources">来源证据 {taskData.evidence.map(time=><span key={time}>{time}</span>)}</div>}<button className="start" onClick={openedTask?()=>setView("profile"):saveCurrentTask}>{openedTask?"返回我的进度":feedback==="ready"?"已放入待实践 · 开局前再看":taskData.isCollection?"保存复盘任务 →":"保存任务，下一局试试 →"}</button></article>
          {!quick && <aside className="feedback"><span>02 · 局后反馈</span><h3>练完回来，只回答一件事</h3><p>这局是否执行了任务？不根据输赢判断攻略效果。</p>{(["做到了","没做到","这局不适合"] as PracticeTask["status"][]).map(x=><button key={x} className={feedback===x?"active":""} onClick={()=>recordFeedback(x)}>{x}<i>→</i></button>)}{feedback&&feedback!=="ready"&&<div className="thanks">✓ 已记录，下张任务会根据反馈调整</div>}<div className="streak"><b>{practicedTasks.length}</b><span>累计反馈<br/><small>已尝试 {attemptedGames.size} 个游戏</small></span></div></aside>}
        </div>
      </section></div></aside>}

      {view === "profile" && <aside className="ai-panel mobile-feature-panel"><div className="panel-scroll"><section className="page profile-page"><div className="page-title"><div><button onClick={()=>setView("feed")}>← 返回视频</button><h1>我的进度</h1><p>{user?"已登录，进度保存在账号中并支持跨设备同步。":"游客模式，进度仅保存在当前浏览器；登录不是必需的。"}</p></div></div>{taskSyncError&&<div className="sync-error">云端同步失败：{taskSyncError}。当前显示的是此账号在本机的备用数据。</div>}<div className="stats"><article><span>已反馈</span><b>{practicedTasks.length}</b><small>真实局后记录</small></article><article><span>已尝试游戏</span><b>{attemptedGames.size}</b><small>{[...attemptedGames].join(" · ") || "等待第一次练习"}</small></article><article><span>待实践</span><b>{pendingTasks.length}</b><small>{pendingTasks[0]?.title || "暂无待办"}</small></article></div><article className="library"><h2>最近任务</h2>{tasks.length===0?<div className="empty-task"><p><b>还没有保存任务</b><span>从任意视频进入“待实践”，保存后会出现在这里。</span></p><button onClick={()=>setView("feed")}>去看视频 →</button></div>:tasks.slice(0,8).map((task,i)=><div key={task.id}><i>{task.status==="待实践"?String(i+1).padStart(2,"0"):"✓"}</i><p><b>{task.title}</b><span>{task.game} · {task.tag} · {task.status}</span></p><button onClick={()=>openHistoryTask(task)}>{task.status==="待实践"?"打开任务 →":"查看记录 →"}</button></div>)}</article></section></div></aside>}
      </section>
    </main>
  );
}
