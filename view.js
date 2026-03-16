/**
 * VIEW · Without Doubt — Habla Painter
 * Rendering, animations, SVG art, lightbox, social links, charts
 */
'use strict';

// ─── Category colors (vivid painter palette) ──────────────
const CAT_COLORS = {
  abstract:    { bg:'rgba(220,60,80,.18)',   border:'rgba(220,60,80,.45)',   text:'#F08090' },
  portrait:    { bg:'rgba(60,140,220,.18)',  border:'rgba(60,140,220,.45)',  text:'#80C0F0' },
  paysage:     { bg:'rgba(60,180,100,.18)',  border:'rgba(60,180,100,.45)',  text:'#70D890' },
  figuratif:   { bg:'rgba(180,60,200,.18)',  border:'rgba(180,60,200,.45)',  text:'#D080F0' },
  lithographie:{ bg:'rgba(240,160,30,.18)',  border:'rgba(240,160,30,.45)',  text:'#F0C060' },
  sérigraphie: { bg:'rgba(220,100,40,.18)',  border:'rgba(220,100,40,.45)',  text:'#F09060' },
  giclée:      { bg:'rgba(40,200,220,.18)',  border:'rgba(40,200,220,.45)',  text:'#60E0F0' },
};
function _catStyle(cat) {
  return CAT_COLORS[(cat||'').toLowerCase()] || { bg:'rgba(196,162,101,.18)',border:'rgba(196,162,101,.4)',text:'#C4A265' };
}

// ─── Procedural SVG — rich painter palette ────────────────
const PALETTES = [
  ['#1A0505','#8B1A1A','#D44040','#F07060','#FFC0A0'],  // crimson / vermillion
  ['#030A18','#0D2D6A','#2060C0','#50A0F0','#A0D0FF'],  // ultramarine
  ['#050A02','#1A4A10','#3A9030','#70D050','#B8F080'],  // emerald
  ['#0A0318','#4A1060','#9030B0','#D060E0','#F0A0FF'],  // violet / magenta
  ['#180A02','#7A3A08','#D47020','#F0A840','#FFE080'],  // ochre / saffron
  ['#020818','#083050','#1A7090','#40C0D0','#80F0FF'],  // teal / cyan
  ['#180205','#780A30','#C02060','#E06090','#FFB0C8'],  // rose / carmine
  ['#040505','#1A4040','#3A8080','#60C0C0','#A0F0E0'],  // viridian
];

function makeSVG(id, h) {
  const W=400;
  const P=PALETTES[Math.abs(id)%PALETTES.length];
  const s=(id*137+17)>>>0;
  const r=(seed,range)=>((seed*1103515245+12345)>>>0)%range;
  let d=`<svg viewBox="0 0 ${W} ${h}" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">`;
  d+=`<defs>
    <radialGradient id="g${id}a" cx="${25+r(s,40)}%" cy="${15+r(s*3,35)}%" r="80%">
      <stop offset="0%" stop-color="${P[2]}" stop-opacity=".7"/>
      <stop offset="100%" stop-color="${P[0]}"/>
    </radialGradient>
    <radialGradient id="g${id}b" cx="${55+r(s*7,30)}%" cy="${50+r(s*11,30)}%" r="65%">
      <stop offset="0%" stop-color="${P[3]}" stop-opacity=".5"/>
      <stop offset="100%" stop-color="${P[0]}" stop-opacity="0"/>
    </radialGradient>
    <filter id="fs${id}"><feGaussianBlur stdDeviation="9"/></filter>
    <filter id="fm${id}"><feGaussianBlur stdDeviation="2.5"/></filter>
  </defs>`;
  d+=`<rect width="${W}" height="${h}" fill="url(#g${id}a)"/>`;
  d+=`<rect width="${W}" height="${h}" fill="url(#g${id}b)"/>`;
  // Color washes
  [[.42,.38,170,h*.55,P[2],.3],[.72,.65,110,h*.42,P[3],.22],[.18,.62,90,h*.38,P[1],.35]].forEach(([cx,cy,rx,ry,c,o])=>{
    d+=`<ellipse cx="${cx*W}" cy="${cy*h}" rx="${rx+r(s,32)}" ry="${ry+r(s*3,22)}" fill="${c}" opacity="${o}" filter="url(#fs${id})"/>`;
  });
  // Bold brushstrokes
  [[.2+r(s,15)/100,.28,.7],[.5+r(s*3,12)/100,.45,.4],[.7+r(s*7,10)/100,.67,.55],[.1+r(s*11,8)/100,.12,.3],[.85+r(s*17,6)/100,.88,.38]].forEach(([yf,ym,o],i)=>{
    const y=yf*h, ctrl=(r(s*(i+1),40)-20);
    const sw=12+r(s*(i+2),28);
    d+=`<path d="M-10 ${y} Q${W/2+r(s*(i+3),80)-40} ${y+ctrl} ${W+10} ${y+r(s*(i+4),24)-12}" stroke="${P[2+i%3]}" stroke-width="${sw}" fill="none" stroke-linecap="round" opacity="${o}" filter="url(#fm${id})"/>`;
  });
  // Fine detail strokes (no blur)
  for(let i=0;i<7;i++){
    const y=r(s*(i+20)*7,h-30)+15, x1=r(s*(i+30),W/2), x2=x1+70+r(s*(i+40),W/3);
    d+=`<path d="M${x1} ${y} Q${(x1+x2)/2} ${y-12+r(s*(i+60),24)} ${x2} ${y}" stroke="${P[3+i%2]}" stroke-width="${1+r(s*(i+50),3)}" fill="none" stroke-linecap="round" opacity="${.25+r(s*(i+70),35)/100}"/>`;
  }
  // Paint drip
  if(id%3!==2){
    const dx=60+r(s*3,W-120), dh=h*(.25+r(s*7,35)/100);
    d+=`<path d="M${dx} 0 C${dx+7} ${h*.08} ${dx-5} ${dh*.55} ${dx+2} ${dh}" stroke="${P[3]}" stroke-width="3.5" fill="none" opacity=".55" stroke-linecap="round"/>`;
    d+=`<ellipse cx="${dx+1}" cy="${dh+8}" rx="6" ry="9" fill="${P[3]}" opacity=".45"/>`;
  }
  // Texture dots
  for(let i=0;i<20;i++){
    const x=r(s*(i+80)*11,W-20)+10, y=r(s*(i+90)*13,h-20)+10;
    const rx=3+r(s*(i+100)*7,16), ry=rx*.35+1;
    d+=`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${P[(i+2)%5]}" opacity="${.07+r(s*(i+120),15)/100}" transform="rotate(${r(s*(i+110)*11,180)} ${x} ${y})"/>`;
  }
  d+=`<text x="${W-58}" y="${h-11}" font-family="Georgia,serif" font-style="italic" font-size="13" fill="${P[3]}" opacity=".5">habla</text>`;
  d+=`</svg>`;
  return d;
}

// ─── Gallery ──────────────────────────────────────────────
const CARD_HEIGHTS=[380,460,310,500,410,340,440,490,300];

function renderGallery(arr, gridId, noResId) {
  const grid=document.getElementById(gridId);
  const noRes=document.getElementById(noResId);
  if(!grid) return;
  if(!arr.length){
    grid.innerHTML='<div class="no-results">Aucune œuvre trouvée.</div>';
    if(noRes) noRes.style.display='block'; return;
  }
  if(noRes) noRes.style.display='none';
  const STATUS_LABEL={available:'Disponible',sold:'Vendu',reserved:'Réservé'};
  const STATUS_DOT  ={available:'#4ade80',  sold:'#f87171',reserved:'#fbbf24'};
  grid.innerHTML=arr.map((p,i)=>{
    const h=CARD_HEIGHTS[i%CARD_HEIGHTS.length];
    const isLiked=Model.isLiked(p.id);
    const sl=STATUS_LABEL[p.status||'available']||'Disponible';
    const dot=STATUS_DOT[p.status||'available']||'#4ade80';
    const cs=_catStyle(p.category);
    const media=p.img
      ?`<img src="${p.img}" alt="${p.name}" class="gcard__img" loading="lazy" onerror="this.style.display='none'">`
      :`<div class="gcard__svg" style="height:${h}px">${makeSVG(p.id,h)}</div>`;
    return `<article class="gcard reveal-card" data-id="${p.id}" style="--delay:${(i%6)*80}ms;--cat-color:${cs.text};--stripe-color:${cs.text};--btn-color:${cs.text}" role="button" tabindex="0" aria-label="Voir ${p.name}">
      <div class="gcard__cat-stripe"></div>
      <div class="gcard__media" style="height:${h}px">
        ${media}
        <div class="gcard__overlay">
          <div class="gcard__info">
            <span class="gcard__cat-pill" style="background:${cs.bg};border:1px solid ${cs.border};color:${cs.text}">${p.category||'Œuvre'}</span>
            <div class="gcard__meta">${p.year}</div>
            <h3 class="gcard__name">${p.name}</h3>
            ${p.desc?`<p class="gcard__desc">${p.desc}</p>`:''}
          </div>
          <div class="gcard__actions">
            <button class="gcard__like${isLiked?' is-liked':''}" data-id="${p.id}" onclick="event.stopPropagation();Controller.onLike(${p.id},this)" aria-label="Aimer">
              <svg viewBox="0 0 24 24" width="15" height="15" fill="${isLiked?'currentColor':'none'}" stroke="currentColor" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
              <span id="lk-${p.id}">${p.likes}</span>
            </button>
            <button class="gcard__buy" onclick="event.stopPropagation();Controller.onBuy(${p.id})">Acquérir</button>
          </div>
        </div>
        <div class="gcard__color-edge" style="background:linear-gradient(90deg,${cs.text}44,transparent)"></div>
      </div>
      <div class="gcard__foot">
        <div class="gcard__foot-left"><span class="gcard__status-dot" style="background:${dot}"></span><span class="gcard__status-text">${sl}</span></div>
        <span class="gcard__price">€ ${p.price}</span>
      </div>
    </article>`;
  }).join('');
  _observeCards(grid);
  _initTilt(grid);
}

function _observeCards(grid) {
  const io=new IntersectionObserver(es=>{
    es.forEach(e=>{
      if(e.isIntersecting){
        const el=e.target;
        setTimeout(()=>el.classList.add('is-visible'),parseInt(el.style.getPropertyValue('--delay'))||0);
        io.unobserve(el);
      }
    });
  },{threshold:.1});
  grid.querySelectorAll('.reveal-card').forEach(c=>io.observe(c));
}

function _initTilt(grid) {
  if(window.matchMedia('(hover:none)').matches) return;
  grid.querySelectorAll('.gcard').forEach(card=>{
    card.addEventListener('mousemove',e=>{
      const r=card.getBoundingClientRect();
      const x=((e.clientX-r.left)/r.width-.5)*14;
      const y=((e.clientY-r.top)/r.height-.5)*-14;
      card.style.transform=`perspective(800px) rotateY(${x}deg) rotateX(${y}deg) translateZ(5px)`;
    });
    card.addEventListener('mouseleave',()=>{
      card.style.transform='';
      card.style.transition='transform .6s cubic-bezier(.4,0,.2,1)';
      setTimeout(()=>{card.style.transition='';},600);
    });
  });
}

// ─── Social Links (Contact page) ─────────────────────────
function renderSocialLinks(links) {
  const el=document.getElementById('soc-list-contact');
  if(!el) return;
  const active=links.filter(s=>s.url&&s.handle);
  if(!active.length){
    el.innerHTML='<div class="soc-empty">Les réseaux sociaux seront affichés ici une fois configurés dans le Studio.</div>';
    return;
  }
  el.innerHTML=active.map(s=>`
    <a href="${s.url}" target="_blank" rel="noopener noreferrer" class="soc-link"
       style="--soc-color:${s.color||'#C4A265'}">
      <div class="soc-icon" style="background:${s.color||'#C4A265'}22;border:1px solid ${s.color||'#C4A265'}44">${s.icon}</div>
      <div class="soc-info">
        <div class="soc-nm">${s.label}</div>
        <div class="soc-hd">${s.handle}</div>
      </div>
      <span class="soc-arr">→</span>
    </a>`).join('');
}

// ─── Lightbox ─────────────────────────────────────────────
let _lbWorks=[], _lbIdx=0;
function openLightbox(id, works) {
  _lbWorks=works; _lbIdx=works.findIndex(w=>w.id===id);
  _renderLb();
  document.getElementById('lightbox')?.classList.add('is-open');
  document.body.style.overflow='hidden';
}
function closeLightbox() {
  document.getElementById('lightbox')?.classList.remove('is-open');
  document.body.style.overflow='';
}
function lightboxNext() { _lbIdx=(_lbIdx+1)%_lbWorks.length; _renderLb('next'); }
function lightboxPrev() { _lbIdx=(_lbIdx-1+_lbWorks.length)%_lbWorks.length; _renderLb('prev'); }
function _renderLb() {
  const w=_lbWorks[_lbIdx]; if(!w) return;
  const inner=document.getElementById('lb-inner'); if(!inner) return;
  const STATUS_LABEL={available:'Disponible',sold:'Vendu',reserved:'Réservé'};
  const STATUS_DOT  ={available:'#4ade80',  sold:'#f87171',reserved:'#fbbf24'};
  const sl=STATUS_LABEL[w.status]||'Disponible';
  const dot=STATUS_DOT[w.status]||'#4ade80';
  const isL=Model.isLiked(w.id);
  const cs=_catStyle(w.category);
  inner.classList.add('lb-transition');
  setTimeout(()=>{
    inner.innerHTML=`
      <div class="lb-media" style="--accent:${cs.text}">
        ${w.img?`<img src="${w.img}" alt="${w.name}" class="lb-img">`:`<div class="lb-svg">${makeSVG(w.id,560)}</div>`}
      </div>
      <div class="lb-details">
        <div class="lb-meta">
          <span style="background:${cs.bg};border:1px solid ${cs.border};color:${cs.text};padding:4px 12px;border-radius:100px;font-size:.65rem;letter-spacing:.12em;text-transform:uppercase">${w.category||'Œuvre'}</span>
          <span>${w.year}</span>
          ${w.edition?`<span>${w.edition}</span>`:''}
        </div>
        <h2 class="lb-title">${w.name}</h2>
        ${w.desc?`<p class="lb-desc">${w.desc}</p>`:''}
        <div class="lb-status"><span class="lb-status-dot" style="background:${dot}"></span><span>${sl}</span></div>
        <div class="lb-price">€ ${w.price}</div>
        <div class="lb-actions">
          <button class="lb-like${isL?' is-liked':''}" data-id="${w.id}" onclick="Controller.onLike(${w.id},this)">
            <svg viewBox="0 0 24 24" width="17" height="17" fill="${isL?'currentColor':'none'}" stroke="currentColor" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
            <span id="lk-${w.id}">${w.likes}</span>
          </button>
          <button class="lb-buy" onclick="Controller.onBuy(${w.id})" style="--bg:${cs.text}">Acquérir cette œuvre</button>
        </div>
        <div class="lb-counter">${_lbIdx+1} / ${_lbWorks.length}</div>
      </div>`;
    inner.classList.remove('lb-transition');
    inner.classList.add('lb-enter');
    setTimeout(()=>inner.classList.remove('lb-enter'),400);
  },170);
}

// ─── Backoffice ────────────────────────────────────────────
function renderKPIs(stats) {
  const map=[['kv1',stats.total],['kv2',stats.totalLikes],['kv3',stats.totalBuys],['kv4',stats.visitors]];
  map.forEach(([id,val])=>animCounter(id,val));
  _setEl('stat-works',stats.total); _setEl('stat-likes',stats.totalLikes);
  _setEl('badge-p',stats.paintings); _setEl('badge-r',stats.prints);
  _setEl('count-p',stats.paintings+' œuvres'); _setEl('count-r',stats.prints+' éditions');
}
function renderTopWorks() {
  const top=Model.getTopWorks(6), maxL=top[0]?.likes||1;
  const el=document.getElementById('top-works'); if(!el) return;
  el.innerHTML=top.map((p,i)=>`
    <div class="top-card" data-rank="${i+1}">
      <div class="top-thumb">${p.img?`<img src="${p.img}" alt="${p.name}" style="width:100%;height:100%;object-fit:cover">`:makeSVG(p.id,50)}</div>
      <div class="top-info">
        <div class="top-name">${p.name}</div>
        <div class="top-stats"><span>♥ ${p.likes}</span><span>↗ ${p.buys||0}</span></div>
        <div class="top-bar"><div class="top-bar-fill" style="width:${(p.likes/maxL*100).toFixed(0)}%"></div></div>
      </div>
    </div>`).join('');
}
function renderCatList() {
  const el=document.getElementById('cat-list'); if(!el) return;
  el.innerHTML=Model.getCategoryBreakdown().map(({name,count,pct})=>{
    const cs=_catStyle(name);
    return `<div class="cat-row">
      <div class="cat-name">${name}</div>
      <div class="cat-bg"><div class="cat-fill" style="width:${pct}%;background:${cs.text}40"></div></div>
      <div class="cat-count">${count}</div>
    </div>`;
  }).join('');
}

// ─── Backoffice Social Table ──────────────────────────────
function renderBOSocialTable(links) {
  const el=document.getElementById('soc-table-body'); if(!el) return;
  const empty=document.getElementById('soc-empty');
  if(!links.length){el.innerHTML='';if(empty)empty.style.display='block';return;}
  if(empty) empty.style.display='none';
  el.innerHTML=links.map((s,i)=>`
    <tr class="trow">
      <td><div style="display:flex;align-items:center;gap:10px">
        <div style="width:36px;height:36px;border-radius:10px;background:${s.color||'#C4A265'}22;border:1px solid ${s.color||'#C4A265'}44;display:flex;align-items:center;justify-content:center;font-size:1.1rem">${s.icon}</div>
        <div><div class="td-name" style="color:${s.color||'#C4A265'}">${s.label}</div><div class="td-yr">${s.handle||'—'}</div></div>
      </div></td>
      <td class="td-sm" style="max-width:180px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${s.url||'—'}</td>
      <td><div class="row-btns">
        <button class="btn-edit" onclick="Controller.onEditSocial('${s.id}')">Éditer</button>
        <button class="btn-dup"  onclick="Controller.onMoveSocial('${s.id}',-1)" title="Monter">↑</button>
        <button class="btn-dup"  onclick="Controller.onMoveSocial('${s.id}',1)"  title="Descendre">↓</button>
        <button class="btn-del"  onclick="Controller.onAskDelete('social','${s.id}','${s.label}')">✕</button>
      </div></td>
    </tr>`).join('');
}

// ─── Artwork CRUD Table ───────────────────────────────────
function renderBOTable(type, arr) {
  const tblId=type==='paintings'?'ptable':'rtable';
  const emptyId=type==='paintings'?'p-empty':'r-empty';
  const tbl=document.getElementById(tblId), empty=document.getElementById(emptyId);
  if(!tbl) return;
  const STATUS_LABEL={available:'Disponible',sold:'Vendu',reserved:'Réservé'};
  const maxL=Math.max(...arr.map(p=>p.likes),1);
  if(!arr.length){tbl.innerHTML='';if(empty)empty.style.display='block';return;}
  if(empty) empty.style.display='none';
  const PC={available:'pill-av',sold:'pill-so',reserved:'pill-re'};
  tbl.innerHTML=arr.map(p=>{
    const cs=_catStyle(p.category);
    const pct=Math.round(p.likes/maxL*100);
    const thumb=p.img?`<img src="${p.img}" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:8px">`:makeSVG(p.id,40);
    const edCol=type==='prints'?`<td class="td-sm">${p.edition||'—'}</td>`:'';
    return `<tr class="trow">
      <td><div class="td-art"><div class="td-thumb" style="border-color:${cs.text}33">${thumb}</div>
        <div><div class="td-name">${p.name}</div><div class="td-yr">${p.year}</div></div></div></td>
      <td><span style="background:${cs.bg};border:1px solid ${cs.border};color:${cs.text};padding:3px 10px;border-radius:100px;font-size:.58rem;letter-spacing:.08em;text-transform:uppercase">${p.category||'—'}</span></td>
      ${edCol}
      <td class="td-price">€ ${p.price}</td>
      <td><div class="td-likes"><span>${p.likes}</span><div class="lk-bar"><div class="lk-fill" style="width:${pct}%"></div></div></div></td>
      <td><span class="status-pill ${PC[p.status]||'pill-av'}">${STATUS_LABEL[p.status]||'Disponible'}</span></td>
      <td><div class="row-btns">
        <button class="btn-edit" onclick="Controller.onEditWork('${type}',${p.id})">Éditer</button>
        <button class="btn-dup"  onclick="Controller.onDupWork('${type}',${p.id})" title="Dupliquer">⎘</button>
        <button class="btn-del"  onclick="Controller.onAskDelete('work','${type}',${p.id},'${p.name.replace(/'/g,"\\'")}')">✕</button>
      </div></td>
    </tr>`;
  }).join('');
}

// ─── Work Modal ───────────────────────────────────────────
function openWorkModal(type, work) {
  const isEdit=!!work;
  _setEl('mh',isEdit?"Modifier l'œuvre":'Nouvelle œuvre');
  _setEl('mh-sub',isEdit?`Édition · ${type==='paintings'?'Tableau':'Print'}`:`Ajouter · ${type==='paintings'?'Tableau':'Print'}`);
  document.getElementById('mt').value=type;
  document.getElementById('mid').value=work?work.id:'';
  document.getElementById('mn').value=work?work.name:'';
  document.getElementById('my').value=work?work.year:new Date().getFullYear();
  document.getElementById('mc').value=work?work.category:'';
  document.getElementById('mp').value=work?work.price:'';
  document.getElementById('ms').value=work?work.status:'available';
  document.getElementById('me').value=work?(work.edition||''):'';
  document.getElementById('mdesc').value=work?(work.desc||''):'';
  const prev=document.getElementById('modal-preview');
  if(work&&prev){
    prev.style.display='flex';
    document.getElementById('modal-preview-thumb').innerHTML=work.img?`<img src="${work.img}" style="width:100%;height:100%;object-fit:cover">`:makeSVG(work.id,64);
    _setEl('modal-preview-title',work.name);
  } else if(prev) prev.style.display='none';
  const bg=document.getElementById('mbg');
  bg?.classList.add('open');
  setTimeout(()=>bg?.querySelector('.modal-box')?.classList.add('is-in'),10);
}
function closeWorkModal() {
  const bg=document.getElementById('mbg');
  const box=bg?.querySelector('.modal-box');
  if(box){box.classList.remove('is-in');setTimeout(()=>bg.classList.remove('open'),300);}
  else bg?.classList.remove('open');
}

// ─── Social Modal ─────────────────────────────────────────
function openSocialModal(link) {
  const isEdit=!!link;
  _setEl('soc-mh',isEdit?'Modifier le réseau':'Ajouter un réseau social');
  _setEl('soc-mh-sub',isEdit?'Modifier les informations':'Nouveau lien · Réseaux');
  document.getElementById('soc-id').value=link?link.id:'';
  document.getElementById('soc-label').value=link?link.label:'';
  document.getElementById('soc-handle').value=link?link.handle:'';
  document.getElementById('soc-url').value=link?link.url:'';
  document.getElementById('soc-icon').value=link?link.icon:'🔗';
  const color=link?link.color:'#C4A265';
  document.getElementById('soc-color').value=color;
  const prev=document.getElementById('soc-color-preview');
  if(prev) prev.style.background=color;

  // Build color swatches
  const swatchEl=document.getElementById('color-swatches');
  if(swatchEl) {
    const presets=['#E1306C','#1877F2','#FF0000','#E60023','#25D366','#1DA1F2',
                   '#FF6600','#0A66C2','#181818','#C4A265','#7B2FBE','#28B468'];
    swatchEl.innerHTML=presets.map(c=>`
      <button class="cswatch${color===c?' active':''}" style="background:${c}"
              title="${c}"
              onclick="(function(b,c){
                document.getElementById('soc-color').value=c;
                document.getElementById('soc-color-preview').style.background=c;
                document.querySelectorAll('.cswatch').forEach(s=>s.classList.remove('active'));
                b.classList.add('active');
              })(this,'${c}')"></button>`).join('');
  }

  const bg=document.getElementById('soc-modal');
  bg?.classList.add('open');
  setTimeout(()=>{
    bg?.querySelector('.soc-modal-box')?.classList.add('is-in');
    document.getElementById('soc-label')?.focus();
  },10);
}
function closeSocialModal() {
  const bg=document.getElementById('soc-modal');
  const box=bg?.querySelector('.soc-modal-box');
  if(box){box.classList.remove('is-in');setTimeout(()=>bg.classList.remove('open'),300);}
  else bg?.classList.remove('open');
}


// ─── Confirm Modal ────────────────────────────────────────
function openConfirm(id, name) {
  _setEl('confirm-name',`"${name||id}"`);
  document.getElementById('confirm-bg')?.classList.add('open');
}
function closeConfirm() { document.getElementById('confirm-bg')?.classList.remove('open'); }

// ─── Image Upload ─────────────────────────────────────────
function showImgPreview(src, name) {
  document.getElementById('img-upload-inner').style.display='none';
  const wrap=document.getElementById('img-preview-wrap'); if(wrap) wrap.classList.add('show');
  const img=document.getElementById('img-preview-img'); if(img) img.src=src;
  _setEl('img-preview-name',name);
  document.getElementById('img-drop-zone')?.classList.add('has-img');
}
function resetImgUpload() {
  const inner=document.getElementById('img-upload-inner'); if(inner) inner.style.display='flex';
  document.getElementById('img-preview-wrap')?.classList.remove('show');
  document.getElementById('img-drop-zone')?.classList.remove('has-img','dragover');
  const img=document.getElementById('img-preview-img'); if(img) img.src='';
  const fi=document.getElementById('img-file'); if(fi) fi.value='';
  const ui=document.getElementById('img-url'); if(ui) ui.value='';
}

// ─── Navigation ───────────────────────────────────────────
function navigateTo(page, _cur, callback) {
  const ink=document.getElementById('ink'); if(!ink) return;
  ink.classList.add('open');
  document.querySelectorAll('.nav-links a').forEach(a=>a.classList.remove('active'));
  document.getElementById('nl-'+page)?.classList.add('active');
  setTimeout(()=>{
    document.querySelectorAll('.page').forEach(p=>p.classList.remove('active'));
    document.getElementById(page)?.classList.add('active');
    window.scrollTo(0,0);
    if(callback) callback(page);
    ink.classList.remove('open'); ink.classList.add('close');
    setTimeout(()=>ink.classList.remove('close'),650);
  },420);
}
function showBackoffice() {
  document.querySelectorAll('.page').forEach(p=>p.classList.remove('active'));
  document.getElementById('backoffice').style.display='block';
  document.getElementById('nav').style.display='none';
}
function hideBackoffice() {
  document.getElementById('backoffice').style.display='none';
  document.getElementById('nav').style.display='';
}

// ─── Charts ───────────────────────────────────────────────
function drawBarChart() {
  const canvas=document.getElementById('bar-canvas'); if(!canvas) return;
  const ctx=canvas.getContext('2d');
  const W=canvas.offsetWidth||660, H=160;
  canvas.width=W; canvas.height=H;
  const likes=[18,25,35,42,50,38,44,56,64,58,52];
  const buys=[7,10,16,20,26,18,22,28,34,30,0];
  const months=['J','F','M','A','M','J','J','A','S','O','N'];
  const pad={l:32,r:16,t:12,b:28}, gW=W-pad.l-pad.r, gH=H-pad.t-pad.b, maxV=70;
  const bw=Math.floor(gW/likes.length*.36), gap=Math.floor(gW/likes.length);
  [0,25,50].forEach(v=>{
    const y=pad.t+gH-(v/maxV)*gH;
    ctx.setLineDash([3,4]); ctx.strokeStyle='rgba(255,255,255,.07)'; ctx.lineWidth=1;
    ctx.beginPath(); ctx.moveTo(pad.l,y); ctx.lineTo(W-pad.r,y); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle='rgba(255,255,255,.2)'; ctx.font='8px system-ui'; ctx.textAlign='right';
    ctx.fillText(v,pad.l-4,y+3);
  });
  likes.forEach((v,i)=>{
    const x=pad.l+i*gap, bh=(v/maxV)*gH, y=pad.t+gH-bh;
    const g1=ctx.createLinearGradient(0,y,0,pad.t+gH);
    g1.addColorStop(0,'rgba(220,160,60,.95)'); g1.addColorStop(1,'rgba(120,60,10,.3)');
    ctx.fillStyle=g1;
    ctx.beginPath(); if(ctx.roundRect) ctx.roundRect(x,y,bw,bh,2); else ctx.rect(x,y,bw,bh); ctx.fill();
    if(buys[i]){
      const bh2=(buys[i]/maxV)*gH, y2=pad.t+gH-bh2;
      const g2=ctx.createLinearGradient(0,y2,0,pad.t+gH);
      g2.addColorStop(0,'rgba(80,140,240,.9)'); g2.addColorStop(1,'rgba(20,60,160,.3)');
      ctx.fillStyle=g2;
      ctx.beginPath(); if(ctx.roundRect) ctx.roundRect(x+bw+2,y2,bw-2,bh2,2); else ctx.rect(x+bw+2,y2,bw-2,bh2); ctx.fill();
    }
    ctx.fillStyle='rgba(255,255,255,.2)'; ctx.font='8px system-ui'; ctx.textAlign='center';
    ctx.fillText(months[i],x+bw/2,H-8);
  });
}

function drawDonut() {
  const canvas=document.getElementById('donut-canvas'); if(!canvas) return;
  const ctx=canvas.getContext('2d');
  const s=Model.getStats(); const total=s.total||1;
  canvas.width=150; canvas.height=150;
  const cx=75,cy=75,R=58,r=40;
  const segs=[{v:s.available,c0:'#E0A030',c1:'#8A5810'},{v:s.reserved,c0:'#6090E0',c1:'#3050A0'},{v:s.sold,c0:'#E06060',c1:'#902020'}];
  let angle=-Math.PI/2;
  segs.forEach(sg=>{
    if(!sg.v) return;
    const sweep=(sg.v/total)*Math.PI*2;
    const g=ctx.createLinearGradient(cx-R,cy-R,cx+R,cy+R);
    g.addColorStop(0,sg.c0); g.addColorStop(1,sg.c1);
    ctx.beginPath(); ctx.moveTo(cx,cy); ctx.arc(cx,cy,R,angle,angle+sweep); ctx.closePath();
    ctx.fillStyle=g; ctx.fill(); angle+=sweep;
  });
  ctx.beginPath(); ctx.arc(cx,cy,r,0,Math.PI*2); ctx.fillStyle='#0A0A0F'; ctx.fill();
  ctx.fillStyle='rgba(240,232,208,.9)'; ctx.font='bold 18px system-ui';
  ctx.textAlign='center'; ctx.textBaseline='middle';
  ctx.fillText(total,cx,cy-5);
  ctx.font='7px system-ui'; ctx.fillStyle='rgba(255,255,255,.3)';
  ctx.fillText('ŒUVRES',cx,cy+9);
  const leg=document.getElementById('donut-legend'); if(!leg) return;
  leg.innerHTML=[{l:'Disponible',v:s.available,c:'#E0A030'},{l:'Réservé',v:s.reserved,c:'#6090E0'},{l:'Vendu',v:s.sold,c:'#E06060'}]
    .map(l=>`<div class="dl-row"><div class="dl-lbl"><div class="dl-dot" style="background:${l.c}"></div>${l.l}</div><div class="dl-bg"><div class="dl-f" style="background:${l.c};width:${(l.v/total*100).toFixed(0)}%"></div></div><div class="dl-n">${l.v}</div></div>`).join('');
}

function drawSparkline(id,data,color) {
  const canvas=document.getElementById(id); if(!canvas) return;
  const W=canvas.offsetWidth||200, H=28;
  canvas.width=W; canvas.height=H;
  const ctx=canvas.getContext('2d');
  const max=Math.max(...data)||1, min=Math.min(...data);
  const pts=data.map((v,i)=>({x:(i/(data.length-1))*W,y:H-((v-min)/(max-min||1))*(H-4)-2}));
  const grad=ctx.createLinearGradient(0,0,0,H);
  grad.addColorStop(0,color.replace('rgb','rgba').replace(')',',0.25)')); grad.addColorStop(1,color.replace('rgb','rgba').replace(')',',0)'));
  ctx.beginPath(); ctx.moveTo(pts[0].x,H); pts.forEach(p=>ctx.lineTo(p.x,p.y)); ctx.lineTo(pts[pts.length-1].x,H); ctx.closePath();
  ctx.fillStyle=grad; ctx.fill();
  ctx.beginPath(); pts.forEach((p,i)=>i===0?ctx.moveTo(p.x,p.y):ctx.lineTo(p.x,p.y));
  ctx.strokeStyle=color; ctx.lineWidth=1.5; ctx.stroke();
  const last=pts[pts.length-1];
  ctx.beginPath(); ctx.arc(last.x,last.y,2.5,0,Math.PI*2); ctx.fillStyle=color; ctx.fill();
}
function drawAllSparklines() {
  const s=Model.getStats();
  drawSparkline('spark1',[29,30,31,32,33,33,34,35,35,36,s.total],'rgb(220,160,60)');
  drawSparkline('spark2',[260,280,300,320,340,325,350,375,400,420,s.totalLikes],'rgb(220,160,60)');
  drawSparkline('spark3',[55,65,80,90,100,95,108,120,130,140,s.totalBuys],'rgb(80,140,240)');
  drawSparkline('spark4',[22,21,22,21,20,21,20,19,19,18,s.available],'rgb(74,222,128)');
}

// ─── Hero Canvas ──────────────────────────────────────────
function initHeroCanvas() {
  const canvas=document.getElementById('hero-canvas'); if(!canvas) return;
  const ctx=canvas.getContext('2d');
  let W,H,parts=[];
  function resize(){W=canvas.width=canvas.offsetWidth;H=canvas.height=canvas.offsetHeight;}
  resize(); window.addEventListener('resize',resize);
  // Vivid painter colors for hero particles
  const HUES=[0,30,120,240,280,180,60];
  function spawn(){return{x:Math.random()*W,y:H+20,vx:(Math.random()-.5)*.7,vy:-(0.4+Math.random()*.9),r:2+Math.random()*7,life:1,decay:.003+Math.random()*.005,h:HUES[Math.floor(Math.random()*HUES.length)],s:55+Math.random()*40,l:50+Math.random()*25};}
  for(let i=0;i<40;i++){const p=spawn();p.y=Math.random()*H;p.life=Math.random();parts.push(p);}
  let frame;
  function draw(){
    ctx.clearRect(0,0,W,H);
    if(Math.random()<.018){
      ctx.beginPath();
      const bx=Math.random()*W,by=Math.random()*H;
      ctx.moveTo(bx,by);
      ctx.bezierCurveTo(bx+(Math.random()-.5)*220,by+(Math.random()-.5)*90,bx+(Math.random()-.5)*220,by+(Math.random()-.5)*90,bx+(Math.random()-.5)*320,by+(Math.random()-.5)*110);
      ctx.strokeStyle=`hsla(${HUES[Math.floor(Math.random()*HUES.length)]},70%,55%,.025)`;
      ctx.lineWidth=10+Math.random()*24; ctx.stroke();
    }
    if(parts.length<60) parts.push(spawn());
    parts.forEach((p,i)=>{
      p.x+=p.vx;p.y+=p.vy;p.life-=p.decay;
      if(p.life<=0){parts[i]=spawn();return;}
      ctx.beginPath();ctx.arc(p.x,p.y,p.r*p.life,0,Math.PI*2);
      ctx.fillStyle=`hsla(${p.h},${p.s}%,${p.l}%,${p.life*.4})`;ctx.fill();
    });
    frame=requestAnimationFrame(draw);
  }
  draw();
  return ()=>cancelAnimationFrame(frame);
}

// ─── Scroll + reveal ──────────────────────────────────────
function initScrollAnimations() {
  if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);

    // Initialise slider
    initExperienceSlider();

    // Fade-in reveals (enhanced with scale and rotation for vibrancy)
    document.querySelectorAll('.reveal, .reveal-up, .reveal-left, .reveal-card').forEach(el => {
      // Different animations based on class
      let yOffset = el.classList.contains('reveal-up') ? 60 : 0;
      let xOffset = el.classList.contains('reveal-left') ? -60 : 0;
      let scale = el.classList.contains('reveal-card') ? 0.9 : 0.95;
      let rot = el.classList.contains('reveal-card') ? (Math.random() > 0.5 ? 2 : -2) : 0;
      
      gsap.fromTo(el, 
        { opacity: 0, y: yOffset, x: xOffset, scale: scale, rotation: rot },
        { 
          scrollTrigger: {
            trigger: el,
            start: 'top 85%',
          },
          opacity: 1, y: 0, x: 0, scale: 1, rotation: 0, 
          duration: 1, ease: 'back.out(1.2)',
          onComplete: () => { el.style.transform = ''; el.classList.add('is-visible') } // ensure native tilt works after
        }
      );
    });

    // Timeline staggered slide-in (if Timeline exists)
    const tlItems = document.querySelectorAll('.timeline .tl-item');
    if(tlItems.length > 0) {
       gsap.fromTo(tlItems, 
         { opacity: 0, x: -30 }, 
         { 
           scrollTrigger: { trigger: '.timeline', start: 'top 75%' }, 
           opacity: 1, x: 0, duration: 0.8, stagger: 0.2, ease: "power2.out" 
         }
       );
       // Ensure they also get the standard reveal class to sync CSS opacity
       tlItems.forEach(el => el.classList.add('is-visible'));
    }

  } else {
    // Fallback IntersectionObserver
    const io=new IntersectionObserver(es=>{
      es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('is-visible');io.unobserve(e.target);}});
    },{threshold:.1});
    document.querySelectorAll('.reveal,.reveal-up,.reveal-left, .reveal-card').forEach(el=>io.observe(el));
    initExperienceSlider();
  }
}

function initExperienceSlider() {
  const wrap = document.querySelector('.process-slider-wrap');
  const layer = document.getElementById('sketch-layer');
  const handle = document.getElementById('slider-handle');
  if(!wrap || !layer || !handle) return;
  
  const sketchImg = layer.querySelector('img');
  
  function resizeImg() {
     if(sketchImg) sketchImg.style.width = wrap.offsetWidth + 'px';
  }
  resizeImg();
  window.addEventListener('resize', resizeImg);

  let isDown = false;
  function move(e) {
    if(!isDown && e.type !== 'mousemove') return; 
    let clientX = e.clientX || (e.touches && e.touches[0].clientX);
    if(clientX === undefined) return;
    
    const rect = wrap.getBoundingClientRect();
    let x = clientX - rect.left;
    let pct = (x / rect.width) * 100;
    pct = Math.max(0, Math.min(pct, 100)); // clamp 0-100
    
    layer.style.width = pct + '%';
    handle.style.left = pct + '%';
  }

  // Hover mode for desktop
  wrap.addEventListener('mousemove', move);
  
  // Drag mode for mobile
  wrap.addEventListener('touchstart', ()=> { isDown = true; });
  wrap.addEventListener('touchend', ()=> { isDown = false; });
  wrap.addEventListener('touchmove', (e)=> {
    if(isDown) { e.preventDefault(); move(e); }
  }, {passive: false});
}

// ─── Utilities ────────────────────────────────────────────
function showToast(msg) {
  const t=document.getElementById('toast'); if(!t) return;
  t.textContent=msg; t.classList.add('show');
  clearTimeout(t._t); t._t=setTimeout(()=>t.classList.remove('show'),3400);
}
function animCounter(id, target) {
  const el=document.getElementById(id); if(!el) return;
  const prev=parseInt(el.textContent)||0, dur=1000; let t0=null;
  const step=ts=>{if(!t0)t0=ts;const p=Math.min((ts-t0)/dur,1),e=1-Math.pow(1-p,3);el.textContent=Math.floor(prev+(target-prev)*e);if(p<1)requestAnimationFrame(step);else el.textContent=target;};
  requestAnimationFrame(step);
}
function runHomeCounters() {
  if (typeof gsap !== 'undefined') {
    // GSAP Intro animation
    gsap.to('#hero-bg-video', { opacity: 1, duration: 2, ease: 'linear' });
    gsap.to('.hero-title-inner', { y: '0%', duration: 1.2, ease: 'power4.out', stagger: 0.15, delay: 0.2 });
    gsap.to('.hero-eyebrow, .hero-body, .hero-actions', { y: 0, opacity: 1, duration: 1, stagger: 0.2, delay: 0.8, ease: 'power3.out' });
  } else {
    // Fallback
    const video = document.getElementById('hero-bg-video');
    if(video) video.style.opacity = '1';
  }

  document.querySelectorAll('[data-count]').forEach(el=>{
    const target=parseInt(el.dataset.count)||0; let t0=null; const dur=1800;
    const step=ts=>{if(!t0)t0=ts;const p=Math.min((ts-t0)/dur,1),e=1-Math.pow(1-p,4);el.textContent=Math.floor(e*target);if(p<1)requestAnimationFrame(step);else el.textContent=target;};
    requestAnimationFrame(step);
  });
}
function updateClock() {
  const n=new Date(),pad=x=>String(x).padStart(2,'0');
  _setEl('bo-time',`${pad(n.getHours())}:${pad(n.getMinutes())}:${pad(n.getSeconds())}`);
}
function _setEl(id,v){const el=document.getElementById(id);if(el)el.textContent=v;}
function initParallax(){}  // noop placeholder

// ─── Export ───────────────────────────────────────────────
window.View = {
  makeSVG,
  renderGallery,renderSocialLinks,
  openLightbox,closeLightbox,lightboxNext,lightboxPrev,
  renderKPIs,drawBarChart,drawDonut,drawAllSparklines,
  renderTopWorks,renderCatList,renderBOTable,renderBOSocialTable,
  openWorkModal,closeWorkModal,openSocialModal,closeSocialModal,
  openConfirm,closeConfirm,
  showImgPreview,resetImgUpload,
  navigateTo,showBackoffice,hideBackoffice,
  showToast,animCounter,runHomeCounters,updateClock,
  initHeroCanvas,initScrollAnimations,initParallax,
  initExperienceSlider,
};
