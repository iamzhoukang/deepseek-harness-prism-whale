// Build the local Client module without a bundler or network dependencies.
import { readFileSync, writeFileSync } from 'node:fs';
const file = (path) => new URL(path, import.meta.url);
const read = (path) => readFileSync(file(path), 'utf8');
const header = '// Unofficial DeepSeek Harness port, 2026-12-01. Optics © RMvdesi, GPL-3.0-only. See NOTICE.\n';
const core = read('src/ripple-core.cjs');
const css = ['theme.css','pets.css','studio.css'].map(n => read('src/'+n)).join('\n');
const vendor = name => '(function(){const module={exports:{}};'+read('src/'+name+'.cjs').replace(/(?:root|window|globalThis)\.__agPeriodic\w+ = api;/g, 'void 0;')+';return module.exports;})()';
const image = 'data:image/svg+xml,' + encodeURIComponent(read('icon.svg'));
const source = `window.__ModuleLoader__.load({
  id: '@local/dsh-prism-whale',
  factory(require) {
    const module = { exports: {} };
    ${core}
    const optics = module.exports;
    const whaleImage = ${JSON.stringify(image)};
    const stylesheet = ${JSON.stringify(css)};
    ${read('src/layers.js')}
    const rig = ${vendor('mascots')};
    const catalog = ${vendor('model-catalog')}, tableView = ${vendor('periodic-2d-view')}, tableStyle = ${vendor('periodic-2d-style')};
    ${read('src/studio.js')}
    ${read('src/picker.js')}
    ${read('src/preferences.js')}
    ${read('src/plugin.js')}
  }
});\n`;
writeFileSync(file('client.js'), header + source);
