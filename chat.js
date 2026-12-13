/* Node conversations use the course proxy. Reading and practice also work offline. */
(function () {
  "use strict";
  const single = [
    null,
    ["菲茨定律","两个按钮都要沿水平方向点击，按钮中心与起点的距离相同。哪项改动最可能缩短瞄准动作的平均用时？","增加按钮在水平方向的有效宽度。","把按钮标题改成大写。","只增加按钮的垂直高度。","想想目标宽度是沿哪个方向测量的。","沿动作方向增加有效宽度，能降低难度指数。仅换文字形式主要影响识别。","19"],
    ["实验变量与因果识别","甲班用新版界面，乙班用旧版，甲班更快。要判断差异是否来自界面，怎样调整设计？","让两班学生在各自班内随机分配到两个版本。","保持每班只用一个版本，增加每班人数。","只保留每班反应最快的十名同学。","检查班级与界面版本有没有始终一起变化。","在班内随机分配，使班级与版本不再完全重合，再比较同一班里两个版本的差异。","83–86、90"],
    ["混淆矩阵与条件概率","某次校对有 30 条含错文本、70 条无错文本，学生找对 24 条，又误报 7 条。击中率和虚报率各是多少？","80% 和 10%。","24% 和 7%。","约 77% 和 10%。","先按文本实际是否有错分组，分别确定分母。","含错文本中找对 24/30。无错文本中误报 7/70。把所有试次放在同一个分母里会改变指标含义。","113–115、117"],
    ["基率与精确率—召回率曲线","1000 次提交里，10 次确有问题，其中 9 次触发提醒；另有 99 次正常提交也触发了提醒。收到提醒后确有问题的比例是多少？","约 8.3%。","90%。","10%。","分母是收到提醒的次数。","9 次真提醒和 99 次误提醒共 108 次。精确率为 9/108；9/10 则回答确有问题时能否检出。","160–165"],
    ["SEEV 的四个因素","把用户要来回核对的两个读数并排放置，任务内容和更新速度都没变。SEEV 哪个因素最直接改变？","转移视线的努力。","事件发生的期望。","读数的任务价值。","分别考虑看一眼要付出的代价、信息更新速度和错过的后果。","两处读数靠近后，往返取样的动作代价通常降低。任务优先级和事件频率可以保持不变。","34–41"],
    ["低出现率与搜索终止","把某类目标的出现率从常见调为罕见，观察到漏报变多。接下来怎样区分敏感性变化与判断标准变化？","同时计算击中率与虚报率，估计 d′ 和 c，再看搜索时间。","只看正确检出的总次数。","只问学生是否觉得自己更认真。","想想报告“有”变少可能有哪些原因。","低出现率会改变目标机会数，也可能改变报告倾向、搜索终止或可辨性。按真实状态计算两类条件率才有助于区分。","101–102"],
    ["图形知觉与编码精度","需要学生精确比较六个班的到课率，哪种展示更直接支持这项判断？","在同一数轴上标出六个班各自的位置。","把每个班的到课率分别画成球体的体积。","给每个班一块色相不同的色斑，省略刻度。","比较任务需要把每个数值放进一个共同参照系。","同一尺度上的位置支持直接比较。体积和没有有序参照的色相增加估数困难。","145–147、155–157"],
    ["“你在这里”地图的放置","读者面向南，眼前是北向上的校园图。现实中右手边的体育馆出现在图上哪侧？","左侧。","右侧。","上方。","先把身体的右侧换成地理方向。","面朝南时，身体右侧对应西。北向上地图把西放在左边，这里需完成一次参照系转换。","181–187"],
    ["识别、回忆与菜单层级","产品要把八个可见选项改成多级菜单，理由是人的记忆广度大约为七。最适合先做什么？","让用户用两版菜单查找同一目标，比较耗时、误选和回退。","直接拆成四层，每一层都安排两个选项。","只测用户闭眼数到七要多久。","先判断任务需要即时回忆还是看着界面识别。","可见选项可反复查看。加深层级会改变搜索、定位与返回成本，需用实际查找任务验证。","22–23"],
    ["多重资源理论的四个维度","学生一边读复杂论证，一边听另一段口头论证。输入通道不同，为什么仍可能相互干扰？","两项任务都需要言语理解与中央加工。","声音会直接遮住屏幕上的文字。","只有双耳同时接收声音才可能发生干扰。","区分信息进入的感官通道和理解信息的编码方式。","眼睛和耳朵分开接收，两段论证仍争用言语加工和注意控制。错开呈现是一个可验证的设计方案。","10–13"]
  ];
  const storeKey="engpsy.glass.study.v1";
  const empty=()=>({visits:{},attempts:[],draft:null,byNode:{}});
  const record=empty();
  let volatile=false;
  try {
    const old=JSON.parse(localStorage.getItem(storeKey)||"null");
    if(old && typeof old.visits==="object" && old.visits)record.visits=old.visits;
    if(old && Array.isArray(old.attempts))record.attempts=old.attempts.filter(a=>a && a.id && typeof a.correct==="boolean");
    if(old && old.byNode && typeof old.byNode==="object")record.byNode=old.byNode;
    if(old && old.draft && old.draft.id && !old.draft.done)record.draft=old.draft;
  } catch (_) {volatile=true}
  const sessions=new Map();
  const dialoguePrefix="engpsy.glass.dialogue.v1.";
  const dialogueCache=new Set();
  let dialogueGeneration=0;
  const reviewSessions=new Map();
  let view="",nodeId="",quizPage=null,confirmClear=false;
  const el=id=>document.getElementById(id);
  const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const nodes=()=>Object.values(window.nodes||{});
  const find=id=>window.nodes?.[id];
  const hasChapter=n=>!!window.chapterQuizzes[n?.w];
  const week=n=>window.weeks?.[n]?.short||window.weeks?.[n]?.title||"";
  const weekLabel=n=>`第 ${Number(n)} 周`;
  const stamp=t=>new Date(t).toLocaleString("zh-CN",{month:"numeric",day:"numeric",hour:"2-digit",minute:"2-digit",hour12:false});
  const pageHint=n=>`${weekLabel(n.w)}讲义 · 第 ${String(n.pages||"").replace(/,/g,"、")} 页`;
  const iconSend='<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5m-6 6 6-6 6 6"/></svg>';
  function save(){try{localStorage.setItem(storeKey,JSON.stringify(record))}catch(_){volatile=true}}
  function hasDialogue(id){
    if(dialogueCache.has(id))return true;
    try{return localStorage.getItem(dialoguePrefix+id)==="1"}catch(_){return false}
  }
  function updateDialogueMap(id){
    window.dispatchEvent(new CustomEvent("study-dialogue-change",{detail:id}));
  }
  function rememberDialogue(id){
    if(!find(id)||hasDialogue(id))return;
    dialogueCache.add(id);
    try{localStorage.setItem(dialoguePrefix+id,"1")}catch(_){volatile=true}
    updateDialogueMap(id);
  }
  function clearDialogues(){
    dialogueGeneration++;dialogueCache.clear();
    try{for(const node of nodes())localStorage.removeItem(dialoguePrefix+node.id)}catch(_){volatile=true}
    updateDialogueMap(null);
  }
  window.addEventListener("storage",event=>{
    if(event.key===null){dialogueCache.clear();updateDialogueMap(null);return}
    if(!event.key.startsWith(dialoguePrefix))return;
    const id=event.key.slice(dialoguePrefix.length);
    if(event.newValue==="1")dialogueCache.add(id);else dialogueCache.delete(id);
    updateDialogueMap(id);
  });
  function go(route,id){if(typeof window.go==="function")window.go(route,id)}
  function action(act,label,style="",data=""){return `<button type="button" data-sact="${esc(act)}" ${data} class="sy-btn ${style}">${label}</button>`}
  function remember(id) {
    const prior=record.visits[id] || {};
    record.visits[id]={time:Date.now(),count:(Number(prior.count)||0)+1};save();
  }
  function bind(host){host.onclick=respond}
  function newThread(){return {turns:[],draft:"",busy:false,error:"",open:false}}
  function thread(id){
    const review=reviewSessions.get(history.state?.studyReview);
    if(review?.review.topicId===id)return review;
    if(!sessions.has(id)) sessions.set(id,newThread());
    return sessions.get(id);
  }
  const coursePrompts=["十周课程怎样从人的认知特点走到设计决策？","第 5 周和第 10 周怎样解释同一个双任务现象？","如何用一个校园案例区分敏感性与判定标准？"];
  const isCourse=()=>nodeId==="course";
  function courseChat(){
    view="chat";nodeId="course";renderChat(false);
  }
  function getPrompts(n){
    if(!n)return coursePrompts;
    if(n.prompts?.length)return n.prompts;
    const cue=n.leaves?.[0]||n.name;
    return ["怎样理解「"+cue+"」？","用一个生活例子解释"+n.name+"。",n.q?"请让我先自己回答这道题。"+n.q:"用新情境考一考我对"+n.name+"的理解。"];
  }
  function inline(text){return esc(text).replace(/\*\*([^\n*]+)\*\*/g,"<strong>$1</strong>")}
  function tableCells(line){
    const row=line.trim().replace(/^\|/,"").replace(/(?<!\\)\|$/,"");
    return row.split(/(?<!\\)\|/).map(cell=>cell.trim().replace(/\\\|/g,"|"));
  }
  function format(text,replySections=false){
    const lines=String(text??"").split(/\r?\n/), blocks=[], paragraph=[];
    function flush(){if(paragraph.length)blocks.push(paragraph.splice(0).map(inline).join("<br>"))}
    let fenced=false;
    for(let i=0;i<lines.length;i++){
      const line=lines[i];
      if(/^\s*(?:\x60{3}|~{3})/.test(line))fenced=!fenced;
      const heading=replySections&&!fenced&&line.match(/^#{1,6}\s+(.+)$/);
      if(heading){flush();blocks.push('<h3 class="sy-reply-heading">'+inline(heading[1])+'</h3>');continue}
      const headings=tableCells(line);
      const separators=lines[i+1]?tableCells(lines[i+1]):[];
      if(fenced||headings.length<2||headings.length!==separators.length||!separators.every(value=>/^:?-{3,}:?$/.test(value))){
        paragraph.push(line);continue;
      }
      flush();i++;
      const rows=[];
      while(i+1<lines.length&&lines[i+1].includes("|")){
        const cells=tableCells(lines[i+1]);if(cells.length!==headings.length)break;
        rows.push("<tr>"+cells.map(cell=>"<td>"+inline(cell)+"</td>").join("")+"</tr>");i++;
      }
      const head=headings.map(cell=>'<th scope="col">'+inline(cell)+"</th>").join("");
      blocks.push('<div class="sy-table-scroll" tabindex="0" role="region" aria-label="回答中的表格，可横向滚动"><table><thead><tr>'+head+"</tr></thead><tbody>"+rows.join("")+"</tbody></table></div>");
    }
    flush();return blocks.join("");
  }
  function lectureCitation(w, citation){
    const book=window.weeks[w]?.book;
    const match=/第 ([0-9、,–—\- ]+) 页$/.exec(citation);
    if(!book||!match)return esc(citation);
    const file=encodeURIComponent(book.replace(/\.md$/,".html"));
    const ranges=match[1].replace(/\d+(?:[-–—]\d+)?/g, range=>{
      const first=parseInt(range,10);
      const href="工程心理学_W01-W10/讲义原页/"+file+"#pdf-page-"+String(first).padStart(4,"0");
      return '<a href="'+href+'" target="_blank" rel="noopener noreferrer">'+range+'</a>';
    });
    return esc(citation.slice(0,match.index))+"第 "+ranges+" 页";
  }
  function sourceLinks(n){
    const arr=(n.refs||[]).map(x=>typeof x==="string"?x:x?.doi).filter(x=>typeof x==="string"&&/^10\.\d{4,9}\//.test(x));
    if(hasChapter(n))return arr.map(doi=>{
      const paper=window.chapterPapers[doi];
      return `<a href="https://doi.org/${esc(doi)}" title="${esc(paper.title)}" target="_blank" rel="noopener noreferrer">${esc(paper.author)}（${paper.year}）· 查看论文 ↗</a>`;
    }).join(" ");
    return arr.map(x=>`<a href="https://doi.org/${esc(x)}" target="_blank" rel="noopener noreferrer">DOI ${esc(x)}</a>`).join(" ");
  }
  function chat(id){
    const n=find(id); if(!n) return go("map");
    remember(id);
    view="chat";nodeId=id;renderChat(false);
  }
  function guideSource(source){
    const title=esc(source.title), where=source.location?esc(source.location):"";
    const link=String(source.link||"");
    const safeLink=/^(?:https?:\/\/|(?:\.\.?\/)?[^:/?#]+\/|#)/i.test(link)&&!link.startsWith("//")&&!link.includes("\\");
    return `<li>${safeLink?`<a href="${esc(link)}" target="_blank" rel="noopener noreferrer">${title}</a>`:title}${where?`<small>${where}</small>`:""}</li>`;
  }
  function lessonGuide(turn,i,pending){
    const g=turn.guide;if(!g)return "";
    const sources=Array.isArray(g.sources)?g.sources.filter(x=>x&&x.title):[];
    const expanded=turn.guideOpen??pending;
    return `<details class="sy-guide" data-lesson-guide data-turn="${i}" data-status="${pending?"pending":turn.failed?"failed":"ready"}" ${expanded?"open":""}>
      <summary><span class="sy-guide-mark" aria-hidden="true"></span><strong>本次辅导说明</strong><span class="sy-guide-state">${pending?"正在准备回复":turn.failed?"未收到回复":"查看本轮安排"}</span></summary>
      <div class="sy-guide-body"><dl><dt>提问重点</dt><dd data-guide-task>${esc(g.task)}</dd>
      <dt>提供给导师的材料</dt><dd data-guide-sources>${sources.length?`<ul>${sources.slice(0,2).map(guideSource).join("")}</ul>${sources.length>2?`<details class="sy-extra" data-more-sources="${i}" ${turn.sourcesOpen?"open":""}><summary>其余 ${sources.length-2} 项材料</summary><ul>${sources.slice(2).map(guideSource).join("")}</ul></details>`:""}`:"本轮未附课程材料"}</dd>
      <dt>讲解方式</dt><dd data-guide-approach>${esc(g.approach)}</dd></dl></div></details>`;
  }
  function renderChat(scrollDown) {
    const host=el("chat"), n=find(nodeId), s=thread(nodeId);
    if((!n&&!isCourse())||!host)return;
    const priorScroll=host.querySelector(".sy-scroll")?.scrollTop||0;
    const broad=isCourse();
    const title=broad?"课程问答":n.name;
    const message=broad?"可以梳理十周课程的主线，也可以比较不同章节对同一现象的解释。":n.core;
    const prompts=broad?coursePrompts:n.prompts||["怎样理解「"+(n.leaves?.[0]||n.name)+"」？","用生活例子讲讲"+n.name+"。","用本节点的问题考考我。"];
    const rows=s.turns.map((m,i)=>`<article class="sy-turn ${m.role==="user"?"sy-user":"sy-ai"}"><span class="sy-role">${m.role==="user"?"你":"学习导师"}</span><div>${format(m.content,hasChapter(n)&&m.role==="assistant")}</div></article>${m.role==="user"?lessonGuide(m,i,s.busy&&i===s.turns.length-1):""}`).join("");
    const material=broad?`<details class="sy-material" ${s.open?"open":""}><summary><b>十周课程目录</b><span>本地课程材料</span></summary><ol class="sy-weekindex">${Object.values(window.weeks||{}).filter(w=>w&&w.w).map(w=>`<li><b>${esc(w.short||w.title)}</b><p>${esc(w.intro)}</p></li>`).join("")}</ol></details>`:`<details class="sy-material" ${s.open?"open":""}><summary><b>${hasChapter(n)?"看例子和研究依据":"概念速读"}</b><span>本地课程材料</span></summary><p>${format(n.core)}</p>${hasChapter(n)&&n.evidence?`<p><b>怎样检验这个说法</b>　${format(n.evidence)}</p>`:""}${n.case?`<p><b>应用举例</b>　${format(n.case)}</p>`:""}${n.trap?`<p><b>${hasChapter(n)?"容易混在哪儿":"辨析"}</b>　${format(n.trap)}</p>`:""}<small>${lectureCitation(n.w,pageHint(n))}</small><div class="sy-sources">${sourceLinks(n)}</div></details>`;
    const welcome=s.turns.length===0?`<section class="sy-welcome"><h2>${hasChapter(n)?"你想先问什么？":"从哪里开始？"}</h2><div class="sy-prompts">${prompts.map((p,i)=>action("prompt",esc(p),"sy-chip",`data-ix="${i}"`)).join("")}</div></section>`:"";
    const transcript=`<div class="sy-scroll" tabindex="0" aria-label="概念与对话记录"><div class="sy-conversation">
        ${s.review?`<div class="sy-review-mode" data-review-mode data-review-topic="${esc(s.review.topicId)}"><div><b>本题复盘</b><small>${esc(s.review.topic)} · ${s.review.hintUsed?"提示后作答":"本题未点提示"}</small></div>${action("leaveReview","切回知识点对话","sy-link")}</div>`:""}
        ${welcome}
        <div class="sy-transcript" aria-live="polite" aria-relevant="additions">${rows}${s.busy?'<p class="sy-pending" role="status">导师正在回复…</p>':""}</div>
        ${s.error?`<div class="sy-offline" role="status"><strong>暂未收到导师回复</strong><p>${esc(s.error)}。可以展开${broad?"十周课程目录":hasChapter(n)?"「看例子和研究依据」":"概念速读"}，或稍后重试。</p>${action("retry","重新发送")}</div>`:""}
      </div></div>`;
    const dock=`<div class="sy-dock"><div class="sy-dock-inner">
        <form class="sy-compose"><label class="sy-sr" for="sy-input">向导师提问</label><textarea id="sy-input" rows="1" maxlength="4000" placeholder="${broad?"问一个关于工程心理学的问题…":"关于这个概念，你想问什么？"}">${esc(s.draft)}</textarea><button class="sy-send" type="submit" aria-label="发送消息" ${s.busy||!s.draft.trim()?"disabled":""}>${iconSend}</button></form>
        <small class="sy-disclosure">课程服务会记录问答，请勿输入姓名、学号等个人信息。Shift + Enter 换行。</small>
      </div></div>`;
    if(broad){
      const courseArt=["atlasArt0","atlasArt1","atlasArt2","atlasArt3"]
        .map(id=>`<span>${el(id).innerHTML}</span>`).join("");
      host.innerHTML=`<article class="node-detail course-session${s.turns.length?" has-turns":""}">
        <div class="node-bar"><button type="button" data-sact="overview" class="node-back" aria-label="返回课程总览"><span aria-hidden="true">←</span> 返回课程总览</button></div>
        <div class="node-spread">
          <section class="node-note">
            <p class="course-period">工程心理学 · 第 1–10 周</p>
            <h1>${esc(title)}</h1>
            <div class="node-copy"><p>${esc(message)}</p></div>
            <div class="course-strip" aria-hidden="true">${courseArt}</div>
            ${material}
          </section>
          <section class="node-dialogue">${transcript}${dock}</section>
        </div>
      </article>`;
    }else{
      const copy=esc(message).replace(/([？?])(?=.{12})/u,"$1</p><p>");
      const illustration=window.studyNodeFigure(n.id);
      host.innerHTML=`<article class="node-detail${s.turns.length?" has-turns":""}">
        <div class="node-bar">
          <button type="button" class="node-back" data-sact="${hasChapter(n)?"week":"map"}" aria-label="${hasChapter(n)?"返回"+weekLabel(n.w)+"知识点":"返回知识图谱"}"><span aria-hidden="true">←</span> ${weekLabel(n.w)} · ${esc(week(n.w))}</button>
          ${s.review?action("reviewQuiz","回到刚才的小测","sy-float"):action("quiz",`<span aria-hidden="true">✎</span> ${weekLabel(n.w)}小测`,"sy-float")}
        </div>
        <div class="node-spread">
          <section class="node-note">
            <h1>${esc(title)}</h1><div class="node-copy"><p>${copy}</p></div>
            <figure class="node-figure" data-study-figure="${esc(n.id)}">${illustration}</figure>
            ${material}
          </section>
          <section class="node-dialogue">${transcript}${dock}</section>
        </div>
      </article>`;
    }
    bind(host);
    host.querySelectorAll("[data-lesson-guide] > summary, [data-more-sources] > summary").forEach(summary=>{
      summary.onclick=()=>{const d=summary.parentElement, more=d.hasAttribute("data-more-sources"), i=Number(more?d.dataset.moreSources:d.dataset.turn);s.turns[i][more?"sourcesOpen":"guideOpen"]=!d.open};
    });
    host.querySelector(".sy-material").ontoggle=ev=>{s.open=ev.currentTarget.open};
    const input=host.querySelector("textarea");
    input.oninput=()=>{s.draft=input.value;host.querySelector(".sy-send").disabled=s.busy||!s.draft.trim()};
    input.onkeydown=ev=>{if(ev.key==="Enter"&&!ev.shiftKey&&!ev.isComposing&&ev.keyCode!==229){ev.preventDefault();if(!s.busy)host.querySelector("form").requestSubmit()}};
    host.querySelector("form").onsubmit=ev=>{ev.preventDefault();const value=input.value.trim();if(value&&!s.busy)send(nodeId,value,false)};
    const scroll=host.querySelector(".sy-scroll");scroll.scrollTop=scrollDown?scroll.scrollHeight:priorScroll;
    if(scrollDown==="answer"){
      const guide=Array.from(host.querySelectorAll("[data-lesson-guide]")).at(-1);
      if(guide)scroll.scrollTop+=Math.min(0,guide.getBoundingClientRect().top-scroll.getBoundingClientRect().top-8);
    }
    adjustHeight();
  }
  function adjustHeight(){if(view==="chat"){const host=el("chat");if(host&&!host.hidden)host.style.setProperty("--sy-head",Math.max(0,host.getBoundingClientRect().top)+"px")}}
  window.addEventListener("resize",adjustHeight,{passive:true});
  async function send(id,question,retry){
    const s=thread(id);if(s.busy)return;
    const generation=dialogueGeneration;
    if(!retry){s.turns.push({role:"user",content:question});s.draft=""}
    s.error="";s.busy=true;
    const last=s.turns[s.turns.length-1];
    if(!last||last.role!=="user"){s.busy=false;return}
    delete last.failed;
    const history=s.turns.filter(m=>!m.failed).map(({role,content})=>({role,content}));
    const shown=()=>view==="chat"&&nodeId===id&&thread(id)===s&&!el("chat").hidden;
    if(shown())renderChat(true);
    try {
      if(typeof window.courseReply!=="function"||typeof window.prepareLesson!=="function")throw Error("课程模型服务尚未连接");
      const prepared=await window.prepareLesson(id,history,s.review||null);
      last.guide=prepared.guide;
      if(shown())renderChat(true);
      const content=await window.courseReply(id,history,prepared);
      if(typeof content!=="string"||!content.trim())throw Error("课程服务返回了空内容");
      s.turns.push({role:"assistant",content});
      if(generation===dialogueGeneration&&(!s.review||s.review.topicId===id))rememberDialogue(id);
    } catch(err){
      last.failed=true;
      s.error=String(err?.message||"连接课程服务时遇到问题").slice(0,170).replace(/[。；;]+$/,"");
    } finally {s.busy=false;if(shown())renderChat("answer")}
  }
  function chapterNode(n,pool){
    const expected=single[+n.w]?.[0];
    return pool.find(x=>x.name===expected)||n;
  }
  const workloadItems=[
    ["NASA-TLX 的维度与计分","六个维度的评分依次为 60、30、80、40、50、40，方向均已统一。Raw-TLX 是多少？","50。","300。","缺少配对权重，无法计算 Raw-TLX。","先确认题目用的是等权还是加权版本。","Raw-TLX 使用等权平均，六项合计 300，除以 6 得 50。只有原版加权计分才需要配对权重。","14–16"],
    ["恢复滞后与目标重建","一条消息在第 20 秒处理完，第 26 秒重新编辑原文，第 38 秒才恢复原有速度。首步恢复滞后是多少？","6 秒。","18 秒。","38 秒。","确定中断结束时刻，再定位原任务的第一个有效动作。","首步恢复滞后为 26−20＝6 秒。恢复原有速度经历 18 秒，对应另一种衡量口径。","19–20"],
    ["报警疲劳与可行动率","学习平台共发出 60 条提醒，其中 12 条需要处理。本周另有 3 件需处理的事项完全没被提醒。提醒的可行动率是多少？","20%。","80%。","25%。","问题问发出的提醒里有多少值得处理。","以已发出的 60 条为分母，可行动率是 12/60＝20%。另有 3 件漏报，若每件只提醒一次，检出率为 12/15＝80%。","21、23"],
    ["绩效解离、过载与欠载","两版任务的正确率一样高，新版的次任务表现更差、自评努力更高。哪项解释最值得检验？","学生可能付出更多努力来维持主任务成绩。","两版负荷完全相等。","这些数据已经证明学生的基本能力下降。","正确率反映结果，努力和备用处理能力也能提供信息。","多项指标提示成本可能转移到额外努力和次任务，但仍应排除优先级和材料变化。","15–17"],
    ["中断时机与四种协调方式","系统先显示一个可延后的提醒，学生自己决定何时打开。这个通知采用了哪种协调方式？","协商式。","中介式。","排程式。","考虑具体处理时机是由学生、系统还是预定日程决定的。","协商式由用户选择处理时机。中介式由系统判断合适时机，排程式则按预定时段集中处理。","19–20、23"]
  ];
  function makeWeekQuestion(n,item,key,pool){
    const target=pool.find(x=>x.name===item[0]);
    return {key,title:item[1],options:item.slice(2,5),hint:item[5],why:item[6],source:weekLabel(n.w)+"讲义 · 第 "+item[7]+" 页",topicId:target?.id,target:target?.name||item[0]};
  }
  function cardQuestion(topic,pool){
    const wrong=pool.filter(x=>x.id!==topic.id&&x.answer&&x.answer!==topic.answer)
      .sort((a,b)=>Number(b.group===topic.group)-Number(a.group===topic.group));
    const alternatives=Array.from(new Set(wrong.map(x=>x.answer))).slice(0,2);
    if(alternatives.length<2)return null;
    const cues=(topic.leaves||[]).slice(0,2).join("、");
    return {key:"node/"+topic.id,title:topic.q,options:[topic.answer,...alternatives],hint:cues?"先考虑「"+cues+"」在题目里的含义。":"先圈出题目要解释的机制和测量条件。",why:topic.answer,source:pageHint(topic),topicId:topic.id,target:topic.name};
  }
  const chapterDraftKey=w=>`week/${w}/v2`;
  const chapterItems=new Map([
    ...Object.entries(window.previousChapterQuestions||{}),
    ...Object.values(window.chapterQuizzes).flat().map(q=>[q.key,q])
  ]);
  // Earlier v2 drafts stored only an index. Pin those drafts to the questions
  // the learner actually saw, including a selected but unsubmitted answer.
  for(const draft of [...Object.values(record.byNode),record.draft]){
    if(draft?.edition!=="v2"||Array.isArray(draft.questionKeys))continue;
    const bank=window.chapterQuizzes[find(draft.id)?.w];
    if(bank)draft.questionKeys=bank.map(q=>window.previousChapterKeys?.[q.key]||q.key);
  }
  function questions(n,st=quizPage){
    const w=+n.w;
    if(hasChapter(n) && st?.edition==="v2"){
      const bank=st.questionKeys.map(key=>chapterItems.get(key));
      if(bank.some(q=>!q||find(q.topicId)?.w!==w))return [];
      return bank.map(q=>({...q,target:find(q.topicId).name,source:weekLabel(w)+"讲义 · 第 "+q.pages.replace(/,/g,"、").replace(/-/g,"–")+" 页"}));
    }
    const pool=window.legacyCards[w]||nodes().filter(x=>+x.w===w && x.q && x.answer);
    if(window.legacyCards[w])n=pool.find(x=>x.id===n.id);
    const item=single[w], target=chapterNode(n,pool);
    const result=[], used=new Set([n.id,target.id]), groups=new Set([n.group,target.group]);
    const own=cardQuestion(n,pool);
    if(own)result.push(own);
    if(w===10){
      for(const item of workloadItems){
        if(item[0]===n.name)continue;
        result.push(makeWeekQuestion(n,item,"topic/10/"+item[0],pool));
        if(result.length===4)break;
      }
    }else{
      const append=topic=>{
        const q=cardQuestion(topic,pool);
        if(q){result.push(q);used.add(topic.id);groups.add(topic.group)}
      };
      for(const topic of pool){
        if(!used.has(topic.id)&&!groups.has(topic.group))append(topic);
        if(result.length===4)break;
      }
      for(const topic of pool){
        if(result.length>=4)break;
        if(!used.has(topic.id))append(topic);
      }
    }
    if(item)result.push(makeWeekQuestion(n,item,"week/"+w,pool));
    return result.map(q=>{
      const rotation=[...q.key].reduce((sum,c)=>sum+c.charCodeAt(0),0)%3;
      const arr=q.options.slice(rotation).concat(q.options.slice(0,rotation));
      return {...q,options:arr,correct:(3-rotation)%3};
    });
  }
  function attemptNode(a){
    if(find(a.topicId))return find(a.topicId);
    const w=find(a.id)?.w;
    const legacy=window.legacyCards[w]?.find(card=>card.name===a.target);
    return legacy?find(legacy.id):nodes().find(card=>card.w===w&&card.name===a.target);
  }
  function quizEvidence(q,a){
    const topic=attemptNode(a)||find(q.topicId);
    if(!topic||a.key!==q.key||(q.topicId?q.topicId!==topic.id:a.target!==topic.name)||a.correct!==(q.correct===a.pick)||!Number.isInteger(a.pick)||a.pick<0||a.pick>=q.options.length)return null;
    return {attemptKey:JSON.stringify([a.id,a.key,a.time]),questionKey:q.key,topicId:topic.id,topic:topic.name,
      question:q.title,options:q.options.slice(),selectedIndex:a.pick,selectedAnswer:q.options[a.pick],correctIndex:q.correct,
      correctAnswer:q.options[q.correct],explanation:q.why,correct:a.correct,hintUsed:a.assisted,hint:a.assisted?q.hint:null,source:q.source};
  }
  function discussQuestion(q,response){
    if(!response)return;
    const r=response.review||quizEvidence(q,response);
    if(!r||r.questionKey!==response.key||!find(r.topicId))return;
    let s=reviewSessions.get(r.attemptKey);
    const first=!s;
    if(first){s={...newThread(),review:r};reviewSessions.set(r.attemptKey,s)}
    s.quizId=nodeId;
    go("chat",r.topicId);
    history.replaceState({...history.state,studyReview:r.attemptKey},"");
    if(first)send(r.topicId,`请帮我复盘这道题。\n${r.question}\n我的选择是 ${String.fromCharCode(65+r.selectedIndex)}．${r.selectedAnswer}`,false);
  }
  function quiz(id,edition){
    const n=find(id);if(!n)return go("map");
    view="quiz";nodeId=id;confirmClear=false;
    const saved=record.byNode[id] || (record.draft?.id===id?record.draft:null);
    const legacy=saved&&!saved.edition&&!saved.done&&(saved.answers?.length||saved.picked!=null||Object.keys(saved.hints||{}).length);
    const lastWasLegacy=legacy&&record.draft?.id===id&&!record.draft.edition;
    const weekKey=chapterDraftKey(n.w);
    const chapter=hasChapter(n) && (edition==="v2" || (edition!=="v1" && !lastWasLegacy && (record.byNode[weekKey] || !legacy)));
    const key=chapter?weekKey:id;
    const currentDraft=record.draft;
    quizPage=chapter?(record.byNode[key] || (currentDraft?.edition==="v2" && find(currentDraft.id)?.w===n.w ? currentDraft : null)):saved;
    if(!quizPage||quizPage.done||!Array.isArray(quizPage.answers)||!quizPage.hints||!Number.isInteger(quizPage.index)||quizPage.index<0||quizPage.index>=questions(n,quizPage).length)
      quizPage={id,index:0,hints:{},answers:[],picked:null,done:false,...(chapter?{edition:"v2",questionKeys:window.chapterQuizzes[n.w].map(q=>q.key)}:{})};
    if(chapter && saved && !legacy && !saved.edition)delete record.byNode[id];
    quizPage.id=id;
    record.draft=quizPage;record.byNode[key]=quizPage;save();renderQuiz();
  }
  function renderQuiz(){
    const host=el("progress"), n=find(nodeId), list=questions(n), st=quizPage;
    const response=st.answers[st.index], snapshot=response?.review, used=!!st.hints[st.index];
    const q=snapshot?{key:snapshot.questionKey,title:snapshot.question,options:snapshot.options,correct:snapshot.correctIndex,
      target:snapshot.topic,why:snapshot.explanation,source:snapshot.source}:list[st.index];
    if(!q)return go("progress");
    const choices=q.options.map((option,i)=>{
      const chosen=response?response.pick===i:st.picked===i;
      const badge=response?(q.correct===i?"正确选项":chosen?"你的选择":""):"";
      return `<label class="sy-option ${response && (q.correct===i?"sy-good":chosen?"quiz-missed":"") || ""}"><input type="radio" name="sy-answer" value="${i}" ${chosen?"checked":""} ${response?"disabled":""}><span class="quiz-option-body"><b>${String.fromCharCode(65+i)}</b><span>${esc(option)}</span></span>${badge?`<small>${badge}</small>`:""}</label>`;
    }).join("");
    let editionNote="";
    if(hasChapter(n) && st.edition!=="v2")
      editionNote=`<p class="sy-edition">你上次做到这里。可以继续这份五题小测，也可以 ${action("newChapterQuiz","打开新版章节小测","sy-link")}。</p>`;
    else if(hasChapter(n) && record.byNode[n.id] && !record.byNode[n.id].done)
      editionNote=`<p class="sy-edition">${action("oldChapterQuiz","继续之前的五题小测","sy-link")}</p>`;
    else if(hasChapter(n) && st.index===0 && !response)
      editionNote='<p class="sy-edition">这份小测覆盖整周，可以分几次做。离开后，从本周任一节点都能接着答。</p>';
    host.innerHTML=`<article class="sy-col quiz-page"><div class="sy-crumb">${action("quizBack","‹ 返回节点对话","sy-link",'data-quiz-back aria-label="返回'+esc(n.name)+'的节点对话"')}<span>${weekLabel(n.w)}小测</span></div><div class="quiz-spread"><section class="quiz-question"><div class="sy-quizhead"><p class="sy-meta">${hasChapter(n)?"第 "+(st.index+1)+" 题 / 共 "+list.length+" 题":(st.index+1)+" / "+list.length}${st.edition==="v2"&&!response?"":"　·　"+esc(q.target)}</p><div class="quiz-meter" aria-hidden="true"><span style="width:${100*(st.index+1)/list.length}%"></span></div><h1>${esc(q.title)}</h1></div>${editionNote}</section><section class="quiz-answer"><fieldset class="sy-opts"><legend class="sy-sr">选一个答案</legend>${choices}</fieldset>
    ${response?`<div class="sy-feedback" role="status"><h2>${response.correct?"答对了":"这次答错了"} <small>${response.assisted?"提示后作答":hasChapter(n)?"本题未看提示":"独立作答"}</small></h2><p>${esc(q.why)}</p><small>${lectureCitation(n.w,q.source)}</small></div>
    <div class="sy-review-invite">${action("discussQuestion","和导师聊聊这道题","","aria-describedby=\"sy-share-note\"")}<small id="sy-share-note">${reviewSessions.has((response.review||quizEvidence(q,response))?.attemptKey)?"打开本次作答的对话，继续上次的复盘。":"点击即发送本题的题干与选项、你的选择、参考答案与解析、已查看的提示及课程出处。课程服务会记录问答。"}</small></div>
    ${action("next",st.index+1===list.length?"完成小测":"下一题","sy-primary")}`:
    `<div class="sy-hint">${used?`<b>提示</b>　${esc(q.hint)}`:action("hint","看一个提示","sy-link")}</div><button type="button" data-sact="submitQuiz" class="sy-btn sy-primary" ${st.picked===null?"disabled":""}>提交答案</button>`}
    </section></div><div class="sy-foot">${action("returnChat","返回当前节点对话","sy-link")}</div></article>`;
    bind(host);host.onchange=ev=>{if(ev.target.name==="sy-answer"&&!response){st.picked=Number(ev.target.value);save();host.querySelector('[data-sact="submitQuiz"]').disabled=false}};
  }
  function progress(){
    view="progress";confirmClear=false;renderProgress();
  }
  function chapterScore(number){
    let correct=0,answered=0,latest=null;
    for(const attempt of record.attempts){
      const question=chapterItems.get(attempt.key);
      if(!question || find(question.topicId)?.w!==number)continue;
      answered++;
      if(attempt.correct)correct++;
      if(attempt.last){
        latest={correct,answered};
        correct=0;
        answered=0;
      }
    }
    const draft=record.byNode[chapterDraftKey(number)] ||
      (record.draft?.edition==="v2" && find(record.draft.id)?.w===number ? record.draft : null);
    const total=draft?.questionKeys?.length || window.chapterQuizzes[number].length;
    const hasDraft=!!draft || answered>0;
    const percent=(right,count)=>Math.round(100*right/count)+"%";
    if(latest){
      const detail=hasDraft ? `重做中 · 已答 ${answered} / ${total} 题` : `已完成 · 答对 ${latest.correct} / ${latest.answered} 题`;
      return `<strong>${percent(latest.correct,latest.answered)}</strong><small>${detail}</small>`;
    }
    if(!hasDraft)return "未开始";
    const rate=answered ? " · 正确率 "+percent(correct,answered) : "";
    return `<strong>未完成</strong><small>已答 ${answered} / ${total} 题${rate}</small>`;
  }
  function renderProgress(){
    const host=el("progress");
    const topics=nodes();
    const weeks=Object.keys(window.weeks).map(Number).sort((a,b)=>a-b);
    const recent=Object.keys(record.visits).filter(id=>find(id)).sort((a,b)=>record.visits[b].time-record.visits[a].time)[0];
    const open=record.draft && find(record.draft.id);
    const resume=open ? action("resumeQuiz","继续小测","ledger-resume") : recent ? action("resume","继续对话","ledger-resume",`data-id="${esc(recent)}"`) : action("map","打开知识图谱","ledger-resume");
    const canClear=recent || open || record.attempts.length || topics.some(node=>hasDialogue(node.id));
    const rows=weeks.map(number=>{
      const chapter=topics.filter(node=>node.w===number);
      const count=chapter.filter(node=>hasDialogue(node.id)).length;
      const percentage=chapter.length ? Math.round(100*count/chapter.length) : 0;
      const segments=chapter.map((_,index)=>index<count?'<i class="learnt"></i>':'<i></i>').join("");
      const active=open && open.w===number;
      return `<tr class="${active?"ledger-active":""}">
        <th scope="row"><span class="ledger-week">第 <i>${number}</i> 周</span><b>${esc(week(number))}</b></th>
        <td><div class="ledger-score"><strong>${percentage}<sup>%</sup></strong><span class="ledger-segments" aria-hidden="true">${segments}</span><span class="ledger-count">已学习 ${count} / ${chapter.length} 个节点</span></div></td>
        <td><div class="ledger-result"><span>${window.chapterQuizzes[number]?chapterScore(number):""}</span>${active?resume:""}</div></td>
      </tr>`;
    }).join("");
    host.innerHTML=`<article class="ledger sy-dashboard"><header><h1>学习中心</h1></header>
      <table><colgroup><col class="week-col"><col class="progress-col"><col></colgroup>
        <thead><tr><td></td><th scope="col"><h2>学习进度</h2><p>在知识点页面提问，收到导师回复就算学过。每个知识点只计一次。</p></th><th scope="col"><h2>掌握情况</h2><p>正确率按已答题目计算。重做期间，显示上次完成的成绩。</p></th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
      <footer class="ledger-foot">
        ${open?"":resume}
        <small>${volatile?"当前仅在本页保留学习记录。":"学习记录保存在当前浏览器。"} 浏览器中的对话副本随页面关闭或刷新清除。发出的问答会由课程服务记录。</small>
        ${canClear?`<div>${confirmClear?action("clear","确认清除学习记录")+" "+action("cancelClear","取消"):action("askClear","清除本地学习记录","sy-link")}</div>`:""}
      </footer></article>`;
    bind(host);host.onchange=null;
  }
  window.addEventListener("study-dialogue-change",()=>{
    if(view==="progress" && !el("progress").hidden)renderProgress();
  });
  function respond(ev){
    const b=ev.target.closest("[data-sact]");if(!b)return;
    const ac=b.dataset.sact;
    if(ac==="map")return go("map");
    if(ac==="overview")return go("overview");
    if(ac==="week")return go("week",find(nodeId).w);
    if(ac==="progress")return go("progress");
    if(ac==="resume")return go("chat",b.dataset.id);
    if(ac==="returnChat"||ac==="quizBack")return go("chat",nodeId);
    if(ac==="newChapterQuiz"||ac==="oldChapterQuiz")return quiz(nodeId,ac==="newChapterQuiz"?"v2":"v1");
    if(ac==="resumeQuiz" && record.draft)return go("quiz",record.draft.id);
    if(ac==="leaveReview"&&history.state?.studyReview){history.replaceState(null,"");return renderChat(false)}
    if(ac==="reviewQuiz"&&thread(nodeId).quizId)return go("quiz",thread(nodeId).quizId);
    if(ac==="quiz")return go("quiz",nodeId);
    if(ac==="prompt")return send(nodeId,getPrompts(find(nodeId))[Number(b.dataset.ix)],false);
    if(ac==="retry")return send(nodeId,"",true);
    if(ac==="askClear"||ac==="cancelClear"){confirmClear=ac==="askClear";return renderProgress()}
    if(ac==="clear"&&confirmClear){Object.assign(record,empty());reviewSessions.clear();clearDialogues();confirmClear=false;quizPage=null;save();return renderProgress()}
    if(view!=="quiz"||!quizPage)return;
    const st=quizPage, list=questions(find(nodeId)), q=list[st.index];
    if(ac==="discussQuestion")return discussQuestion(q,st.answers[st.index]);
    if(ac==="hint"&&!st.answers[st.index]){st.hints[st.index]=true;save();return renderQuiz()}
    if(ac==="submitQuiz"&&Number.isInteger(st.picked)&&!st.answers[st.index]){
      const owner=find(q.topicId)||nodes().find(x=>x.w===find(nodeId).w&&x.name===q.target);
      const ans={id:nodeId,topicId:owner?.id||nodeId,key:q.key,target:q.target,pick:st.picked,correct:st.picked===q.correct,assisted:!!st.hints[st.index],time:Date.now(),last:false};
      ans.review=quizEvidence(q,ans);
      st.answers.push(ans);record.attempts.push(ans);save();renderQuiz();el("progress").querySelector('[data-sact="next"]')?.focus();return;
    }
    if(ac==="next"&&st.answers[st.index]){
      if(st.index+1===list.length){const answer=st.answers[st.index],last=record.attempts.findLast(a=>a.key===answer.key&&a.time===answer.time);if(last)last.last=true;st.done=true;delete record.byNode[st.edition==="v2"?chapterDraftKey(find(st.id).w):st.id];record.draft=Object.values(record.byNode).at(-1)||null;save();return go("progress")}
      st.index++;st.picked=null;save();renderQuiz();el("progress").scrollIntoView({block:"start"});
    }
  }
  window.study={chat,courseChat,progress,quiz,hasDialogue};
})();
