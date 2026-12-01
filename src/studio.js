// The host returns counters only. Never fetch conversation text to draw the dashboard.
const localDay = d => [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
const compact = n => new Intl.NumberFormat('en',{notation:'compact',maximumFractionDigits:1}).format(n);
function Balance({readBalance}) {
  const [result,set] = useState(undefined);
  useEffect(() => { let live=true; readBalance().then(v=>live && set(v),()=>live && set(null)); return ()=>{ live=false; }; },[readBalance]);
  if (result?.status !== 'ready') return h('p',null,result === undefined ? '正在读取账户余额…':'当前账户未提供余额。可在 Harness 设置的“账号与余额”中查看。');
  return h('div',{className:'wp-cards'},...[[result.value,'充值余额'],[result.bonusWallets,'赠送余额']].flatMap(([wallets,title])=>
    (wallets||[]).map(w=>h('div',{key:title+w.currency},title,h('strong',null,w.balance+' '+w.currency)))));
}
function Studio({sessions,readStats,readBalance}) {
  const snap=React.useSyncExternalStore(sessions.subscribe,sessions.getSnapshot);
  const rows=snap.ids.map(id=>snap.byId[id]).filter(s=>s && !s.blank && !s.parentId && s.origin!=='subagent');
  const signature=JSON.stringify(rows.map(s=>[s.id,s.updatedAt,s.running]));
  const [data,setData]=useState({entries:[],loading:true,failed:0});
  const [project,chooseProject]=useState('*'),[range,chooseRange]=useState(0),[tab,chooseTab]=useState('概览');
  const [retry,refresh]=useState(0);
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
  const models=new Map(),days=new Map();
  for(const entry of data.entries){
    if(project!=='*' && entry.cwd!==project)continue;
    const filtered=entry.rows.filter(r=>r[0]>=cutoff);
    if(filtered.length)count++;
    for(const [day,model,msg,total,inp,hit,reports] of filtered){
      messages+=msg;tokens+=total;input+=inp;hits+=hit;measured+=reports;
      days.set(day,(days.get(day)||0)+msg);
      if(model){const m=models.get(model)||{calls:0,tokens:0};m.calls+=msg;m.tokens+=total;models.set(model,m);}
    }
  }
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
        h('div',{className:'wp-models'},ranked.length ? ranked.map(([model,m])=>h('div',{key:model},h('b',null,model),h('span',null,m.calls+' 次 · '+compact(m.tokens)+' Token'))) : '暂无模型用量记录'),
      h('small',null,data.failed ? data.failed+' 个会话的统计暂不可用。':'仅统计本机主会话，按消息发生日期汇总。',data.failed>0 && button('重试',false,()=>refresh(x=>x+1))))),
    h('div',{className:'wp-suggestions'},...['帮我理解这个项目的结构','解释一段代码','为当前项目设计测试'].map((s,i)=>h('button',{type:'button',key:s,onClick:e=>suggest(e,s)},h('span',null,['◈','✦','⌁'][i]),s)))));
}
