// The host returns counters only. Never fetch conversation text to draw the dashboard.
const localDay = d => [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
const compact = n => new Intl.NumberFormat('en',{notation:'compact',maximumFractionDigits:1}).format(n);
// Chinese reference lengths and book selection adapted from RMvdesi / Obsidian Prism v1.0.8 usage-core.js.
const bookLengths = [
  [7607, "《道德经》"],
  [7778, "《黄色壁纸》"],
  [27557, "《变形记》"],
  [34713, "《化身博士》"],
  [37248, "《爱丽丝漫游奇境》"],
  [39000, "《动物农场》"],
  [40306, "《圣诞颂歌》"],
  [42383, "《野性的呼唤》"],
  [42817, "《时间机器》"],
  [51004, "《绿野仙踪》"],
  [52163, "《黑暗之心》"],
  [53930, "《浮士德》"],
  [57484, "《螺丝在拧紧》"],
  [60707, "《伊索寓言》"],
  [63821, "《彼得·潘》"],
  [65763, "《了不起的盖茨比》"],
  [66670, "《君主论》"],
  [68163, "《隐形人》"],
  [73931, "《安徒生童话》"],
  [80168, "《世界大战》"],
  [89836, "《善恶的彼岸》"],
  [96418, "《白牙》"],
  [96973, "《沉思录》"],
  [97886, "《弗兰肯斯坦》"],
  [100000, "《哈利·波特与魔法石》"],
  [106339, "《道林·格雷的画像》"],
  [115000, "《活着》"],
  [123000, "《霍比特人》"],
  [132467, "《格林童话》"],
  [136278, "《一九八四》"],
  [138725, "《福尔摩斯冒险史》"],
  [138958, "《格列佛游记》"],
  [152659, "《瓦尔登湖》"],
  [153596, "《鲁滨逊漂流记》"],
  [154263, "《哈克贝利·费恩历险记》"],
  [157765, "《神曲》"],
  [159575, "《包法利夫人》"],
  [161488, "《查拉图斯特拉如是说》"],
  [171701, "《傲慢与偏见》"],
  [173150, "《奥德赛》"],
  [187333, "《双城记》"],
  [202000, "《三体》"],
  [213648, "《德古拉》"],
  [252176, "《远大前程》"],
  [256179, "《简·爱》"],
  [279539, "《理想国》"],
  [285009, "《罪与罚》"],
  [304696, "《利维坦》"],
  [306522, "《白鲸》"],
  [307000, "《三体Ⅱ·黑暗森林》"],
  [336000, "《三体Ⅲ·死神永生》"],
  [481659, "《安娜·卡列尼娜》"],
  [487590, "《卡拉马佐夫兄弟》"],
  [574243, "《堂吉诃德》"],
  [625000, "《魔戒》"],
  [638009, "《三国演义》"],
  [651128, "《基督山伯爵》"],
  [769001, "《战争与和平》"],
  [783200, "《西游记》"],
  [801791, "《悲惨世界》"],
  [903956, "《红楼梦》"],
  [958242, "《水浒传》"],
  [998000, "《平凡的世界》"],
  [1409000, "《哈利·波特》全集"],
  [1647000, "《追忆似水年华》"]
];
function bookComparison(tokens, pick) {
  // Start from the same book throughout a visit, then find one that fits the selected usage.
  for (let i = Math.floor(pick * bookLengths.length); i >= 0; i--) {
    const [length, title] = bookLengths[i];
    if (tokens >= length) {
      const copies = Math.round(tokens / length).toLocaleString('zh-CN');
      return `你的 Token 用量约相当于 ${copies} 本${title}。`;
    }
  }
  return null;
}
function Balance({readBalance}) {
  const [result,set] = useState(undefined);
  useEffect(() => { let live=true; readBalance().then(v=>live && set(v),()=>live && set(null)); return ()=>{ live=false; }; },[readBalance]);
  if (result?.status !== 'ready') return h('p',null,result === undefined ? '正在读取账户余额…':'当前账户未提供余额。可在 Harness 设置的“账号与余额”中查看。');
  return h('div',{className:'wp-cards'},...[[result.value,'充值余额'],[result.bonusWallets,'赠送余额']].flatMap(([wallets,title])=>
    (wallets||[]).map(w=>h('div',{key:title+w.currency},title,h('strong',null,w.balance+' '+w.currency)))));
}
const chartColors = ['#639cff', '#9e91f5', '#50bca7', '#e4a56e', '#db83aa'];
function ModelUsage({daily, ranked}) {
  if (!ranked.length) return h('div', {className:'wp-models'}, '暂无模型用量记录');
  const dates = [...daily.keys()].sort();
  const names = ranked.map(([name]) => name).sort();
  const colors = new Map(names.map((name, i) => [name, chartColors[i % chartColors.length]]));
  const bars = [];
  const stride = Math.max(1, Math.ceil(dates.length / 31));
  for (let i = 0; i < dates.length; i += stride) {
    const group = dates.slice(i, i + stride);
    const totals = new Map();
    for (const day of group) {
      for (const [name, value] of daily.get(day)) totals.set(name, (totals.get(name) || 0) + value);
    }
    const label = group.length === 1 ? group[0] : group[0] + ' – ' + group.at(-1);
    const total = [...totals.values()].reduce((sum, value) => sum + value, 0);
    bars.push({label, totals, total});
  }
  const peak = Math.max(0, ...bars.map(bar => bar.total));
  function renderBar(bar) {
    const parts = names.filter(name => bar.totals.has(name));
    const detail = bar.label + ' · ' + parts.map(name =>
      name + ' ' + bar.totals.get(name).toLocaleString() + ' Token').join(' / ');
    return h('div', {key:bar.label, className:'wp-usage-slot', role:'img', tabIndex:0, title:detail, 'aria-label':detail},
      parts.map(name => h('i', {key:name, style:{height:(100 * bar.totals.get(name) / peak) + '%', background:colors.get(name)}})));
  }
  return h(React.Fragment, null,
    peak > 0 ? h('figure', {className:'wp-usage'},
      h('figcaption', null, stride === 1 ? '活跃日 Token 用量' : '分段 Token 用量', h('span', null, '峰值 ' + compact(peak))),
      h('div', {className:'wp-usage-bars'}, bars.map(renderBar)),
      h('div', {className:'wp-usage-axis'}, h('span', null, dates[0]), dates.length > 1 && h('span', null, dates.at(-1)))) :
      h('p', {className:'wp-usage-empty'}, dates.length ? '所选范围用量为 0 Token。' : '所选范围暂无 Token 用量上报。'),
    h('div', {className:'wp-models'}, ranked.map(([name, m]) => h('div', {key:name},
      h('b', null, h('i', {className:'wp-usage-dot', style:{background:colors.get(name)}}), name),
      h('span', null, m.calls + ' 次 · ' + compact(m.tokens) + ' Token')))));
}
function Studio({sessions,readStats,readBalance}) {
  const snap=React.useSyncExternalStore(sessions.subscribe,sessions.getSnapshot);
  const rows=snap.ids.map(id=>snap.byId[id]).filter(s=>s && !s.blank && !s.parentId && s.origin!=='subagent');
  const signature=JSON.stringify(rows.map(s=>[s.id,s.updatedAt,s.running]));
  const [data,setData]=useState({entries:[],loading:true,failed:0});
  const [project,chooseProject]=useState('*'),[range,chooseRange]=useState(0),[tab,chooseTab]=useState('概览');
  const [retry,refresh]=useState(0);
  const [bookPick]=useState(Math.random);
  useEffect(()=>{
    const stop=new AbortController();
    async function read(){
      const entries=[]; let failed=0;
      setData(s=>({...s,loading:true}));
      for(const s of rows){
        if(stop.signal.aborted)return;
        try {
          const reply=await readStats(s.id,stop.signal);
          const rollup=reply.ok && reply.value?.values?.prismStudioDaily;
          if(!rollup) failed++; else entries.push({id:s.id,cwd:s.cwd||'',rows:rollup.rows});
        } catch { failed++; }
      }
      if(!stop.signal.aborted)setData({entries,loading:false,failed});
    }
    read();return ()=>stop.abort();
  },[signature,retry]);
  const end=new Date(); end.setHours(12,0,0,0);
  const daysAgo=n=>{const d=new Date(end);d.setDate(d.getDate()-n);return localDay(d);};
  const cutoff=range ? daysAgo(range-1) : '';
  let messages=0,tokens=0,input=0,hits=0,count=0,measured=0;
  const models=new Map(),days=new Map(),daily=new Map();
  for(const entry of data.entries){
    if(project!=='*' && entry.cwd!==project)continue;
    const filtered=entry.rows.filter(r=>r[0]>=cutoff);
    if(filtered.length)count++;
    for(const [day,model,msg,total,inp,hit,reports] of filtered){
      messages+=msg;tokens+=total;input+=inp;hits+=hit;measured+=reports;
      days.set(day,(days.get(day)||0)+msg);
      if (model && reports) {
        if (!daily.has(day)) daily.set(day, new Map());
        const totals = daily.get(day);
        totals.set(model, (totals.get(model) || 0) + total);
      }
      if(model){const m=models.get(model)||{calls:0,tokens:0};m.calls+=msg;m.tokens+=total;models.set(model,m);}
    }
  }
  const comparison = !data.loading && measured > 0 ? bookComparison(tokens, bookPick) : null;
  const ranked=Array.from(models).sort((a,b)=>b[1].calls-a[1].calls);
  const projects=[...new Set(rows.map(r=>r.cwd||''))];
  const cells=Array.from({length:189},(_,i)=>{const date=daysAgo((26-Math.floor(i/7))*7+(6-i%7));const v=date>=cutoff ? days.get(date)||0:0;
    return h('i',{key:date,title:date+' · '+v+' 条消息',style:{'--heat':v ? Math.min(1,.32+Math.log2(1+v)/8) : 0}});});
  const metrics=[['会话',count],['消息',messages],['总 Token',measured?compact(tokens):'—'],['活跃天数',days.size],
    ['缓存命中率',input?(100*hits/input).toFixed(1)+'%':'—'],['最常用模型',ranked[0]?.[0]||'—']];
  const button=(name,selected,onClick)=>h('button',{key:name,type:'button','aria-pressed':selected,onClick},name);
  function suggest(e,text){
    const el=e.currentTarget.closest('[data-conversation-content]')?.querySelector('[data-composer-card] [contenteditable=true], [data-composer-card] textarea');
    if(!el)return;el.focus();
    if(el.tagName==='TEXTAREA'){el.setRangeText(text,el.selectionStart,el.selectionEnd,'end');el.dispatchEvent(new Event('input',{bubbles:true}));}
    else document.execCommand('insertText',false,text);
  }
  return h('section',{className:'wp-studio'},h('div',{className:'wp-studio-wrap'},
    h('h2',null,h('img',{src:whaleImage,alt:''}),'接下来做什么？'),
    h('div',{className:'wp-panel'},h('div',{className:'wp-tabs'},...['概览','模型','额度'].map(x=>button(x,tab===x,()=>chooseTab(x)))),
      tab==='额度'?h(Balance,{readBalance}):h(React.Fragment,null,
      h('div',{className:'wp-filters'},h('select',{'aria-label':'统计工作区',value:project,onChange:e=>chooseProject(e.target.value)},
        h('option',{value:'*'},'全部工作区'),projects.map(p=>h('option',{key:p,value:p,title:p},p.split(/[\\/]/).filter(Boolean).pop()||'未指定工作区'))),
        h('div',{className:'wp-tabs'},...[0,30,7].map(n=>button(n?n+' 天':'全部',range===n,()=>chooseRange(n))))),
      tab==='概览'?h(React.Fragment,null,h('div',{className:'wp-cards'},...metrics.map(([label,val])=>h('div',{key:label},label,h('strong',{title:String(val),className:label==='最常用模型'?'wp-model-value':undefined},data.loading?'…':val)))),
        h('div',{className:'wp-heat','aria-label':'最近 27 周消息活动'},cells)):
        h(ModelUsage,{daily,ranked}),
      comparison && h('p',{className:'wp-book'},comparison),
      h('small',null,data.failed ? data.failed+' 个会话的统计暂不可用。':'仅统计本机主会话，按消息发生日期汇总。',data.failed>0 && button('重试',false,()=>refresh(x=>x+1))))),
    h('div',{className:'wp-suggestions'},...['帮我理解这个项目的结构','解释一段代码','为当前项目设计测试'].map((s,i)=>h('button',{type:'button',key:s,onClick:e=>suggest(e,s)},h('span',null,['◈','✦','⌁'][i]),s)))));
}
