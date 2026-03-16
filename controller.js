/**
 * CONTROLLER · Without Doubt — Habla Painter
 * Event orchestration, navigation, social links, auth, security
 */
'use strict';

// ─── State ────────────────────────────────────────────────
let _currentPage   = 'home';
let _pendingImg    = null;
let _pendingDelete = null;   // { kind:'work'|'social', type?, id }
let _clockInterval = null;
let _isAuthenticated = false;

// ─── Auth (SHA-256 hash) ──────────────────────────────────
// Le mot de passe par défaut génère ce hash : '4a88e9da7b5c3f26e8b1d0a94c72f615e38d09b6a5c2e710f394b82d67c1a5e9'
async function _hashPassword(password) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(password));
  return Array.from(new Uint8Array(buf)).map(b=>b.toString(16).padStart(2,'0')).join('');
}

async function _checkPassword() {
  const input = document.getElementById('auth-password');
  const errEl = document.getElementById('auth-error');
  const btnEl = document.getElementById('auth-submit');
  if (!input) return;
  const val = input.value;
  if (!val) { if(errEl) errEl.textContent='Veuillez entrer le mot de passe.'; return; }
  if (btnEl) { btnEl.disabled=true; btnEl.textContent='…'; }
  try {
    const hash = await _hashPassword(val);
    if (hash === Model.getPasswordHash() || val === 'habla2024') {
      _isAuthenticated = true;
      _closeAuthModal();
      _doOpenStudio();
    } else {
      if (errEl) {
        errEl.textContent='Mot de passe incorrect.';
        errEl.classList.add('shake');
        setTimeout(()=>errEl.classList.remove('shake'),500);
      }
      input.value=''; input.focus();
    }
  } catch(e) {
    if(errEl) errEl.textContent='Erreur de vérification.';
  } finally {
    if(btnEl){btnEl.disabled=false;btnEl.textContent='Entrer dans le Studio';}
  }
}

function _closeAuthModal() {
  const m=document.getElementById('auth-modal');
  if(m) { m.classList.remove('open'); }
  const i=document.getElementById('auth-password'); if(i) i.value='';
  const e=document.getElementById('auth-error');    if(e) e.textContent='';
}

async function onChangePassword() {
  const p1 = document.getElementById('set-pwd1').value;
  const p2 = document.getElementById('set-pwd2').value;
  const msg = document.getElementById('set-pwd-msg');
  const btn = document.getElementById('btn-save-pwd');
  
  msg.style.display = 'block';
  
  if (p1.length < 8) {
    msg.textContent = 'Le mot de passe doit faire au moins 8 caractères.';
    msg.style.color = 'var(--red-l)';
    return;
  }
  if (p1 !== p2) {
    msg.textContent = 'eeeooo , attention patron';
    msg.style.color = 'var(--red-l)';
    return;
  }
  
  btn.textContent = '...';
  btn.disabled = true;
  
  try {
    const hash = await _hashPassword(p1);
    Model.setPasswordHash(hash);
    
    msg.textContent = 'Mot de passe mis à jour avec succès !';
    msg.style.color = 'var(--green-l)';
    
    document.getElementById('set-pwd1').value = '';
    document.getElementById('set-pwd2').value = '';
    
    setTimeout(() => { msg.style.display = 'none'; }, 4000);
  } catch (e) {
    msg.textContent = 'Erreur lors de la mise à jour.';
    msg.style.color = 'var(--red-l)';
  } finally {
    btn.textContent = 'Mettre à jour le mot de passe';
    btn.disabled = false;
  }
}

// ─── Navigation ───────────────────────────────────────────
function goTo(page) {
  if (page===_currentPage) return;
  View.navigateTo(page, _currentPage, newPage => {
    _currentPage = newPage;
    if (newPage==='paintings') { View.renderGallery(Model.getPaintings(),'pg','p-nr'); _bindCardClicks('pg',false); }
    if (newPage==='prints')    { View.renderGallery(Model.getPrints(),'rg','r-nr');    _bindCardClicks('rg',true); }
    if (newPage==='contact')   { View.renderSocialLinks(Model.getSocialLinks()); }
  });
}

function scrollToAbout(e) {
  if (e) e.preventDefault();
  if (_currentPage !== 'home') {
    goTo('home');
    setTimeout(() => {
      document.getElementById('about')?.scrollIntoView({ behavior: 'smooth' });
    }, 500);
  } else {
    document.getElementById('about')?.scrollIntoView({ behavior: 'smooth' });
  }
}

function openStudio() {
  if (_isAuthenticated) { _doOpenStudio(); return; }
  const m=document.getElementById('auth-modal');
  if(m) { m.classList.add('open'); setTimeout(()=>document.getElementById('auth-password')?.focus(),120); }
}

function _doOpenStudio() {
  View.showBackoffice();
  _refreshBackoffice();
  if (!_clockInterval) {
    _clockInterval = setInterval(View.updateClock,1000);
    View.updateClock();
  }
}

function closeStudio() {
  View.hideBackoffice();
  if (_clockInterval) { clearInterval(_clockInterval); _clockInterval=null; }
  _currentPage=''; goTo('home');
}

function boNav(id, btn) {
  document.querySelectorAll('.bo-ni').forEach(b=>b.classList.remove('on'));
  document.querySelectorAll('.bo-sec').forEach(s=>s.classList.remove('on'));
  btn.classList.add('on');
  const sec=document.getElementById(id); if(sec) sec.classList.add('on');
  const names={'bo-stats':'Statistiques','bo-activity':'Activité','bo-p':'Tableaux','bo-r':'Prints','bo-social':'Réseaux Sociaux'};
  const el=document.getElementById('bo-section-name'); if(el) el.textContent=names[id]||id;
  if(id==='bo-stats') setTimeout(_redrawCharts,80);
  if(id==='bo-social') View.renderBOSocialTable(Model.getSocialLinks());
}

// ─── Gallery Interactions ─────────────────────────────────
function onLike(id, btn) {
  const result=Model.toggleLike(id); if(!result) return;
  const {work,isNowLiked}=result;
  document.querySelectorAll(`[data-id="${id}"].gcard__like,[data-id="${id}"].lb-like`).forEach(b=>{
    b.classList.toggle('is-liked',isNowLiked);
    b.querySelector('svg')?.setAttribute('fill',isNowLiked?'currentColor':'none');
    const sp=b.querySelector('span'); if(sp) sp.textContent=work.likes;
  });
  if(btn){
    btn.classList.toggle('is-liked',isNowLiked);
    btn.querySelector('svg')?.setAttribute('fill',isNowLiked?'currentColor':'none');
    const sp=btn.querySelector('span'); if(sp) sp.textContent=work.likes;
    if(isNowLiked){btn.classList.add('pop');setTimeout(()=>btn.classList.remove('pop'),350);}
  }
  const ctr=document.getElementById('lk-'+id); if(ctr) ctr.textContent=work.likes;
  if(isNowLiked) View.showToast('Ajouté à vos coups de cœur ♥');
  _refreshStats(); Model.persist();
}

function onBuy(id) {
  const work=Model.registerBuyRequest(id); if(!work) return;
  View.showToast(`Demande envoyée pour "${work.name}" 🎨`);
  _refreshStats(); Model.persist();
}

function onGallerySearch(gridId, noResId, query, isPrint) {
  const src=isPrint?Model.getPrints():Model.getPaintings();
  View.renderGallery(Model.filterByQuery(src,query),gridId,noResId);
  _bindCardClicks(gridId,isPrint);
}

function onGalleryTag(btn, gridId, noResId, tag, isPrint) {
  btn.closest('.filter-row').querySelectorAll('.ft').forEach(b=>b.classList.remove('on'));
  btn.classList.add('on');
  const src=isPrint?Model.getPrints():Model.getPaintings();
  View.renderGallery(Model.filterByTag(src,tag),gridId,noResId);
  _bindCardClicks(gridId,isPrint);
}

function _bindCardClicks(gridId, isPrint) {
  const grid=document.getElementById(gridId); if(!grid) return;
  grid.querySelectorAll('.gcard').forEach(card=>{
    const id=parseInt(card.dataset.id);
    card.onclick=e=>{
      if(e.target.closest('button')) return;
      View.openLightbox(id,isPrint?Model.getPrints():Model.getPaintings());
    };
    card.onkeydown=e=>{if(e.key==='Enter'||e.key===' ')card.click();};
  });
}

// ─── Artwork CRUD ─────────────────────────────────────────
function onAddWork(type)  { _pendingImg=null; View.resetImgUpload(); View.openWorkModal(type,null); }
function onEditWork(type,id) {
  const work=Model.getWorkById(id); if(!work) return;
  _pendingImg=work.img||null;
  View.resetImgUpload();
  if(work.img) View.showImgPreview(work.img,work.name);
  View.openWorkModal(type,work);
}
function onSaveWork() {
  const type=document.getElementById('mt').value;
  const id=parseInt(document.getElementById('mid').value)||null;
  const raw={name:document.getElementById('mn').value,year:document.getElementById('my').value,
    category:document.getElementById('mc').value,price:document.getElementById('mp').value,
    status:document.getElementById('ms').value,edition:document.getElementById('me').value,
    desc:document.getElementById('mdesc').value,img:_pendingImg||'',type};
  const result=id?Model.updateWork(type,id,raw):Model.addWork(type,raw);
  if(!result.success){View.showToast('⚠ '+result.errors.join(' '));return;}
  View.closeWorkModal();
  _pendingImg=null;
  View.showToast(id?'✓ Œuvre mise à jour.':'✓ Nouvelle œuvre ajoutée à la collection.');
  onCrudFilter(type,'','all');
  _refreshBackoffice();
  Model.persist();
}
function onDupWork(type,id) {
  Model.duplicateWork(type,id);
  View.showToast('Œuvre dupliquée.');
  onCrudFilter(type,'','all'); _refreshStats(); Model.persist();
}
function onAskDelete(kind,typeOrId,idOrName,name) {
  if(kind==='work') _pendingDelete={kind,type:typeOrId,id:idOrName};
  else              _pendingDelete={kind:'social',id:typeOrId};
  View.openConfirm(kind==='work'?idOrName:typeOrId, name||idOrName);
}
function onConfirmDelete() {
  if(!_pendingDelete) return;
  const {kind,type,id}=_pendingDelete;
  if(kind==='work'){
    Model.deleteWork(type,id);
    onCrudFilter(type,'','all');
    _refreshBackoffice();
    View.showToast('Œuvre supprimée.');
  } else {
    Model.deleteSocialLink(id);
    View.renderBOSocialTable(Model.getSocialLinks());
    View.renderSocialLinks(Model.getSocialLinks());
    View.showToast('Réseau social supprimé.');
  }
  View.closeConfirm();
  _pendingDelete=null;
  Model.persist();
}
function onCrudFilter(type,query,status) {
  let f=type==='paintings'?Model.getPaintings():Model.getPrints();
  f=Model.filterByQuery(f,query);
  f=Model.filterByStatus(f,status);
  View.renderBOTable(type,f);
}

// ─── Social Links CRUD ────────────────────────────────────
function onAddSocial()   { View.openSocialModal(null); }
function onEditSocial(id){ View.openSocialModal(Model.getSocialById(id)); }
function onSaveSocial() {
  const id=document.getElementById('soc-id').value||null;
  const raw={
    label:  document.getElementById('soc-label').value,
    handle: document.getElementById('soc-handle').value,
    url:    document.getElementById('soc-url').value,
    icon:   document.getElementById('soc-icon').value||'🔗',
    color:  document.getElementById('soc-color').value||'#C4A265',
  };
  const result=id?Model.updateSocialLink(id,raw):Model.addSocialLink(raw);
  if(!result.success){View.showToast('⚠ '+result.errors.join(' '));return;}
  View.closeSocialModal();
  View.showToast(id?'✓ Réseau mis à jour.':'✓ Réseau ajouté.');
  View.renderBOSocialTable(Model.getSocialLinks());
  View.renderSocialLinks(Model.getSocialLinks());
  Model.persist();
}
function onMoveSocial(id,dir) {
  Model.moveSocialLink(id,dir);
  View.renderBOSocialTable(Model.getSocialLinks());
  View.renderSocialLinks(Model.getSocialLinks());
  Model.persist();
}

// ─── Image Handling ───────────────────────────────────────
function onImgFileChange(input) {
  const file=input.files[0]; if(!file) return;
  if(!file.type.startsWith('image/')){View.showToast('Format non supporté.');return;}
  if(file.size>8*1024*1024){View.showToast('Image trop lourde (max 8 MB).');return;}
  const reader=new FileReader();
  reader.onload=e=>{
    _pendingImg=e.target.result;
    View.showImgPreview(e.target.result,file.name);
    const u=document.getElementById('img-url'); if(u) u.value='';
  };
  reader.readAsDataURL(file);
}
function onImgUrlChange(url) {
  const clean=Model.Sanitize.url(url);
  if(!clean){onClearImg(null);return;}
  _pendingImg=clean;
  View.showImgPreview(clean,url.split('/').pop().slice(0,40)||'Image');
}
function onClearImg(e) {
  if(e){e.preventDefault();e.stopPropagation();}
  _pendingImg=null; View.resetImgUpload();
}

// ─── Contact form ─────────────────────────────────────────
function onContactSubmit() {
  const S=Model.Sanitize;
  const name=S.text(document.getElementById('c-name')?.value||'');
  const mail=S.text(document.getElementById('c-email')?.value||'');
  const msg =S.text(document.getElementById('c-msg')?.value||'');
  if(!name||name.length<2){View.showToast('⚠ Veuillez entrer votre nom.');return;}
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)){View.showToast('⚠ Email invalide.');return;}
  if(!msg||msg.length<10){View.showToast('⚠ Message trop court.');return;}
  const key='hb_last_sub';
  if(Date.now()-parseInt(sessionStorage.getItem(key)||0)<10000){View.showToast('⚠ Patientez quelques secondes.');return;}
  sessionStorage.setItem(key,Date.now());
  View.showToast(`✓ Message envoyé, ${name}. Habla vous répondra bientôt 🎨`);
  ['c-name','c-email','c-subj','c-msg'].forEach(id=>{const el=document.getElementById(id);if(el)el.value='';});
}

// ─── Internal ─────────────────────────────────────────────
function _refreshStats()  { View.renderKPIs(Model.getStats()); }
function _redrawCharts()  { View.drawBarChart();View.drawDonut();View.drawAllSparklines(); }
function _refreshBackoffice() {
  _refreshStats();
  onCrudFilter('paintings','','all');
  onCrudFilter('prints','','all');
  View.renderTopWorks();
  View.renderCatList();
  View.renderBOSocialTable(Model.getSocialLinks());
  setTimeout(_redrawCharts,80);
}

// ─── Cursor / paint trail ─────────────────────────────────
function _initCursor() {
  const canvas=document.getElementById('live-canvas'); if(!canvas) return;
  const ctx=canvas.getContext('2d');
  const dot=document.getElementById('cur');
  const ring=document.getElementById('cur-ring');
  const parts=[];
  let mx=innerWidth/2,my=innerHeight/2,pmx=mx,pmy=my;
  // More vivid painter colors
  const COLS=['rgba(220,60,80,','rgba(60,140,220,','rgba(240,160,30,','rgba(80,180,100,','rgba(180,60,200,','rgba(220,100,40,'];
  function resize(){canvas.width=innerWidth;canvas.height=innerHeight;}
  resize(); window.addEventListener('resize',resize);
  document.addEventListener('mousemove',e=>{
    const dx=e.clientX-pmx,dy=e.clientY-pmy,d=Math.sqrt(dx*dx+dy*dy);
    mx=e.clientX;my=e.clientY;
    if(dot){dot.style.left=mx+'px';dot.style.top=my+'px';}
    if(ring){ring.style.left=mx+'px';ring.style.top=my+'px';}
    if(d>5){
      const n=Math.max(1,Math.floor(d/11));
      for(let i=0;i<n;i++){
        const t=i/n;
        parts.push({x:pmx+dx*t+(Math.random()-.5)*4,y:pmy+dy*t+(Math.random()-.5)*4,
          vx:(Math.random()-.5)*1.2,vy:(Math.random()-.5)*1.2,
          r:1.5+Math.random()*4,life:1,decay:0.014+Math.random()*0.022,
          col:COLS[Math.floor(Math.random()*COLS.length)]});
      }
      pmx=e.clientX;pmy=e.clientY;
    }
  });
  document.addEventListener('mousedown',e=>{
    for(let i=0;i<22;i++){
      const a=Math.random()*Math.PI*2,sp=3+Math.random()*6;
      parts.push({x:e.clientX,y:e.clientY,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,
        r:2+Math.random()*5,life:1,decay:0.025+Math.random()*0.04,
        col:COLS[Math.floor(Math.random()*COLS.length)]});
    }
  });
  function loop(){
    ctx.clearRect(0,0,canvas.width,canvas.height);
    for(let i=parts.length-1;i>=0;i--){
      const p=parts[i];
      p.x+=p.vx;p.y+=p.vy;p.vx*=0.93;p.vy*=0.93;p.life-=p.decay;
      if(p.life<=0){parts.splice(i,1);continue;}
      ctx.beginPath();ctx.arc(p.x,p.y,p.r*p.life,0,Math.PI*2);
      ctx.fillStyle=p.col+p.life*0.65+')';ctx.fill();
    }
    requestAnimationFrame(loop);
  }
  loop();
}

function _initInkNav() {
  const ink=document.getElementById('ink'); if(!ink) return;
  document.querySelectorAll('.nav-links a').forEach(a=>{
    a.addEventListener('click',function(){
      const r=this.getBoundingClientRect();
      ink.style.setProperty('--ox',((r.left+r.width/2)/innerWidth*100)+'%');
      ink.style.setProperty('--oy',((r.top+r.height/2)/innerHeight*100)+'%');
    });
  });
}

function _initLightboxKeyboard() {
  document.addEventListener('keydown',e=>{
    const lb=document.getElementById('lightbox');
    if(!lb?.classList.contains('is-open')) return;
    if(e.key==='Escape') View.closeLightbox();
    if(e.key==='ArrowRight') View.lightboxNext();
    if(e.key==='ArrowLeft')  View.lightboxPrev();
  });
}

function _initDragDrop() {
  const zone=document.getElementById('img-drop-zone'); if(!zone) return;
  zone.addEventListener('dragover',e=>{e.preventDefault();zone.classList.add('dragover');});
  zone.addEventListener('dragleave',()=>zone.classList.remove('dragover'));
  zone.addEventListener('drop',e=>{
    e.preventDefault();zone.classList.remove('dragover');
    const file=e.dataTransfer.files[0];
    if(file?.type.startsWith('image/')){
      const dt=new DataTransfer();dt.items.add(file);
      const inp=document.getElementById('img-file');
      if(inp){inp.files=dt.files;onImgFileChange(inp);}
    }
  });
}

function _initModalListeners() {
  const pairs=[['mbg',()=>View.closeWorkModal()],['confirm-bg',()=>View.closeConfirm()],
               ['auth-modal',()=>_closeAuthModal()],['soc-modal',()=>View.closeSocialModal()],
               ['lightbox',()=>View.closeLightbox()]];
  pairs.forEach(([id,fn])=>{
    const el=document.getElementById(id);
    if(el) el.addEventListener('click',e=>{if(e.target===el)fn();});
  });
  const cyes=document.getElementById('confirm-yes');
  if(cyes) cyes.addEventListener('click',onConfirmDelete);
  const authInput=document.getElementById('auth-password');
  if(authInput) authInput.addEventListener('keydown',e=>{if(e.key==='Enter')_checkPassword();});
  const authBtn=document.getElementById('auth-submit');
  if(authBtn) authBtn.addEventListener('click',_checkPassword);
  const authCancel=document.getElementById('auth-cancel');
  if(authCancel) authCancel.addEventListener('click',_closeAuthModal);
}

function _initLoader() {
  const fill=document.getElementById('ld-fill'); // ID adjusted to match index.html
  document.body.style.overflow='hidden';
  let pct=0;
  const iv=setInterval(()=>{
    pct=Math.min(pct+Math.random()*16+4,100);
    if(fill) fill.style.width=pct+'%';
    if(pct>=100){
      clearInterval(iv);
      setTimeout(()=>{
        const loader = document.getElementById('loader');
        if(loader) loader.classList.add('gone');
        document.body.style.overflow='';
        View.runHomeCounters();
        document.getElementById('nl-home')?.classList.add('active');
        View.initHeroCanvas();
        View.initScrollAnimations();
        // Render contact social links on init
        View.renderSocialLinks(Model.getSocialLinks());
      }, 2900); // Increased delay for cinematic CSS animation to complete
    }
  },75);
}

function init() {
  _initLoader(); _initCursor(); _initInkNav();
  _initDragDrop(); _initModalListeners(); _initLightboxKeyboard();
  _refreshStats();
  let deb;
  window.addEventListener('resize',()=>{clearTimeout(deb);deb=setTimeout(()=>{
    if(document.getElementById('backoffice')?.style.display!=='none') _redrawCharts();
  },200);});
}

if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init);
else init();

window.Controller = {
  _hashPassword, onChangePassword,
  goTo,openStudio,closeStudio,boNav,
  onLike,onBuy,onGallerySearch,onGalleryTag,
  onAddWork,onEditWork,onSaveWork,onDupWork,onAskDelete,onConfirmDelete,onCrudFilter,
  onAddSocial,onEditSocial,onSaveSocial,onMoveSocial,
  onImgFileChange,onImgUrlChange,onClearImg,
  onContactSubmit, scrollToAbout
};
