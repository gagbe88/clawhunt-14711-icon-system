import fs from 'node:fs';import path from 'node:path';import vm from 'node:vm';import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const assert=(ok,msg)=>{if(!ok)throw new Error(msg)};
const required=['README.md','REQUIREMENT.md','RUBRIC.md','LICENSING.md','inputs/candidate-brief.md','inputs/design-tokens.json','inputs/icon-inventory.csv','reference/index.html','reference/styles.css','reference/app.js','reference/icons.js','icons/northstar-sprite.svg','font/northstar-icons.woff2','font/northstar-icons.woff','font/northstar-icons.ttf','font/northstar-icons.css','font/codepoints.json','scripts/build-font.py'];
for(const f of required)assert(fs.existsSync(path.join(root,f)),'Missing '+f);
const ctx={window:{}};vm.runInNewContext(fs.readFileSync(path.join(root,'reference/icons.js'),'utf8'),ctx);
const icons=ctx.window.ICONS;
assert(icons.length===48,'Expected 48 icons, got '+icons.length);
assert(new Set(icons.map(i=>i.name)).size===48,'Duplicate icon names');
assert(icons.every(i=>/^[a-z0-9-]+$/.test(i.name)&&i.category&&i.keywords&&i.body.includes('<')),'Invalid icon record');
const inventory=fs.readFileSync(path.join(root,'inputs/icon-inventory.csv'),'utf8').trim().split('\n');
assert(inventory.length===49,'Inventory must have header plus 48 rows');
icons.forEach((ic,i)=>{assert(inventory[i+1].startsWith(ic.name+','),'Inventory order mismatch '+ic.name);
 assert(inventory[i+1].includes('U+'+(0xE001+i).toString(16).toUpperCase().padStart(4,'0')),'Inventory codepoint mismatch '+ic.name);});
const svgFiles=fs.readdirSync(path.join(root,'icons')).filter(f=>f.endsWith('.svg')&&f!=='northstar-sprite.svg');
assert(svgFiles.length===48,'Expected 48 standalone SVGs, got '+svgFiles.length);
for(const ic of icons){const s=fs.readFileSync(path.join(root,'icons',ic.name+'.svg'),'utf8');
 assert(s.includes('viewBox="0 0 24 24"')&&s.includes(ic.body),'SVG mismatch '+ic.name);}
const sprite=fs.readFileSync(path.join(root,'icons/northstar-sprite.svg'),'utf8');
assert((sprite.match(/<symbol /g)||[]).length===48,'Sprite must contain 48 symbols');
for(const ic of icons)assert(sprite.includes(`id="icon-${ic.name}"`),'Sprite missing '+ic.name);
const magic={woff2:'wOF2',woff:'wOFF'};
for(const [ext,m] of Object.entries(magic))assert(fs.readFileSync(path.join(root,'font/northstar-icons.'+ext)).subarray(0,4).toString()===m,'Bad '+ext+' magic');
assert(fs.readFileSync(path.join(root,'font/northstar-icons.ttf')).readUInt32BE(0)===0x00010000,'Bad ttf magic');
const codepoints=JSON.parse(fs.readFileSync(path.join(root,'font/codepoints.json'),'utf8'));
assert(Object.keys(codepoints).length===48,'Codepoints must map 48 icons');
const css=fs.readFileSync(path.join(root,'font/northstar-icons.css'),'utf8');
icons.forEach((ic,i)=>{const cp=(0xE001+i).toString(16).padStart(4,'0');
 assert(codepoints[ic.name]==='U+'+cp.toUpperCase(),'Codepoint mismatch '+ic.name);
 assert(css.includes(`.ns-${ic.name}::before{content:"\\${cp}"}`),'CSS class missing '+ic.name);});
assert(css.includes('@font-face')&&css.includes('northstar-icons.woff2'),'CSS @font-face incomplete');
const tokens=JSON.parse(fs.readFileSync(path.join(root,'inputs/design-tokens.json'),'utf8'));
assert(tokens.grid===24&&tokens.stroke.default===2&&tokens.iconCount===48,'Design tokens mismatch');
assert(tokens.font.family==='Northstar Icons'&&tokens.font.codepointRange==='U+E001..U+E030'&&tokens.font.files.length===3,'Font tokens mismatch');
assert(tokens.svg.sprite==='icons/northstar-sprite.svg','SVG tokens mismatch');
const rubric=fs.readFileSync(path.join(root,'RUBRIC.md'),'utf8');
assert((rubric.match(/^\| \d+ \|/gm)||[]).length===44,'Rubric must contain 44 checks');
for(const f of ['README.md','REQUIREMENT.md','RUBRIC.md','DELIVERY-DRAFT.md','reference/index.html']){
 const s=fs.readFileSync(path.join(root,f),'utf8');
 assert(!/\b62\b/.test(s),f+' still mentions 62');assert(/\b48\b/.test(s),f+' must mention 48');}
const shots=['reference-library.png','reference-detail.png','reference-mobile.png','reference-dark-grid.png','reference-font.png'];
for(const f of shots){const b=fs.readFileSync(path.join(root,'screenshots',f));
 assert(b.subarray(1,4).toString()==='PNG'&&b.length>10000,'Bad screenshot '+f);}
const html=fs.readFileSync(path.join(root,'reference/index.html'),'utf8');
assert(!/https?:\/\//.test(html),'Reference HTML must not load external resources');
console.log(JSON.stringify({ok:true,icons:48,standaloneSvg:48,spriteSymbols:48,fontGlyphs:48,codepointRange:'U+E001..U+E030',categories:[...new Set(icons.map(i=>i.category))].length,rubricChecks:44,screenshots:5,externalResources:0},null,2));
