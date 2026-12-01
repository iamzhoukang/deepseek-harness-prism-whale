// Settings shared by the panel, the homepage renderer and composer modules.
const prefKey = 'whale-prism.settings.v1';
const toggle = {on:'开启', off:'关闭'};
const groups = {
  '外观': [
    ['palette','主题配色方案',{cool:'Obsidian 深空', warm:'Alabaster 暖岩', host:'跟随 Harness'}],
    ['light','浅色表面质感',{cool:'白昼冷晶', warm:'暖白画册'}],
    ['material','深色表面材质',{prism:'极夜琉纱', neon:'幽邃光晕'}],
    ['accent','强调色倾向',{follow:'主题原色', cobalt:'钴蓝', iris:'鸢尾紫', amber:'琥珀金', mono:'极简单色'}],
    ['corners','界面圆角风格',{soft:'柔和圆润', balanced:'均衡标准', sharp:'利落锐角'}],
    ['ambient','环境氛围光浓度',{'0':'关闭','35':'微光 35%','70':'柔和 70%','100':'标准 100%'}],
    ['aura','深色极光浓度',{subtle:'静谧', balanced:'均衡', vivid:'绚丽'}],
    ['homeFont','首页字体',{round:'柔和圆体', system:'系统字体'}],
    ['codeFont','会话代码字体',{host:'跟随 Harness', menlo:'Menlo', monaco:'Monaco'}],
    ['ligatures','代码连字',{off:'关闭', on:'开启'}]
  ],
  '交互与性能': [
    ['motion','首页动效强度',{off:'静止', subtle:'克制', standard:'标准', ultra:'完整'}],
    ['quality','画布渲染精度',{eco:'节能', balanced:'均衡', high:'精细'}],
    ['fps','首页动画帧率上限',{'60':'60 FPS','120':'120 FPS','180':'180 FPS',native:'跟随屏幕'}],
    ['ripple','首页字符水波',toggle],
    ['glow','首页地平线光晕',toggle]
  ],
  '实用模块': [
    ['home','新对话布局',{studio:'棱镜概览', host:'Harness 原生'}],
    ['roster','输入框伙伴',{'r:w1':'仅蓝鲸','r:k1,w1':'蓝鲸和紫猫',quad:'四位伙伴','quad-minis':'四位与迷你摆件',off:'关闭'}],
    ['effort','周期表推理滑块',toggle],
    ['vial','上下文用量试管',toggle]
  ]
};
const defaults = {
  palette:'cool', light:'cool', material:'prism', accent:'follow', corners:'soft',
  ambient:'70', aura:'subtle', homeFont:'round', codeFont:'host', ligatures:'off',
  motion:'subtle', quality:'balanced', fps:'60', ripple:'on', glow:'on',
  home:'studio', roster:'r:k1,w1', effort:'on', vial:'on'
};
const scenes = {
  '完整光效': {motion:'ultra',fps:'180',ripple:'on',glow:'on',ambient:'100',quality:'high'},
  '专注编码': {motion:'subtle',fps:'120',ripple:'off',glow:'off',ambient:'35',quality:'balanced'},
  '静默省电': {motion:'off',fps:'60',ripple:'off',glow:'off',ambient:'0',quality:'eco'}
};
const fields = Object.values(groups).flat();
function readPrefs(){
  const result = {...defaults};
  try {
    if(localStorage.getItem('dsh-prism-whale.tone')==='warm') result.light=result.palette='warm';
    const saved = JSON.parse(localStorage.getItem(prefKey) || '{}');
    const oldRoster = localStorage.getItem('whale-prism.roster');
    for(const [key,,options] of fields){
      const value = saved?.[key] ?? (key==='roster' ? oldRoster : null);
      if(Object.hasOwn(options,value)) result[key]=value;
    }
  } catch { /* Retain defaults when storage is unavailable. */ }
  return result;
}
let prefs = readPrefs();
const watchers = new Set();
const subscribePrefs = fn => {watchers.add(fn);return ()=>watchers.delete(fn);};
const currentPrefs = () => prefs;
function usePrefs(){return React.useSyncExternalStore(subscribePrefs,currentPrefs);}
function applyTone(){
  const dark=document.body.hasAttribute('data-ds-dark-theme');
  document.body.dataset.whaleTone = dark ? prefs.palette : prefs.light;
}
function publishPrefs(next){
  prefs=next;
  for(const [key] of fields) document.body.setAttribute('data-wp-'+key.toLowerCase(),prefs[key]);
  applyTone();
  for(const fn of watchers) fn();
}
function savePrefs(patch){
  const next={...prefs,...patch};
  try{localStorage.setItem(prefKey,JSON.stringify(next));}catch{/* Apply for this session. */}
  publishPrefs(next);
}
function Preferences(){
  const prefs=usePrefs();
  const [group,choose]=useState('外观');
  function row([key,title,options]){
    return h('div',{className:'wp-pref-row',key},h('span',null,title),
      h('div',{className:'wp-segments',role:'group','aria-label':title},
        Object.entries(options).map(([value,label])=>h('button',{type:'button',key:value,
          'aria-pressed':prefs[key]===value,onClick:()=>savePrefs({[key]:value})},label))));
  }
  return h('details',{className:'wp-prefs',open:true},
    h('summary',null,'蓝鲸棱镜',h('small',null,'0.3.3')),
    h('div',{className:'wp-scene'},h('span',null,'场景预设'),h('div',{className:'wp-segments'},
      Object.entries(scenes).map(([name,patch])=>h('button',{key:name,type:'button',
        'aria-pressed':Object.entries(patch).every(([k,v])=>prefs[k]===v),onClick:()=>savePrefs(patch)},name)))),
    h('nav',{'aria-label':'棱镜设置分类',className:'wp-segments'},[...Object.keys(groups),'全部'].map(name=>
      h('button',{key:name,type:'button','aria-pressed':name===group,onClick:()=>choose(name)},name))),
    Object.entries(groups).filter(([name])=>group==='全部'||group===name).map(([name,items])=>
      h('section',{key:name,className:'wp-pref-list','aria-label':name},items.map(row))),
    h('small',null,'基于 Obsidian Prism v1.0.8 · RMvdesi 与上游贡献者 · GPL-3.0-only'));
}
