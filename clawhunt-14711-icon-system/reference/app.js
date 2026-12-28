const grid=document.querySelector('#grid'),detail=document.querySelector('#detail'),search=document.querySelector('#search'),category=document.querySelector('#category');
const params=new URLSearchParams(location.search);let selected=window.ICONS.find(i=>i.name===params.get('icon'))||window.ICONS[0];
const svg=(icon,cls='icon',size='')=>`<svg class="${cls}" ${size?`style="width:${size}px;height:${size}px"`:''} viewBox="0 0 24 24" role="img" aria-label="${icon.name} icon">${icon.body}</svg>`;
const standalone=icon=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${icon.body}</svg>`;
[...new Set(window.ICONS.map(i=>i.category))].sort().forEach(c=>category.insertAdjacentHTML('beforeend',`<option>${c}</option>`));
document.querySelector('#count').textContent=window.ICONS.length;
function render(){
 const q=search.value.trim().toLowerCase(),c=category.value;
 const rows=window.ICONS.filter(i=>(!c||i.category===c)&&(!q||`${i.name} ${i.category} ${i.keywords}`.includes(q)));
 grid.innerHTML=rows.map(i=>`<button class="card ${i===selected?'selected':''}" data-name="${i.name}" aria-label="Inspect ${i.name}">${svg(i)}<span>${i.name}</span></button>`).join('');
 document.querySelector('#empty').hidden=rows.length>0;
 grid.querySelectorAll('.card').forEach(b=>b.onclick=()=>{selected=window.ICONS.find(i=>i.name===b.dataset.name);render()});
 renderDetail();
}
function renderDetail(){
 detail.innerHTML=`<div class="preview">${svg(selected)}</div><h2>${selected.name}</h2><p class="meta">${selected.category} · keywords: ${selected.keywords}</p><p class="meta">Font: <span class="ns-icon ns-${selected.name}" aria-hidden="true" style="font-size:32px;vertical-align:middle"></span> ns-${selected.name} · U+${(0xE001+window.ICONS.indexOf(selected)).toString(16).toUpperCase().padStart(4,'0')}</p><div class="sizes">${[16,20,24,32,48].map(s=>`<figure>${svg(selected,'icon',s)}<figcaption>${s}px</figcaption></figure>`).join('')}</div><pre>${standalone(selected).replaceAll('<','&lt;')}</pre><div class="actions"><button id="copyBtn">Copy SVG</button><button id="downloadBtn" class="primary">Download SVG</button></div><p class="meta" id="status" aria-live="polite"></p>`;
 detail.querySelector('#copyBtn').onclick=async()=>{await navigator.clipboard.writeText(standalone(selected));detail.querySelector('#status').textContent='SVG copied.'};
 detail.querySelector('#downloadBtn').onclick=()=>download(`${selected.name}.svg`,standalone(selected));
}
function download(name,text){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'image/svg+xml'}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),500)}
search.oninput=render;category.onchange=render;
document.querySelector('#size').oninput=e=>{document.documentElement.style.setProperty('--icon-size',e.target.value+'px');document.querySelector('#sizeOut').textContent=e.target.value+' px'};
document.querySelector('#stroke').oninput=e=>{document.documentElement.style.setProperty('--stroke',e.target.value);document.querySelector('#strokeOut').textContent=e.target.value+' px'};
document.querySelector('#gridBtn').onclick=e=>{const on=document.body.classList.toggle('show-grid');e.currentTarget.setAttribute('aria-pressed',on)};
document.querySelector('#themeBtn').onclick=e=>{const on=document.body.classList.toggle('dark');e.currentTarget.setAttribute('aria-pressed',on);e.currentTarget.textContent=on?'Light surface':'Dark surface'};
document.querySelector('#spriteBtn').onclick=()=>download('northstar-icons.svg',`<svg xmlns="http://www.w3.org/2000/svg" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${window.ICONS.map(i=>`<symbol id="icon-${i.name}" viewBox="0 0 24 24">${i.body}</symbol>`).join('')}</svg>`);
if(params.get('theme')==='dark'){document.body.classList.add('dark');const b=document.querySelector('#themeBtn');b.setAttribute('aria-pressed','true');b.textContent='Light surface'}
if(params.get('grid')==='1'){document.body.classList.add('show-grid');document.querySelector('#gridBtn').setAttribute('aria-pressed','true')}
render();
