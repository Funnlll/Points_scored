"use client";

import { useMemo, useState } from "react";

type View = "feed" | "compare" | "profile" | "task";

const videos = [
  { id: 1, author: "峡谷策略局", title: "西施中路：清线后别站中路，先看这两个支援窗口", tag: "支援", accent: "#18d9cf", likes: "2.8万", take: "四级前的第一波有效支援，比抢河蟹更值得练。", time: "00:34", selected: true },
  { id: 2, author: "小林教练", title: "西施出装别照抄：顺风先做回响，逆风先保容错", tag: "出装", accent: "#ff4c66", likes: "1.6万", take: "回响先出能放大游走收益，但只适合兵线有优势时。", time: "00:48", selected: true },
  { id: 3, author: "阿哲上王者", title: "西施第一件一定要冷静之靴？这三种局面例外", tag: "出装", accent: "#6da8ff", likes: "9,430", take: "冷静之靴更稳定；对线压力大时不要为伤害牺牲节奏。", time: "01:06", selected: true },
  { id: 4, author: "一诺训练营", title: "一技能命中后，别急着拉：先判断队友距离", tag: "连招", accent: "#f5c451", likes: "7,821", take: "控制链的价值取决于队友能否跟上，不是手速。", time: "00:27", selected: false },
  { id: 5, author: "中路观察员", title: "逆风西施怎么支援？把河道换成野区安全线", tag: "支援", accent: "#a986ff", likes: "1.2万", take: "逆风不走无视野河道，用更长路线换存活。", time: "00:52", selected: false },
  { id: 6, author: "五排研究所", title: "西施配什么打野最好抓？看完这张控制表", tag: "阵容", accent: "#ff8a5c", likes: "5,206", take: "有稳定突进的队友，西施才适合主动找远距离机会。", time: "00:41", selected: false },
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
  const video = videos[index];
  const selectedVideos = useMemo(() => videos.filter((v) => selected.includes(v.id)), [selected]);

  const toggleVideo = (id: number) => setSelected((old) => old.includes(id) ? old.filter((x) => x !== id) : old.length < 5 ? [...old, id] : old);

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
            <div className="video-art"><div className="map-grid"/><div className="hero-orb">施</div><div className="skill-ring one"/><div className="skill-ring two"/><span className="moment">关键决策 · {video.time}</span></div>
            <div className="video-copy">
              <strong>@{video.author}</strong><p>{video.title}</p><div><span>王者荣耀</span><span>西施</span><span>{video.tag}</span></div>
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
            <div className="source-row"><span style={{background: video.accent}}>▶</span><div><b>{video.author}</b><small>《王者荣耀》· 西施 · {video.tag}</small></div><em>分析完成</em></div>
            <div className="verdict"><label><i/> 30 秒结论</label><h1>{video.take}</h1><p>适合 <b>会基础操作</b>、想提升中路支援节奏的玩家。</p><div className="confidence">置信度：高 <span>字幕、画面与操作节点一致</span></div></div>
            <div className="section-title"><b>照着做，只记 3 步</b><button>纠正内容</button></div>
            <ol className="steps"><li><b>1</b><div><strong>先清完当前兵线</strong><span>不要用支援换一整波线</span></div><time onClick={() => alert("已定位到视频 00:18")}>00:18 ↗</time></li><li><b>2</b><div><strong>看小地图与河道视野</strong><span>确认队友能接应，再选支援路线</span></div><time>00:34 ↗</time></li><li><b>3</b><div><strong>一轮技能后及时回线</strong><span>不强求击杀，拿到节奏就走</span></div><time>00:57 ↗</time></li></ol>
            <details open><summary>适用条件与放弃条件 <span>⌄</span></summary><div className="conditions"><div><i className="yes">✓</i><p><b>适合照做</b><span>己方边路有控制；河道视野安全；兵线已处理</span></p></div><div><i className="no">×</i><p><b>这次先放弃</b><span>敌方多人消失；队友血量过低；回线会损失大量兵线</span></p></div></div></details>
            <div className="evidence"><span>信息来源</span><b>视频画面＋字幕</b><small>版本信息：2026.07 · 待游戏内核实</small></div>
            <div className="related-head"><div><b>同主题攻略</b><span>已选 {selected.length}/5 条进行辨别</span></div><button onClick={() => setView("compare")}>查看对比 →</button></div>
            <div className="related-list">{videos.slice(0, 4).map((v) => <button key={v.id} className={selected.includes(v.id) ? "checked" : ""} onClick={() => toggleVideo(v.id)}><i>{selected.includes(v.id) ? "✓" : "+"}</i><span style={{background:v.accent}}>▶</span><p><b>{v.author}</b><small>{v.take}</small></p></button>)}</div>
          </div>
          <div className="panel-actions"><button className="ghost" onClick={() => alert("可粘贴链接或上传 MP4 / MOV / WebM")}>＋ 添加视频</button><button className="primary" onClick={() => setView("task")}>下一局试试 <span>→</span></button></div>
        </aside>}
      </section>}

      {view === "compare" && <section className="page compare-page">
        <div className="page-title"><div><button onClick={() => setView("feed")}>← 返回视频</button><h1>这几条攻略，到底听谁的？</h1><p>AI 不替你判输赢，先解释观点背后的适用条件。</p></div><div className="avatars">{selectedVideos.map(v=><i key={v.id} style={{background:v.accent}}>{v.author[0]}</i>)}<span>{selected.length} 条视频</span></div></div>
        <div className="compare-grid">
          <div className="compare-main">
            <article className="consensus"><label>✓ 共同结论</label><h2>先建立清线后的支援节奏，再追求高风险收益</h2><p>3 条攻略都强调：中路支援的前提是处理兵线和确认队友位置。</p><div className="source-tags">{selectedVideos.map(v=><span key={v.id}>▶ {v.time}</span>)}</div></article>
            <article className="conflict"><label>⚡ 发现 1 组观点冲突</label><h2>第一件装备：回响之杖，还是冷静之靴？</h2><div className="versus"><div><span>方案 A</span><h3>先回响，放大游走收益</h3><p>适合：顺风、清线快、队友能配合抓人</p><small>来源：小林教练 · 00:48</small></div><b>VS</b><div><span>方案 B</span><h3>先冷静之靴，稳定技能循环</h3><p>适合：均势或逆风、对线压力高、刚练西施</p><small>来源：阿哲上王者 · 01:06</small></div></div><div className="ai-note"><b>✦ AI 怎么看</b><p>冲突来自局势与熟练度不同，不是简单的谁对谁错。以你“会基础操作”的条件，方案 B 容错更高。</p></div></article>
          </div>
          <aside className="selection"><h3>本次对比</h3><p>选择 2—5 条同主题视频</p>{videos.map(v=><button key={v.id} onClick={()=>toggleVideo(v.id)} className={selected.includes(v.id)?"selected":""}><i>{selected.includes(v.id)?"✓":"＋"}</i><span style={{background:v.accent}}>{v.author[0]}</span><div><b>{v.author}</b><small>{v.tag} · {v.time}</small></div></button>)}<button className="primary" onClick={()=>setView("task")}>用推荐方案生成实战卡 →</button></aside>
        </div>
      </section>}

      {view === "task" && <section className="page task-page">
        <div className="page-title"><div><button onClick={() => setView("compare")}>← 返回对比</button><h1>下一局，只练这一件事</h1><p>根据你的条件，把多条攻略压成一个可验证任务。</p></div><button className={`quick-toggle ${quick?"on":""}`} onClick={()=>setQuick(!quick)}><i/> 10 秒快速模式</button></div>
        <div className="task-layout">
          {!quick && <aside className="preferences"><span>01 · 个人条件</span><h3>让建议更适合你</h3><label>英雄熟练度</label><div className="chips">{["刚开始","会基础操作","熟练"].map(x=><button className={level===x?"active":""} onClick={()=>setLevel(x)} key={x}>{x}</button>)}</div><label>本次学习目标</label><div className="chips">{["学出装","学连招","学对线","学支援"].map(x=><button className={goal===x?"active":""} onClick={()=>setGoal(x)} key={x}>{x}</button>)}</div><label>训练强度</label><select><option>简单尝试</option><option>正常练习</option><option>进阶挑战</option></select><small>你的选择仅保存在当前设备</small></aside>}
          <article className={`practice-card ${quick?"quick":""}`}><div className="card-top"><span>待实践 · 西施 / 中路</span><b>基于 {selected.length} 条攻略</b></div><div className="task-number">NEXT <strong>01</strong></div><label>你的单一训练目标</label><h1>四级前，完成一次<br/><em>不亏线的有效支援</em></h1><p className="why">这是多条攻略的共同基础，也适合“{level}”阶段。下一局不要求击杀，只验证支援时机。</p><div className="task-points"><div><b>触发</b><p>清完当前兵线，队友可接应，河道视野安全</p></div>{!quick&&<div><b>执行</b><p>看小地图 → 选安全路线 → 一轮技能后及时回线</p></div>}<div className="abort"><b>放弃</b><p>敌方多人消失，或回线将损失大量兵线</p></div><div><b>成功</b><p>完成一次不亏线的支援，不强求击杀</p></div></div>{!quick&&<div className="card-sources">来源证据 <span>00:18</span><span>00:34</span><span>01:06</span></div>}<button className="start" onClick={()=>setFeedback("ready")}>{feedback==="ready"?"已放入待实践 · 开局前再看":"保存任务，下一局试试 →"}</button></article>
          {!quick && <aside className="feedback"><span>02 · 局后反馈</span><h3>练完回来，只回答一件事</h3><p>这局是否执行了任务？不根据输赢判断攻略效果。</p>{["做到了","没做到","这局不适合"].map(x=><button key={x} className={feedback===x?"active":""} onClick={()=>setFeedback(x)}>{x}<i>→</i></button>)}{feedback&&feedback!=="ready"&&<div className="thanks">✓ 已记录，下张任务会根据反馈调整</div>}<div className="streak"><b>3</b><span>连续练习<br/><small>本周已尝试 2 个主题</small></span></div></aside>}
        </div>
      </section>}

      {view === "profile" && <section className="page profile-page"><div className="page-title"><div><h1>你的实战学习进度</h1><p>收藏不是终点，执行过的攻略才会留在这里。</p></div></div><div className="stats"><article><span>本周练习</span><b>3</b><small>连续 3 次有反馈</small></article><article><span>已尝试主题</span><b>2</b><small>支援 · 出装</small></article><article><span>待实践</span><b>1</b><small>西施 / 中路</small></article></div><article className="library"><h2>最近任务</h2><div><i>01</i><p><b>四级前完成一次不亏线的有效支援</b><span>西施 · 支援 · 待实践</span></p><button onClick={()=>setView("task")}>打开任务 →</button></div><div><i>✓</i><p><b>一技能命中后，确认队友距离再拉</b><span>西施 · 连招 · 已做到</span></p><button>查看复盘 →</button></div></article></section>}
    </main>
  );
}
