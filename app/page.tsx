"use client";

import { useEffect, useMemo, useRef, useState } from "react";

type View = "feed" | "compare" | "profile" | "task";

const videos = [
  { id: 1, src: "/demo-videos/demo-1.mp4", game: "无畏契约", object: "捷风 / 决斗", author: "示例视频 01", title: "进点别急着交烟：先用这一秒确认队友能不能补枪", tag: "进点", accent: "#18d9cf", likes: "2.8万", take: "第一次进点只练“确认队友距离再突进”，不要把技能全交在信息不足的位置。", time: "00:34" },
  { id: 2, src: "/demo-videos/demo-2.mp4", game: "无畏契约", object: "捷风 / 决斗", author: "示例视频 02", title: "捷风进点先封哪一侧？两种烟位适用完全不同的阵容", tag: "技能", accent: "#ff4c66", likes: "1.6万", take: "烟要切断最难处理的枪线，而不是机械照抄固定点位。", time: "00:48" },
  { id: 3, src: "/demo-videos/demo-3.mp4", game: "无畏契约", object: "捷风 / 决斗", author: "示例视频 03", title: "为什么你冲进去了没人补？问题通常发生在倒计时前", tag: "协同", accent: "#6da8ff", likes: "9,430", take: "队友没有进入可换枪距离时，突进只是在送出第一个击杀。", time: "01:06" },
  { id: 4, src: "/demo-videos/demo-4.mp4", game: "英雄联盟", object: "盲僧 / 打野", author: "示例视频 04", title: "刷完第一轮野怪后，先看线权再决定河蟹路线", tag: "节奏", accent: "#f5c451", likes: "7,821", take: "河蟹不是必争资源；没有线权时用反向路线换稳定发育。", time: "00:27" },
  { id: 5, src: "/demo-videos/demo-5.mp4", game: "CS2", object: "Mirage / A区", author: "示例视频 05", title: "A1 烟之后别干等：这颗闪决定队友能不能出门", tag: "道具", accent: "#a986ff", likes: "1.2万", take: "投掷物价值取决于同步进点，单独记住点位还不够。", time: "00:52" },
  { id: 6, src: "/demo-videos/demo-6.mp4", game: "原神", object: "深境螺旋 / 配队", author: "示例视频 06", title: "循环总是断？先查充能轴，不要只盯面板伤害", tag: "配队", accent: "#ff8a5c", likes: "5,206", take: "稳定循环优先于单次爆发，先让关键角色每轮都能开大。", time: "00:41" },
];

export default function Home() {
  const [index, setIndex] = useState(0);
  const [panel, setPanel] = useState(true);
  const [view, setView] = useState<View>("feed");
  const [selected, setSelected] = useState<number[]>([1, 2, 3]);
  const [level, setLevel] = useState("会基础操作");
  const [goal, setGoal] = useState("学支援");
  const [quick, setQuick] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [uploadedUrl, setUploadedUrl] = useState("");
  const [uploadedName, setUploadedName] = useState("");
  const [analysisStage, setAnalysisStage] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const video = videos[index];
  const selectedVideos = useMemo(() => videos.filter((v) => selected.includes(v.id)), [selected]);

  useEffect(() => () => { if (uploadedUrl) URL.revokeObjectURL(uploadedUrl); if (timerRef.current) clearInterval(timerRef.current); }, [uploadedUrl]);

  const handleFile = (file?: File) => {
    if (!file) return;
    if (uploadedUrl) URL.revokeObjectURL(uploadedUrl);
    setUploadedUrl(URL.createObjectURL(file));
    setUploadedName(file.name);
    setAnalysisStage(1);
    setShowAdd(false);
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => setAnalysisStage((s) => { if (s >= 4) { if (timerRef.current) clearInterval(timerRef.current); return 4; } return s + 1; }), 950);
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

  const toggleVideo = (id: number) => setSelected((old) => {
    if (old.includes(id)) return old.filter((x) => x !== id);
    const target = videos.find((v) => v.id === id);
    const currentGame = videos.find((v) => v.id === old[0])?.game;
    if (currentGame && target?.game !== currentGame) return [id];
    return old.length < 5 ? [...old, id] : old;
  });

  return (
    <main className="app-shell">
      <header className="topbar">
        <button className="brand" onClick={() => setView("feed")}><span>↗</span> 下一局试试</button>
        <div className="demo-pill"><i /> 示例体验模式</div>
        <nav>
          <button className={view === "feed" ? "active" : ""} onClick={() => setView("feed")}>视频流</button>
          <button className={view === "compare" ? "active" : ""} onClick={() => setView("compare")}>攻略对比 <b>{selected.length}</b></button>
          <button className={view === "task" ? "active" : ""} onClick={() => setView("task")}>待实践</button>
          <button className={view === "profile" ? "active" : ""} onClick={() => setView("profile")}>我的进度</button>
        </nav>
      </header>

      {view === "feed" && <section className={`workspace ${panel ? "panel-open" : ""}`}>
        <div className="video-stage">
          <div className="video-card" style={{ "--accent": video.accent } as React.CSSProperties}>
            <div className="video-art"><video ref={videoRef} key={uploadedUrl || video.src} className="uploaded-video" src={uploadedUrl || video.src} controls autoPlay muted loop playsInline /><span className="moment real-video">{uploadedUrl ? "本地上传" : `真实示例 ${index + 1}/6`}</span><button className="fullscreen-watch" onClick={openFullscreen}>⛶ 全屏观看</button></div>
            <div className="video-copy">
              <strong>{uploadedUrl ? "本地视频" : `@${video.author}`}</strong><p>{uploadedUrl ? uploadedName : video.title}</p><div><span>{uploadedUrl ? "自动识别中" : video.game}</span><span>{uploadedUrl ? "对象待识别" : video.object}</span><span>{uploadedUrl ? "本地上传" : video.tag}</span></div>
            </div>
            <aside className="social"><button>♡<small>{video.likes}</small></button><button>◯<small>826</small></button><button>☆<small>收藏</small></button><button className="ai-orb" onClick={() => setPanel(true)}>AI<small>拆攻略</small></button></aside>
            <div className="progress"><i/></div>
          </div>
          <div className="feed-controls"><button disabled={index === 0} onClick={() => setIndex(index - 1)}>↑</button><span>{index + 1} / 6</span><button disabled={index === 5} onClick={() => setIndex(index + 1)}>↓</button></div>
          {!panel && <button className="restore" onClick={() => setPanel(true)}>AI 已拆好 · 查看攻略 →</button>}
        </div>

        {panel && <aside className="ai-panel">
          <div className="panel-head"><div><span className="spark">✦</span><strong>AI 拆攻略</strong><small>基于当前视频 · 示例数据</small></div><div><button title="最小化" onClick={() => setPanel(false)}>—</button><button title="关闭" onClick={() => setPanel(false)}>×</button></div></div>
          <div className="panel-scroll">
            <div className="source-row"><span style={{background: video.accent}}>▶</span><div><b>{uploadedUrl ? uploadedName : video.author}</b><small>{uploadedUrl ? "游戏与内容对象正在识别" : `${video.game} · ${video.object} · ${video.tag}`}</small></div><em>{uploadedUrl && analysisStage < 4 ? `解析 ${analysisStage}/4` : "分析完成"}</em></div>
            {uploadedUrl && analysisStage < 4 ? <div className="pipeline"><label>实时解析管线</label>{["提取音频与关键帧","识别游戏和内容对象","生成带时间点的攻略","校验结论与置信度"].map((x,i)=><div className={analysisStage>i?"done":analysisStage===i?"running":""} key={x}><i>{analysisStage>i?"✓":i+1}</i><span>{x}</span><b>{analysisStage>i?"完成":analysisStage===i?"处理中":"等待"}</b></div>)}<small>演示版在浏览器中模拟阶段状态；接入模型 API 后由服务端流式回传。</small></div> : <div className="verdict"><label><i/> 30 秒结论</label><h1>{uploadedUrl ? "已完成结构化解析，可以继续核对游戏、对象和证据时间点。" : video.take}</h1><p>自动识别：<b>{uploadedUrl ? "游戏待人工确认" : `${video.game} · ${video.object}`}</b></p><div className="confidence">置信度：{uploadedUrl ? "中" : "高"} <span>{uploadedUrl ? "等待接入模型 API 返回实际依据" : "字幕、画面与操作节点一致"}</span></div></div>}
            <div className="section-title"><b>照着做，只记 3 步</b><button>纠正内容</button></div>
            <ol className="steps"><li><b>1</b><div><strong>先清完当前兵线</strong><span>不要用支援换一整波线</span></div><time onClick={() => alert("已定位到视频 00:18")}>00:18 ↗</time></li><li><b>2</b><div><strong>看小地图与河道视野</strong><span>确认队友能接应，再选支援路线</span></div><time>00:34 ↗</time></li><li><b>3</b><div><strong>一轮技能后及时回线</strong><span>不强求击杀，拿到节奏就走</span></div><time>00:57 ↗</time></li></ol>
            <details open><summary>适用条件与放弃条件 <span>⌄</span></summary><div className="conditions"><div><i className="yes">✓</i><p><b>适合照做</b><span>己方边路有控制；河道视野安全；兵线已处理</span></p></div><div><i className="no">×</i><p><b>这次先放弃</b><span>敌方多人消失；队友血量过低；回线会损失大量兵线</span></p></div></div></details>
            <div className="evidence"><span>信息来源</span><b>视频画面＋字幕</b><small>版本信息：2026.07 · 待游戏内核实</small></div>
            <div className="related-head"><div><b>{video.game} · 同主题攻略</b><span>只比较同一游戏和主题，已选 {selected.length}/5 条</span></div><button onClick={() => setView("compare")}>查看对比 →</button></div>
            <div className="related-list">{videos.slice(0, 4).map((v) => <button key={v.id} className={selected.includes(v.id) ? "checked" : ""} onClick={() => toggleVideo(v.id)}><i>{selected.includes(v.id) ? "✓" : "+"}</i><span style={{background:v.accent}}>▶</span><p><b>{v.author}</b><small>{v.take}</small></p></button>)}</div>
          </div>
          <div className="panel-actions"><button className="ghost" onClick={() => setShowAdd(true)}>＋ 添加视频</button><button className="primary" onClick={() => setView("task")}>下一局试试 <span>→</span></button></div>
        </aside>}
      </section>}

      {showAdd && <div className="modal-backdrop" onClick={() => setShowAdd(false)}><section className="add-modal" onClick={(e)=>e.stopPropagation()}><button className="modal-close" onClick={()=>setShowAdd(false)}>×</button><span>添加游戏视频</span><h2>任何游戏，都可以开始解析</h2><p>系统会自动识别游戏、模式、角色、武器或地图；识别不准时你可以随时纠正。</p><label className="upload-zone"><b>↑ 上传本地视频</b><small>MP4 / MOV / WebM · 建议 10 分钟以内</small><input type="file" accept="video/mp4,video/quicktime,video/webm" onChange={(e)=>handleFile(e.target.files?.[0])}/></label><div className="or"><i/>或<i/></div><div className="link-input"><input placeholder="粘贴抖音分享链接或分享文本"/><button onClick={()=>alert("公开链接将在后端尝试读取合法元信息；无法取得媒体时进入有限分析。")}>读取链接</button></div><div className="api-ready"><i>⌁</i><p><b>已为大模型 API 预留流式接口</b><small>音频转写、关键帧、OCR 与结构化结果将逐阶段返回</small></p></div><small className="permission-note">上传即表示你拥有该视频的使用权或已获得授权</small></section></div>}

      {view === "compare" && <section className="page compare-page">
        <div className="page-title"><div><button onClick={() => setView("feed")}>← 返回视频</button><h1>这几条攻略，到底听谁的？</h1><p>AI 不替你判输赢，先解释观点背后的适用条件。</p></div><div className="avatars">{selectedVideos.map(v=><i key={v.id} style={{background:v.accent}}>{v.author[0]}</i>)}<span>{selected.length} 条视频</span></div></div>
        <div className="compare-grid">
          <div className="compare-main">
            <article className="consensus"><label>✓ 共同结论</label><h2>突进前先确认队友进入可换枪距离</h2><p>3 条攻略都强调：技能只是进点工具，真正的前提是队友位置与枪线同步。</p><div className="source-tags">{selectedVideos.map(v=><span key={v.id}>▶ {v.time}</span>)}</div></article>
            <article className="conflict"><label>⚡ 发现 1 组观点冲突</label><h2>捷风应该先交烟突进，还是先等队友道具？</h2><div className="versus"><div><span>方案 A</span><h3>先烟后突，抢占第一落点</h3><p>适合：队友已架好补枪线、需要快速破点</p><small>来源：点位研究所 · 00:34</small></div><b>VS</b><div><span>方案 B</span><h3>等闪与侦查后再进</h3><p>适合：信息不足、防守方交叉枪线完整</p><small>来源：战术复盘室 · 01:06</small></div></div><div className="ai-note"><b>✦ AI 怎么看</b><p>差异来自队友距离与信息完整度，不是固定的技能顺序。以“会基础操作”为条件，先建立同步确认习惯更稳定。</p></div></article>
          </div>
          <aside className="selection"><h3>本次对比</h3><p>选择 2—5 条同主题视频</p>{videos.map(v=><button key={v.id} onClick={()=>toggleVideo(v.id)} className={selected.includes(v.id)?"selected":""}><i>{selected.includes(v.id)?"✓":"＋"}</i><span style={{background:v.accent}}>{v.author[0]}</span><div><b>{v.author}</b><small>{v.tag} · {v.time}</small></div></button>)}<button className="primary" onClick={()=>setView("task")}>用推荐方案生成实战卡 →</button></aside>
        </div>
      </section>}

      {view === "task" && <section className="page task-page">
        <div className="page-title"><div><button onClick={() => setView("compare")}>← 返回对比</button><h1>下一局，只练这一件事</h1><p>根据你的条件，把多条攻略压成一个可验证任务。</p></div><button className={`quick-toggle ${quick?"on":""}`} onClick={()=>setQuick(!quick)}><i/> 10 秒快速模式</button></div>
        <div className="task-layout">
          {!quick && <aside className="preferences"><span>01 · 个人条件</span><h3>让建议更适合你</h3><label>当前熟练度</label><div className="chips">{["刚开始","会基础操作","熟练"].map(x=><button className={level===x?"active":""} onClick={()=>setLevel(x)} key={x}>{x}</button>)}</div><label>本次学习目标</label><div className="chips">{["学操作","学决策","学配合","学资源"].map(x=><button className={goal===x?"active":""} onClick={()=>setGoal(x)} key={x}>{x}</button>)}</div><label>训练强度</label><select><option>简单尝试</option><option>正常练习</option><option>进阶挑战</option></select><small>字段会根据识别到的游戏类型动态调整</small></aside>}
          <article className={`practice-card ${quick?"quick":""}`}><div className="card-top"><span>待实践 · 无畏契约 / 捷风</span><b>基于 {selected.length} 条攻略</b></div><div className="task-number">NEXT <strong>01</strong></div><label>你的单一训练目标</label><h1>每次突进前，完成一次<br/><em>队友距离确认</em></h1><p className="why">这是多条攻略的共同基础，也适合“{level}”阶段。下一局不要求拿到首杀，只验证进点是否同步。</p><div className="task-points"><div><b>触发</b><p>准备使用突进技能，队伍即将执行进点</p></div>{!quick&&<div><b>执行</b><p>看小地图 → 确认队友可补枪 → 等待道具 → 再突进</p></div>}<div className="abort"><b>放弃</b><p>队友未到、侦查信息不足或关键道具尚未准备</p></div><div><b>成功</b><p>完成一次有队友同步的进点，不强求首杀</p></div></div>{!quick&&<div className="card-sources">来源证据 <span>00:22</span><span>00:34</span><span>01:06</span></div>}<button className="start" onClick={()=>setFeedback("ready")}>{feedback==="ready"?"已放入待实践 · 开局前再看":"保存任务，下一局试试 →"}</button></article>
          {!quick && <aside className="feedback"><span>02 · 局后反馈</span><h3>练完回来，只回答一件事</h3><p>这局是否执行了任务？不根据输赢判断攻略效果。</p>{["做到了","没做到","这局不适合"].map(x=><button key={x} className={feedback===x?"active":""} onClick={()=>setFeedback(x)}>{x}<i>→</i></button>)}{feedback&&feedback!=="ready"&&<div className="thanks">✓ 已记录，下张任务会根据反馈调整</div>}<div className="streak"><b>3</b><span>连续练习<br/><small>本周已尝试 2 个主题</small></span></div></aside>}
        </div>
      </section>}

      {view === "profile" && <section className="page profile-page"><div className="page-title"><div><h1>你的跨游戏学习进度</h1><p>收藏不是终点，执行过的攻略才会留在这里。</p></div></div><div className="stats"><article><span>本周练习</span><b>3</b><small>连续 3 次有反馈</small></article><article><span>已尝试游戏</span><b>2</b><small>无畏契约 · 英雄联盟</small></article><article><span>待实践</span><b>1</b><small>捷风 / 进点协同</small></article></div><article className="library"><h2>最近任务</h2><div><i>01</i><p><b>突进前完成一次队友距离确认</b><span>无畏契约 · 捷风 · 待实践</span></p><button onClick={()=>setView("task")}>打开任务 →</button></div><div><i>✓</i><p><b>争夺河蟹前先确认两路线权</b><span>英雄联盟 · 打野 · 已做到</span></p><button>查看复盘 →</button></div></article></section>}
    </main>
  );
}
