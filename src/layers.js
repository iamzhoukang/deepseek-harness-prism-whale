// DSH adapter, 2026-12-01. The untouched Prism v1.0.8 engine is in ripple-core.cjs.
function mountOptics(surface, glyphCanvas, glowCanvas) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const life = new AbortController();
  const listen = (node, event, fn) => node.addEventListener(event, fn, { passive: true, signal: life.signal });
  const { cellWidth, cellHeight } = optics.RIPPLE;
  // Use the upstream Canvas 2D path. The desktop host keeps its GPU contexts for its own views.
  const horizon = optics.mountBrandHorizonGlow(glowCanvas, { prefer2D: true });
  let field, waves, frame = 0, last = 0, awakeUntil = 0;
  let pointer = null, lastWake = 0;
  function schedule() {
    if (!frame && !document.hidden && field) frame = requestAnimationFrame(draw);
  }
  function draw(now) {
    frame = 0;
    if (document.hidden || !field) return;
    const interval=prefs.fps==='native' ? 0 : 1000/Number(prefs.fps);
    if(now<awakeUntil && now-last<interval-1){schedule();return;}
    const dark = document.body.hasAttribute('data-ds-dark-theme');
    const warm = document.body.dataset.whaleTone === 'warm';
    const moving = !reduced.matches && prefs.motion!=='off' && now < awakeUntil;
    waves.advance(moving ? Math.min((now - last) / 1000, 0.05) : 0, 12);
    last = now;
    const neon=dark && prefs.material==='neon';
    const aura=dark ? {subtle:0.36,balanced:0.47,vivid:0.68}[prefs.aura] : 0.47;
    const spectrum=prefs.accent==='follow' ? (neon?'neon':warm?'warm':'default') : prefs.accent;
    const options = { dark, spectrum, ambientIntensity:Number(prefs.ambient)/100,
      prism:neon?1:0.45, prismStrength:0.7, strength:dark?aura+0.32:1, reach:aura, still:!moving,
      ink: dark ? [146, 156, 178] : [74, 90, 118], wave: dark ? [100, 165, 255] : [37, 99, 235],
      aura: pointer && moving ? { ...pointer, active: true, radius: 180, strength: 0.55 } : null };
    if(prefs.ripple==='on') field.draw(now,options,!moving);
    if(prefs.glow==='on') horizon.draw(now,options);
    if (moving) schedule();
  }
  function layout() {
    const { width, height } = surface.getBoundingClientRect();
    if (!width || !height) return;
    const columns = Math.ceil(width / cellWidth), rows = Math.ceil(height / cellHeight);
    const dpr = Math.min(devicePixelRatio || 1, {eco:1,balanced:2,high:3}[prefs.quality]);
    glyphCanvas.width = Math.round(columns * cellWidth * dpr);
    glyphCanvas.height = Math.round(rows * cellHeight * dpr);
    waves = optics.createWaveField(columns, rows);
    if (field) field.resize(columns, rows, waves, dpr);
    else field = optics.createGlyphField(glyphCanvas, columns, rows, waves, { prefer2D: true });
    horizon.resize(width, height, Math.min(dpr,prefs.quality==='high'?2:1));
    const card = surface.parentElement.querySelector('[data-composer-card]');
    if (card) {
      const box = card.getBoundingClientRect(), origin = surface.getBoundingClientRect();
      field.setCalmZones([{ x: box.x - origin.x - 20, y: box.y - origin.y - 16, w: box.width + 40, h: box.height + 32 }]);
    }
    field.invalidate();
    schedule();
  }
  function interact(event) {
    if (!waves || prefs.motion==='off' || reduced.matches || document.hidden || !surface.parentElement.contains(event.target)) return;
    if (event.target.closest('textarea,input,select,button,[contenteditable=true],a,[role=dialog],[role=menu]')) return;
    const now = performance.now(), click = event.type === 'pointerdown';
    if (!click && now - lastWake < 90) return;
    lastWake = now;
    const rect = surface.getBoundingClientRect();
    pointer = { x: event.clientX - rect.x, y: event.clientY - rect.y };
    if (pointer.x < 0 || pointer.x > rect.width || pointer.y < 0 || pointer.y > rect.height) return;
    const col = Math.floor(pointer.x / cellWidth), row = Math.floor(pointer.y / cellHeight);
    if (click) waves.disturb(col, row);
    else waves.skimmer(col, row, 0.35);
    awakeUntil = now + (click ? 2100 : 1250) * {subtle:0.65,standard:1,ultra:1.5}[prefs.motion];
    schedule();
  }
  function repaint() { field?.invalidate(); horizon.invalidate(); schedule(); }
  listen(surface.parentElement, 'pointerdown', interact);
  listen(surface.parentElement, 'pointermove', interact);
  listen(document, 'visibilitychange', repaint);
  listen(reduced, 'change', layout);
  const theme = new MutationObserver(repaint);
  theme.observe(document.body, { attributes: true, attributeFilter: ['data-ds-dark-theme','data-whale-tone'] });
  let quality=prefs.quality;
  const detach=subscribePrefs(()=>{
    if(quality!==prefs.quality){quality=prefs.quality;layout();}
    else repaint();
  });
  const size = new ResizeObserver(layout);
  size.observe(surface);
  layout();
  return () => {
    detach(); life.abort(); size.disconnect(); theme.disconnect(); cancelAnimationFrame(frame);
    field?.dispose(); horizon.dispose();
  };
}

// The active transcript has an opaque sticky footer. Paint inside its own
// stacking context so the mask still hides text scrolling below the composer.
function mountSessionGlow(canvas) {
  const horizon = optics.mountBrandHorizonGlow(canvas, {prefer2D:true});
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let timer, visible = false;
  function repaint() {
    clearTimeout(timer);
    if (!visible || document.hidden || !canvas.clientWidth || !canvas.clientHeight) return;
    const dark = document.body.hasAttribute('data-ds-dark-theme');
    const still = reduce.matches || prefs.motion === 'off' || prefs.quality === 'eco';
    const neon = dark && prefs.material === 'neon';
    const spectrum = prefs.accent !== 'follow' ? prefs.accent :
      neon ? 'neon' : document.body.dataset.whaleTone === 'warm' ? 'warm' : 'default';
    const reach = dark ? {subtle:.60, balanced:.76, vivid:.92}[prefs.aura] : .65;
    const now = performance.now();
    horizon.draw(now, {
      dark, still, spectrum, reach, prism:neon ? 1 : .68, speed:.78,
      strength:.9, ambientIntensity:Number(prefs.ambient)/100
    });
    if (!still) timer = setTimeout(repaint, prefs.motion === 'subtle' ? 110 : 66);
  }
  function resize() {
    const width = canvas.clientWidth, height = canvas.clientHeight;
    if (width && height) {
      // The field is a soft glow. Bound its raster cost on large desktop monitors.
      const scale = Math.min(1, (prefs.quality === 'high' ? 620 : 450) / width);
      horizon.resize(Math.round(width * scale), Math.round(height * scale), 1);
      horizon.invalidate();
    }
    repaint();
  }
  const size = new ResizeObserver(resize);
  size.observe(canvas);
  const visibility = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    repaint();
  });
  visibility.observe(canvas);
  const theme = new MutationObserver(resize);
  theme.observe(document.body, {attributes:true, attributeFilter:['data-ds-dark-theme','data-whale-tone']});
  const detach = subscribePrefs(resize);
  reduce.addEventListener('change',resize);
  document.addEventListener('visibilitychange',repaint);
  return () => {
    clearTimeout(timer); detach(); size.disconnect(); visibility.disconnect(); theme.disconnect();
    reduce.removeEventListener('change',resize);
    document.removeEventListener('visibilitychange',repaint);
    horizon.dispose();
  };
}
