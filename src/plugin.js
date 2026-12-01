const React = require('react');
const { createElement: h, useEffect, useRef, useState } = React;


function Sea() {
  const surface = useRef(null), glyphs = useRef(null), glow = useRef(null);
  useEffect(() => mountOptics(surface.current, glyphs.current, glow.current), []);
  return h('div', { className: 'wp-sea', ref: surface, 'aria-hidden': true },
    h('canvas', { ref: glow, className: 'wp-glow' }), h('canvas', { ref: glyphs }));
}
function Frame({ hero, children, sessions, readStats, readBalance }) {
  const prefs=usePrefs();
  const anchor = useRef(null);
  const [card, setCard] = useState(null);
  useEffect(() => {
    const scope = anchor.current.closest('[data-conversation-content]');
    if (!scope) return;
    const update = () => setCard(scope.querySelector('[data-composer-card]'));
    update();
    const monitor = new MutationObserver(() => {
      if (!scope.contains(scopeCard.current) || !scopeCard.current) update();
    });
    monitor.observe(scope, {childList:true, subtree:true});
    return () => monitor.disconnect();
  }, []);
  const scopeCard = useRef(card); scopeCard.current = card;
  return h(React.Fragment,null,h('span',{ref:anchor,hidden:true}),hero && (prefs.ripple==='on' || prefs.glow==='on') && h(Sea),
    hero && prefs.home==='studio' && h(Studio,{sessions,readStats,readBalance}),children,
    card && prefs.roster!=='off' && require('react-dom').createPortal(h(Perch),card));
}
function Perch() {
  const stage = useRef(null);
  useEffect(() => {
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const actor = rig.mountDualMascotStage(stage.current,{camp:'deepseek',mascot:prefs.roster,
      reducedMotion:motion.matches || prefs.motion==='off', leftReserveWidth:80,rightReserveWidth:8});
    const update = () => actor.setState({mascot:prefs.roster,reducedMotion:motion.matches || prefs.motion==='off'});
    const detach=subscribePrefs(update);
    motion.addEventListener('change',update);
    return () => { motion.removeEventListener('change',update); detach(); actor.dispose(); };
  },[]);
  return h('div',{ref:stage,className:'ag-cs-crab ag-cs-dual-stage wp-perch','aria-label':'输入框伙伴'});
}
function Dock({ useProjection }) {
  const pressure = useProjection('contextPressure');
  const used = pressure?.projectedTokens ?? pressure?.pressureTokens;
  const cap = pressure?.contextWindow;
  const fill = Number.isFinite(used) && Number.isFinite(cap) && cap > 0 ? Math.min(100, Math.max(0, used / cap * 100)) : null;
  return h('span', { className: 'wp-dock' }, 
    fill !== null && h('span', { className: 'wp-vial', 'aria-hidden': true, style: { '--wp-level': fill + '%' } }));
}
return {
  inject: ['slots'],
  apply(ctx) {
    ctx.effect(()=>{ const css=document.createElement('style'); css.textContent=tableStyle.PICKER_2D_CSS; document.head.append(css); return ()=>css.remove(); },'Prism periodic table');
    ctx.effect(() => {
      const style=document.createElement('style');
      style.dataset.whalePrism=''; style.textContent=stylesheet; document.head.append(style);
      publishPrefs(readPrefs());
      const sync=e=>{if(e.key===prefKey || e.key===null) publishPrefs(readPrefs());};
      window.addEventListener('storage',sync);
      const theme=new MutationObserver(applyTone);
      theme.observe(document.body,{attributes:true,attributeFilter:['data-ds-dark-theme']});
      return ()=>{
        theme.disconnect();window.removeEventListener('storage',sync);style.remove();
        delete document.body.dataset.whaleTone;
        for(const [key] of fields) document.body.removeAttribute('data-wp-'+key.toLowerCase());
      };
    }, 'whale prism materials');
    let balanceReader = async () => null;
    ctx.inject(['remote','remote.account'], account => account.effect(() => {
      balanceReader = async () => {
        const result = await account.remote.account.getBalance({version:'0.2.2-rc.5',locale:'zh-CN',timezoneOffsetSeconds:-new Date().getTimezoneOffset()*60});
        return result.ok ? result.value : null;
      };
      return () => { balanceReader = async () => null; };
    }));
    ctx.inject(['sessions','remote','remote.session'], scope => {
      scope.slots.inject('conversation.hero.frame', () => scope.slots.register({
        name:'conversation.hero.frame', id:'prism-studio', inject:() => ({
          sessions:scope.sessions.list,
          readStats:(id,signal) => scope.remote.session.projections({sessionId:id}, signal),
          readBalance:() => balanceReader()
        })
      }, Frame));
    });
    ctx.inject(['modelDirectories','sessions'], scope => {
      scope.slots.inject('conversation.input.model', () => scope.slots.register({
        name:'conversation.input.model',id:'prism-periodic',priority:-100,inject:id => ({
          directory:scope.modelDirectories.directoryFor(id), available:scope.sessions.subagentAddress(id) === undefined
        })
      }, Picker));
    });
    for (const [name, component, order] of [
      
      ['conversation.composer.dock', Dock, 2], ['settings.general.item', Preferences, 11]
    ]) {
      ctx.slots.inject(name, () => ctx.slots.register({ name, id: 'blue-whale-prism', order }, component));
    }
  }
};
