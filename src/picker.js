function Picker({directory,available,locked}) {
  const state=React.useSyncExternalStore(directory.store.subscribe,directory.store.getSnapshot);
  const [open,setOpen]=useState(false),[error,setError]=useState(''),[hover,setHover]=useState(null);
  const dialog=useRef(null),mount=useRef(null),view=useRef(null),actions=useRef(null);
  useEffect(()=>{if(available)directory.load().catch(e=>setError(e.message));},[directory,available]);
  const entries=React.useMemo(()=>{
    const slots=new Map(),extras=[];
    const choices=state.groups.flatMap(g=>g.models.map(m=>({provider:g.id,model:m})));
    choices.sort((a,b)=>a.provider.localeCompare(b.provider)||a.model.id.localeCompare(b.model.id));
    // Flash and Pro occupy the same prominent cells as the primary upstream routes.
    for(const {provider,model} of choices){
      const z=/flash/i.test(model.id)?1:/pro/i.test(model.id)?6:null;
      const target=z && !slots.has(z)?catalog.SLOT_BY_Z.get(z):catalog.ELEMENTS_90.find(el=>el.z!==1 && el.z!==6 && !slots.has(el.z));
      const route={provider,model,baseName:model.name,name:model.name,levels:(model.reasoning?.efforts||[]).map(e=>({effort:e.id,label:e.name}))};
      if(target) slots.set(target.z,{...route,symbol:target.symbol}); else extras.push(route);
    }
    return {slots,extras};
  },[state.groups]);
  const selected=[...entries.slots].find(([,r])=>r.provider===state.current?.provider && r.model.id===state.current?.model);
  const current=selected?.[1]||entries.extras.find(r=>r.provider===state.current?.provider && r.model.id===state.current?.model);
  const effort=state.current?.reasoningEffort??current?.model.reasoning?.defaultEffort;
  const choices=current?.levels||[];
  const rangeLevels=current?.model.reasoning && !current.model.reasoning.defaultEffort ? [{effort:undefined,label:'默认'},...choices] : choices;
  const [preview,setPreview]=useState(null);
  useEffect(()=>setPreview(null),[effort,current?.model.id,open]);
  async function change(route,level) {
    if(!available||locked||!route||directory.store.getSnapshot().pending)return;
    setError('');
    try{
      const result=await directory.select({provider:route.provider,model:route.model.id,...level===undefined?{}:{reasoningEffort:level}});
      if(!result.ok)setError(result.error.message);
    }catch(e){setError(e.message);}
    finally{setPreview(null);}
  }
  actions.current={choose:z=>{const r=entries.slots.get(z);if(r)change(r,r===current?effort:r.model.reasoning?.defaultEffort);},
    effort:level=>{const r=entries.slots.get(hover)||current;if(r?.levels.some(e=>e.effort===level))change(r,level);}};
  useEffect(()=>{
    if(!open)return;
    const d=dialog.current;d.showModal();
    const v=tableView.createPeriodic2dView({doc:document,root:window,catalog,styleApi:tableStyle,callbacks:{
      onElementHover:setHover,onHoverClear:()=>setHover(null),onElementClick:z=>actions.current.choose(z),
      onEffortClick:e=>actions.current.effort(e),onClose:()=>setOpen(false)}});
    v.rootEl.dataset.inFlow='1';v.rootEl.dataset.open='1';mount.current.append(v.rootEl);view.current=v;
    return ()=>{view.current=null;v.destroy();if(d.open)d.close();};
  },[open]);
  useEffect(()=>{
    if(!view.current)return;
    const dark=document.body.hasAttribute('data-ds-dark-theme'),warm=document.body.dataset.whaleTone==='warm';
    view.current.sync({lang:'zh-CN',profile:{id:dark?(warm?'warm-dark':'obsidian-dark'):(warm?'alabaster-light':'crystal-light'),theme:dark?'dark':'light'},
      motionTier:matchMedia('(prefers-reduced-motion:reduce)').matches?'off':'standard',availableByZ:entries.slots,fullAvailableByZ:entries.slots,effectiveAuxAll:[],
      selectedZ:selected?.[0]??null,selectedAuxIndex:null,hoveredZ:hover,hoveredAuxIndex:null,compactTier:dialog.current.clientWidth<610?'narrow':'wide',
      getEffortForZ:(_,r)=>r===current?effort:r.model.reasoning?.defaultEffort});
    view.current.rootEl.querySelectorAll('.ag-pp2d-cell').forEach(cell=>{
      const z=Number(cell.getAttribute('data-z'));const r=entries.slots.get(z);
      if(r){cell.title=r.provider+' · '+r.model.name;cell.setAttribute('aria-label',r.model.name);}
    });
  },[open,entries,selected?.[0],effort,hover]);
  if(!available)return null;
  const label=current?.model.name || state.current?.model || (state.status==='loading'?'正在读取模型':'选择模型');
  const val=preview??Math.max(0,rangeLevels.findIndex(e=>e.effort===effort));
  return h(React.Fragment,null,h('button',{type:'button',className:'wp-model-trigger',disabled:locked,'aria-haspopup':'dialog',onClick:()=>{setHover(null);setOpen(true);}},'✦  '+label+'  ⌄'),
    open && require('react-dom').createPortal(h('dialog',{ref:dialog,className:'wp-picker','aria-label':'元素周期表模型选择器',onCancel:()=>setOpen(false),onClick:e=>{if(e.target===dialog.current)setOpen(false);}},
    h('section',null,h('div',{ref:mount}),h('div',{className:'wp-routes'},...[...entries.slots].map(([z,r])=>h('button',{key:z,type:'button',disabled:locked||!!state.pending,'aria-pressed':r===current,onClick:()=>actions.current.choose(z)},catalog.SLOT_BY_Z.get(z).symbol+' · '+r.model.name)),
      ...entries.extras.map(r=>h('button',{key:r.provider+'/'+r.model.id,onClick:()=>change(r,r.model.reasoning?.defaultEffort)},r.model.name))),
    rangeLevels.length>1 && h('label',{className:'wp-effort'},'推理强度',h('input',{type:'range',min:0,max:rangeLevels.length-1,step:1,value:val,disabled:locked||!!state.pending,
      'aria-valuetext':rangeLevels[val]?.label,onChange:e=>setPreview(Number(e.target.value)),
      onPointerUp:e=>change(current,rangeLevels[Number(e.currentTarget.value)].effort),onKeyUp:e=>{if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Home','End','PageUp','PageDown'].includes(e.key))change(current,rangeLevels[Number(e.currentTarget.value)].effort);}}),h('strong',null,rangeLevels[val]?.label)),
      (error||state.error||state.failures.length>0||!entries.slots.size) && h('p',{role:'status'},error||state.error||state.failures.map(f=>f.message).join(' · ')||'等待可用模型',h('button',{onClick:()=>directory.load().then(()=>setError(''),e=>setError(e.message))},'重新读取')))),document.body));
}
