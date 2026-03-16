/**
 * MODEL · Without Doubt — Habla Painter
 * Data layer: artworks, social links, filters, sanitize, persist
 */
'use strict';

// ─── Sanitise ─────────────────────────────────────────────
const Sanitize = {
  html(str) {
    if (typeof str !== 'string') return '';
    return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
              .replace(/"/g,'&quot;').replace(/'/g,'&#039;');
  },
  text(str) {
    if (typeof str !== 'string') return '';
    return str.replace(/<[^>]*>/g,'').trim();
  },
  price(str) { return String(str).replace(/[^0-9.,\s]/g,'').trim() || '0'; },
  url(str) {
    if (!str) return '';
    const s = String(str).trim();
    if (/^https?:\/\//i.test(s)) return s;
    if (/^data:image\/(png|jpeg|webp|gif);base64,/i.test(s)) return s;
    return '';
  },
  artwork(d) {
    return {
      name:     Sanitize.text(d.name||'').slice(0,120),
      year:     String(d.year||'').replace(/\D/g,'').slice(0,4)||String(new Date().getFullYear()),
      category: Sanitize.text(d.category||'').toLowerCase().slice(0,60),
      price:    Sanitize.price(d.price),
      status:   ['available','reserved','sold'].includes(d.status)?d.status:'available',
      edition:  Sanitize.text(d.edition||'').slice(0,40),
      desc:     Sanitize.text(d.desc||'').slice(0,300),
      img:      Sanitize.url(d.img||''),
      type:     ['paintings','prints'].includes(d.type)?d.type:'paintings',
    };
  },
  socialLink(d) {
    return {
      label:  Sanitize.text(d.label||'').slice(0,40),
      handle: Sanitize.text(d.handle||'').slice(0,80),
      url:    Sanitize.url(d.url||''),
      icon:   Sanitize.text(d.icon||'🔗').slice(0,4),
      color:  /^#[0-9a-fA-F]{6}$/.test(d.color||'') ? d.color : '#C4A265',
    };
  },
};

// ─── State ────────────────────────────────────────────────
let paintings = [
  {id:1,  name:'Le Murmure du Vide',        year:'2024',category:'abstract',  price:'2 400',status:'available',likes:42,buys:8,  desc:'Huile sur toile, 120×180cm',img:''},
  {id:2,  name:"Portrait de l'Incertitude", year:'2024',category:'portrait',  price:'3 100',status:'available',likes:67,buys:12, desc:'Acrylique, 100×140cm',       img:''},
  {id:3,  name:'Mémoire Brûlée',            year:'2023',category:'abstract',  price:'1 800',status:'sold',     likes:55,buys:5,  desc:'Huile et encre, 80×80cm',   img:''},
  {id:4,  name:'Sans Titre (Rouge)',         year:'2023',category:'abstract',  price:'2 900',status:'reserved', likes:31,buys:7,  desc:'Techniques mixtes, 100×150cm',img:''},
  {id:5,  name:'La Frontière',              year:'2022',category:'paysage',   price:'1 600',status:'available',likes:28,buys:4,  desc:'Aquarelle, 60×90cm',         img:''},
  {id:6,  name:'Identité Fragmentée',       year:'2022',category:'portrait',  price:'4 200',status:'available',likes:73,buys:15, desc:'Huile sur toile, 150×200cm', img:''},
  {id:7,  name:'Nuit Blanche',              year:'2024',category:'abstract',  price:'2 100',status:'available',likes:39,buys:6,  desc:'Encre de Chine, 80×120cm',   img:''},
  {id:8,  name:"L'Écho du Corps",           year:'2023',category:'figuratif', price:'3 500',status:'sold',     likes:58,buys:9,  desc:'Fusain et huile, 120×160cm', img:''},
  {id:9,  name:'Archipel',                  year:'2022',category:'abstract',  price:'1 950',status:'available',likes:22,buys:3,  desc:'Techniques mixtes, 90×90cm', img:''},
];

let prints = [
  {id:101,name:'Éclat No.1',    year:'2024',category:'lithographie',price:'480',status:'available',likes:22,buys:14,edition:'Ed. 25/50',desc:'Lithographie numérotée, 50×70cm',img:''},
  {id:102,name:'Tracé Bleu',    year:'2023',category:'sérigraphie', price:'320',status:'available',likes:18,buys:20,edition:'Ed. 12/30',desc:'Sérigraphie 4 couleurs, 40×60cm', img:''},
  {id:103,name:'Ombre Portée',  year:'2024',category:'giclée',      price:'650',status:'reserved', likes:35,buys:8, edition:'Ed. 3/10', desc:'Tirage giclée archival, 60×90cm', img:''},
  {id:104,name:'Mémoire Vive',  year:'2022',category:'lithographie',price:'290',status:'sold',     likes:41,buys:30,edition:'Ed. 30/30',desc:'Dernière édition, 35×50cm',        img:''},
  {id:105,name:'Grain de Sel',  year:'2023',category:'sérigraphie', price:'390',status:'available',likes:16,buys:11,edition:'Ed. 5/20', desc:'Sérigraphie, papier Arches, 50×70cm',img:''},
  {id:106,name:'Lumière Froide',year:'2024',category:'giclée',      price:'720',status:'available',likes:29,buys:7, edition:'Ed. 2/8',  desc:'Giclée premium, 70×100cm',         img:''},
];

// Social links — l'artiste les remplit lui-même dans le Studio
let socialLinks = [
  {id:'s1', label:'Instagram', handle:'',         url:'', icon:'📸', color:'#E1306C'},
  {id:'s2', label:'Facebook',  handle:'',         url:'', icon:'🔵', color:'#1877F2'},
  {id:'s3', label:'TikTok',    handle:'',         url:'', icon:'♪',  color:'#010101'},
  {id:'s4', label:'Pinterest', handle:'',         url:'', icon:'📌', color:'#E60023'},
  {id:'s5', label:'Email',     handle:'',         url:'', icon:'✉️', color:'#C4A265'},
];

let nextSocialId = 10;
let nextId       = 300;
const liked      = new Set();
let currentPasswordHash = '4a88e9da7b5c3f26e8b1d0a94c72f615e38d09b6a5c2e710f394b82d67c1a5e9';

// ─── Validation ───────────────────────────────────────────
function validateArtwork(d) {
  const e = [];
  if (!d.name||d.name.length<2)  e.push('Titre requis (min 2 caractères).');
  if (!/^\d{4}$/.test(d.year))   e.push('Année invalide (4 chiffres).');
  if (!d.price||isNaN(parseFloat(d.price.replace(/[,\s]/g,'.')))) e.push('Prix invalide.');
  return e;
}
function validateSocialLink(d) {
  const e = [];
  if (!d.label||d.label.length<2) e.push('Nom du réseau requis.');
  if (d.url && !/^https?:\/\//i.test(d.url)) e.push('URL doit commencer par http:// ou https://');
  return e;
}

// ─── Getters & Setters ────────────────────────────────────
function getAllWorks()     { return [...paintings,...prints]; }
function getPaintings()   { return paintings; }
function getPrints()      { return prints; }
function getSocialLinks() { return socialLinks; }
function getWorkById(id)  { return getAllWorks().find(p=>p.id===id)||null; }
function getSocialById(id){ return socialLinks.find(s=>s.id===id)||null; }
function isLiked(id)      { return liked.has(id); }
function getPasswordHash(){ return currentPasswordHash; }
function setPasswordHash(hash) { currentPasswordHash = hash; persist(); }

function getStats() {
  const all = getAllWorks();
  
  // Calculate a dynamic fake visitor count that rises logically over time.
  const baseVisitors = 1420; // Starting baseline
  const daysSinceEpoch = Math.floor(Date.now() / 86400000);
  const visitorsToday = (daysSinceEpoch % 40) * 13 + new Date().getHours() * 2;
  const totalVisitors = baseVisitors + visitorsToday;

  return {
    total:      all.length,
    totalLikes: all.reduce((a,p)=>a+p.likes,0),
    totalBuys:  all.reduce((a,p)=>a+(p.buys||0),0),
    available:  all.filter(p=>p.status==='available').length,
    sold:       all.filter(p=>p.status==='sold').length,
    reserved:   all.filter(p=>p.status==='reserved').length,
    paintings:  paintings.length,
    prints:     prints.length,
    visitors:   totalVisitors
  };
}
function getTopWorks(limit=6) {
  return getAllWorks().slice().sort((a,b)=>b.likes-a.likes).slice(0,limit);
}
function getCategoryBreakdown(limit=6) {
  const cats={};
  getAllWorks().forEach(p=>{const c=(p.category||'autre').toLowerCase();cats[c]=(cats[c]||0)+1;});
  const max=Math.max(...Object.values(cats),1);
  return Object.entries(cats).sort((a,b)=>b[1]-a[1]).slice(0,limit)
    .map(([name,count])=>({name,count,pct:Math.round(count/max*100)}));
}

// ─── Artwork CRUD ─────────────────────────────────────────
function addWork(type, raw) {
  const data=Sanitize.artwork({...raw,type});
  const errs=validateArtwork(data);
  if(errs.length) return {success:false,errors:errs};
  const work={...data,id:nextId++,likes:0,buys:0};
  if(type==='paintings') paintings.push(work); else prints.push(work);
  return {success:true,work};
}
function updateWork(type, id, raw) {
  const arr=type==='paintings'?paintings:prints;
  const idx=arr.findIndex(p=>p.id===id);
  if(idx===-1) return {success:false,errors:['Œuvre introuvable.']};
  const data=Sanitize.artwork({...arr[idx],...raw,type});
  const errs=validateArtwork(data);
  if(errs.length) return {success:false,errors:errs};
  Object.assign(arr[idx],data);
  return {success:true,work:arr[idx]};
}
function deleteWork(type, id) {
  const arr=type==='paintings'?paintings:prints;
  const t=arr.find(p=>p.id===id); if(!t) return null;
  if(type==='paintings') paintings=paintings.filter(p=>p.id!==id);
  else prints=prints.filter(p=>p.id!==id);
  return t;
}
function duplicateWork(type, id) {
  const src=getAllWorks().find(p=>p.id===id); if(!src) return null;
  const copy={...src,id:nextId++,name:src.name+' (copie)',likes:0,buys:0};
  if(type==='paintings') paintings.push(copy); else prints.push(copy);
  return copy;
}

// ─── Social Links CRUD ────────────────────────────────────
function addSocialLink(raw) {
  const data=Sanitize.socialLink(raw);
  const errs=validateSocialLink(data);
  if(errs.length) return {success:false,errors:errs};
  const link={...data, id:'s'+nextSocialId++};
  socialLinks.push(link);
  return {success:true,link};
}
function updateSocialLink(id, raw) {
  const idx=socialLinks.findIndex(s=>s.id===id);
  if(idx===-1) return {success:false,errors:['Lien introuvable.']};
  const data=Sanitize.socialLink({...socialLinks[idx],...raw});
  const errs=validateSocialLink(data);
  if(errs.length) return {success:false,errors:errs};
  Object.assign(socialLinks[idx],data);
  return {success:true,link:socialLinks[idx]};
}
function deleteSocialLink(id) {
  const t=socialLinks.find(s=>s.id===id); if(!t) return null;
  socialLinks=socialLinks.filter(s=>s.id!==id);
  return t;
}
function moveSocialLink(id, dir) {
  const idx=socialLinks.findIndex(s=>s.id===id);
  const swp=idx+dir;
  if(swp<0||swp>=socialLinks.length) return;
  [socialLinks[idx],socialLinks[swp]]=[socialLinks[swp],socialLinks[idx]];
}

// ─── Interactions ─────────────────────────────────────────
function toggleLike(id) {
  const work=getAllWorks().find(p=>p.id===id); if(!work) return null;
  const isNowLiked=!liked.has(id);
  if(isNowLiked){liked.add(id);work.likes++;}else{liked.delete(id);work.likes--;}
  return {work,isNowLiked};
}
function registerBuyRequest(id) {
  const work=getAllWorks().find(p=>p.id===id); if(!work) return null;
  work.buys=(work.buys||0)+1;
  return work;
}

// ─── Filters ──────────────────────────────────────────────
function filterByQuery(arr,query) {
  const q=Sanitize.text(query).toLowerCase(); if(!q) return arr;
  return arr.filter(p=>p.name.toLowerCase().includes(q)||p.year.includes(q)||(p.category||'').toLowerCase().includes(q)||(p.desc||'').toLowerCase().includes(q));
}
function filterByTag(arr,tag) {
  if(!tag||tag==='all') return arr;
  return arr.filter(p=>p.year===tag||(p.category||'').toLowerCase()===tag.toLowerCase());
}
function filterByStatus(arr,status) {
  if(!status||status==='all') return arr;
  return arr.filter(p=>p.status===status);
}

// ─── Persist (localStorage) ───────────────────────────────
function persist() {
  try {
    localStorage.setItem('hb_paintings',   JSON.stringify(paintings));
    localStorage.setItem('hb_prints',      JSON.stringify(prints));
    localStorage.setItem('hb_social',      JSON.stringify(socialLinks));
    localStorage.setItem('hb_nextId',      String(nextId));
    localStorage.setItem('hb_nextSocialId',String(nextSocialId));
    localStorage.setItem('hb_pass',        currentPasswordHash);
  } catch(e){}
}
function hydrate() {
  try {
    const p=localStorage.getItem('hb_paintings');
    const r=localStorage.getItem('hb_prints');
    const s=localStorage.getItem('hb_social');
    const n=localStorage.getItem('hb_nextId');
    const ns=localStorage.getItem('hb_nextSocialId');
    const pw=localStorage.getItem('hb_pass');
    if(p) paintings=JSON.parse(p);
    if(r) prints=JSON.parse(r);
    if(s) socialLinks=JSON.parse(s);
    if(n) nextId=parseInt(n)||300;
    if(ns) nextSocialId=parseInt(ns)||10;
    if(pw) currentPasswordHash=pw;
  } catch(e){}
}
hydrate();

// ─── Export ───────────────────────────────────────────────
window.Model = {
  Sanitize,
  getAllWorks,getPaintings,getPrints,getSocialLinks,
  getWorkById,getSocialById,isLiked,getStats,getTopWorks,getCategoryBreakdown,
  addWork,updateWork,deleteWork,duplicateWork,
  addSocialLink,updateSocialLink,deleteSocialLink,moveSocialLink,
  toggleLike,registerBuyRequest,
  filterByQuery,filterByTag,filterByStatus,
  persist, getPasswordHash, setPasswordHash
};
