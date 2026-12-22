"use strict";
const DESSINS={},TEX={};
{
const PROF=SITE.mode==="prof",$=(s,p=document)=>p.querySelector(s),$$=(s,p=document)=>[...p.querySelectorAll(s)];
const main=$("#contenu"),tbi=$("#tbi");
const ech=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const memo={lire(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},ecrire(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}}};
const LIGNE=SITE.chapitres.filter(c=>c.enligne),CHAP=Object.fromEntries(SITE.chapitres.map(c=>[c.id,c])),docsDe=c=>SITE.docs.filter(d=>d.ch===c.id);
const DOC=Object.fromEntries(SITE.docs.map(d=>[d.cle,d]));
const TYPES=[["cours","Cours"],["exos","Exercices"],["act","Activités"],...(PROF?[["eval","Évaluations"]]:[])];
const sol=PROF?SOLUTIONS:{};

/* ---------- Texte et formules ---------- */
// Pas de retour à la ligne dans un produit ni dans une parenthèse courte
const insecable=m=>{let o="",fin=-1;for(let i=0;i<m.length;i++){const c=m[i];
  if(c==="("&&i>fin){let n=0,j=i;for(;j<m.length;j++){if(m[j]==="(")n++;if(m[j]===")"&&!--n)break}if(j<m.length&&m.slice(i,j).replace(/\\[a-z]+/g,"x").length<24)fin=j}
  o+=c;if(i<fin&&(c==="+"||c==="-"))o+="\\nobreak "}
  return(m.match(/\\times/g)||[]).length>2?o:o.replace(/\\times(?![a-z])/g,"\\times\\nobreak ")};
const math=m=>katex.renderToString(insecable(m),{throwOnError:false,trust:true,strict:false});
// rep : tableau des réponses du bloc, vu : indices affichés (true = tous)
function txt(s,rep,vu){
  const eq=(x,haut)=>{const s=x.split("="),ok=haut&&s.every(z=>z.trim()&&z.split("{").length===z.split("}").length&&z.split("\\left").length===z.split("\\right").length);
    return(ok?s:[x]).map(z=>`\\htmlClass{rep}{${z}}`).join("\\mathrel{\\htmlClass{rep}{=}}")}; // la réponse peut passer à la ligne après un signe égal
  const trou=(n,enMath,larg,haut)=>{
    const montre=rep&&(vu===true||vu&&vu.has(n));
    if(enMath)return montre?eq(rep[n],haut):`\\htmlClass{trou}{\\htmlData{i=${n}}{\\hspace{${larg}em}}}`;
    return montre?`<span class="rep">${txt(rep[n])}</span>`:`<span class="trou" data-i="${n}" style="width:${larg}em"></span>`};
  return s.split("$").map((p,i)=>{
    const T=/\[\[(\d+)\|([\d.]+)\]\]/g;
    if(i%2)return math(p.replace(T,(_,n,l,o)=>{const a=p.slice(0,o);return trou(+n,true,l,a.split("{").length===a.split("}").length)}));
    return p.replace(/ ([:;?!»])/g,"\u00a0$1").replace(/(\d) (?=\d{3}(?!\d))/g,"$1\u202f").replace(/(\d) (?=[€%])/g,"$1\u00a0").replace(/« /g,"«\u00a0").replace(/\*\*/g,"\u0001").replace(/\*/g,"\u0002").replace(/\n/g,"<br>").replace(T,(_,n,l)=>trou(+n,false,l))
  }).join("").replace(/\u0001([^\u0001]*)\u0001/g,"<strong>$1</strong>").replace(/\u0002([^\u0002]*)\u0002/g,"<em>$1</em>").replace(/\u2217/g,"*")}

/* ---------- Figures ---------- */
const V=(x,y,t,c="")=>`<text x="${x}" y="${y}" text-anchor="middle" class="m ${c}">${t.replace(/[^a-zA-Z]+/g,z=>`<tspan class="d">${z}</tspan>`)}</text>`,R=(x,y,w,h,f="none",s="")=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" stroke="currentColor" stroke-width="2" ${s}/>`;
const cote=(x1,y1,x2,y2)=>`<path d="M${x1} ${y1}L${x2} ${y2}" stroke="currentColor" stroke-width="1.5" marker-start="url(#fl)" marker-end="url(#fl)"/>`;
const svg=(w,h,l,c)=>`<svg class="fig" viewBox="0 0 ${w} ${h}" width="${w}" role="img" aria-label="${l}"><defs><marker id="fl" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L8 4L0 8z" fill="currentColor"/></marker></defs>${c}</svg>`;
const N='" style="fill:#141c33';
const FIG={
devfac:()=>svg(330,130,"Développer transforme le produit 3(x + 4) en la somme 3x + 12. Factoriser fait l'inverse.",`<path d="M75 48C120 8 205 8 250 48" fill="none" stroke="currentColor" stroke-width="2" marker-end="url(#fl)"/><path d="M250 84C205 122 120 122 75 84" fill="none" stroke="currentColor" stroke-width="2" marker-end="url(#fl)"/><text x="162" y="14" text-anchor="middle">développer</text><text x="162" y="128" text-anchor="middle">factoriser</text>${V(50,72,"3(x + 4)")}${V(275,72,"3x + 12")}`),
aire4:()=>svg(290,220,"Rectangle de côtés a + b et c + d découpé en quatre aires : ac, ad, bc et bd.",R(40,10,150,100,"var(--ciel)")+R(190,10,90,100,"var(--ciel)")+R(40,110,150,70,"var(--jaune)")+R(190,110,90,70,"var(--jaune)")+V(115,66,"ac",N)+V(235,66,"ad",N)+V(115,151,"bc",N)+V(235,151,"bd",N)+V(18,66,"a")+V(18,151,"b")+V(115,208,"c")+V(235,208,"d")),
grandcarre:()=>svg(250,240,"Carré de côté a + b découpé en quatre aires : a², ab, ab et b².",R(40,80,120,120,"var(--ciel)")+R(160,80,80,120,"var(--jaune)")+R(40,10,120,70,"var(--jaune)")+R(160,10,80,70,"var(--rouge)")+V(100,146,"a²",N)+V(200,146,"ab",N)+V(100,51,"ab",N)+V(200,51,"b²",N)+V(18,146,"a")+V(18,51,"b")+V(100,228,"a")+V(200,228,"b")),
rect:()=>svg(280,150,"Rectangle de longueur 3a + 2 et de largeur a + 5.",R(10,10,190,100,"var(--ciel)")+V(105,138,"3a + 2")+V(238,66,"a + 5")),
photo:()=>svg(290,220,"Photo de 15 sur 10 agrandie de x dans les deux sens.",R(40,10,230,170)+R(40,70,170,110,"var(--ciel)")+V(125,208,"15")+V(240,208,"x")+V(18,131,"10")+V(18,46,"x")),
carre:()=>svg(260,270,"Carré ABCD de côté x + 3, avec dans l'angle A un carré bleu de côté x.",R(30,30,190,190)+R(30,106,114,114,"var(--ciel)")+V(87,170,"x",N)+V(16,238,"A")+V(236,238,"B")+V(236,26,"C")+V(16,26,"D")+cote(32,244,218,244)+V(125,266,"x + 3")),
potager:()=>svg(330,260,"Potager de 6 m sur 4 m, zone 1, agrandi de x en longueur, zone 2, en largeur, zone 3, et dans l'angle, zone 4.",R(50,80,190,130,"var(--jaune)")+R(240,80,76,130,"var(--ciel)")+R(50,10,190,70,"var(--ciel)")+R(240,10,76,70,"var(--rouge)")+[["①",145,150],["②",278,150],["③",145,51],["④",278,51]].map(z=>`<text x="${z[1]}" y="${z[2]}" text-anchor="middle" style="fill:#141c33;font-size:22px">${z[0]}</text>`).join("")+`<text x="145" y="240" text-anchor="middle">6 m</text>`+V(278,240,"x")+`<text x="24" y="150" text-anchor="middle">4 m</text>`+V(24,51,"x")),
diff:()=>svg(560,268,"Figure 1 : carré de côté a auquel on retire un carré de côté b. Figure 2 : la pièce 2 est déplacée à droite de la pièce 1 pour former un rectangle.",`<g class="gros">`+R(40,34,170,170)+R(144,34,66,66,"var(--doux)")+`<path d="M40 100H144" stroke="currentColor" stroke-width="2" stroke-dasharray="6 5"/>`+[["①",125,161],["②",92,76],["①",385,161],["②",503,161]].map(z=>`<text x="${z[1]}" y="${z[2]}" text-anchor="middle">${z[0]}</text>`).join("")+V(18,126,"a")+V(177,24,"b")+V(125,230,"a")+`<path d="M232 154H282" stroke="currentColor" stroke-width="3" marker-end="url(#fl)"/>`+R(300,100,170,104)+R(470,100,66,104)+`<text x="125" y="262" text-anchor="middle">Figure 1</text><text x="418" y="262" text-anchor="middle">Figure 2</text></g>`)
};

const figure=n=>{let f=SITE.figs[n];if(f?.v)f={...f,img:"data:image/svg+xml,"+encodeURIComponent(DESSINS[n]||"")};return!f?FIG[n]():f.img?`<img class="fig plaque${f.w>430?" large":""}" src="${f.img}" width="${f.w}"${f.h?` height="${f.h}"`:""} loading="lazy" alt="${ech(f.alt)}">`:f.svg};
/* ---------- Rendu des contenus ---------- */
const chaine=(l,isole)=>`<div class="debut">${math(l)}</div>`;
const etapes=(e,deb=1)=>e.map((x,i)=>i<deb?chaine(x):`<div class="etape${i===e.length-1?" fin":""}">${math("="+x)}</div>`).join("");
const tableau=(b,rep,vu)=>`<div class="scroll"><table class="tab">${b.t.map((l,i)=>`<tr>${l.map((c,j)=>{const h=b.h==="c"?i===0:j===0;return`<${h?"th":"td"}>${txt(c,rep,vu)}</${h?"th":"td"}>`}).join("")}</tr>`).join("")}</table></div>`;
const enonce=b=>({
  tab:()=>tableau(b),
  p:()=>`<p>${b.t.map(x=>txt(x)).join("<br>")}</p>`,
  grille:()=>`<div class="grille${b.t.some(x=>x.replace(/\\[a-z]+|[{}$^*\s]/g,"").length>16)?" longue":""}">${b.t.map(x=>`<div>${txt(x)}</div>`).join("")}</div>`,
  ligne:()=>`<div class="ligne">${b.t.map(x=>`<div>${txt(x)}</div>`).join("")}</div>`,
  modele:()=>`<div class="modele">${etapes(b.t).replace(" fin","")}</div>`,
  num:()=>`<ol>${b.t.map(x=>`<li>${txt(x)}</li>`).join("")}</ol>`,
  alpha:()=>`<ol type="a">${b.t.map(x=>`<li>${txt(x)}</li>`).join("")}</ol>`,
  puces:()=>`<ul>${b.t.map(x=>`<li>${txt(x)}</li>`).join("")}</ul>`,
  fig:()=>figure(b.f),
  cartes:()=>`<div class="cartes">${b.t.map(c=>`<div><strong>${c.h}</strong>${c.t?`<p>${txt(c.t)}</p>`:""}${c.f?figure(c.f):""}</div>`).join("")}</div>`}[b.k]());
// Un corrigé = une suite de morceaux que l'on peut dévoiler un par un
function morceaux(corr){return corr.flatMap(c=>{
  const lab=c.l?/[A-Za-zé]{3}| et /.test(c.l)&&!c.l.endsWith(".")?c.l+" :":c.l:"";
  if(c.k==="fig")return[`<div>${figure(c.f)}</div>`];
  if(c.k==="tab")return[tableau(c)];
  if(c.k==="t")return[`<div>${lab?`<strong>${lab}</strong> `:""}${c.t.map(x=>txt(x)).join("<br>")}</div>`];
  if(c.k==="s")return c.t.map((x,i)=>`<div class="suite${i===c.t.length-1&&i?" fin":""}">${!i&&lab?`<strong>${lab}</strong> `:""}${txt(x)}</div>`);
  const nom=/^[A-G]$/.test(c.l);
  return c.e.map((x,i)=>i?`<div class="etape${i===c.e.length-1?" fin":""}">${math("="+x)}</div>`:`<div class="debut">${!nom&&lab?`<strong>${lab}</strong> `:""}${math((nom?c.l+"=":"")+x)}</div>`)})}
const corrige=c=>c.map(x=>`<div>${morceaux([x]).join("")}</div>`).join("");
const NOMB=n=>n.type==="act"?"Activité":n.type==="eval"?"Sujet":n.ch==="dnl"?"Exercise":"Exercice";
const nomEx=(d,n)=>typeof n==="number"?NOMB(d)+" "+n:n.length===1?"Partie "+n:n;
function bloc(b,rep,vu){
  if(b.b==="section")return`<h2 class="partie">${txt(b.l[0])}</h2>`;
  if(b.b==="sous")return`<h2 class="sous">${txt(b.l[0])}</h2>`;
  return`<section class="bloc ${b.b}"><h3>${txt(b.titre)}</h3>${b.fig?figure(b.fig):""}${b.l.map(x=>x.k==="tab"?tableau(x,rep,vu):x.k==="fig"?figure(x.f).replace('class="fig','class="fig seule'):x.k==="figrep"?rep&&(vu===true||vu&&vu.has(x.n))?figure(rep[x.n].slice(1)).replace('class="fig','class="fig seule'):`<div class="trou dessin" data-i="${x.n}">Dessin à faire</div>`:`<p${x[0]==="•"?' class="puce"':""}>${txt(x,rep,vu)}</p>`).join("")}</section>`}

/* ---------- Corrigés verrouillés (site élève) ---------- */
const b64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)),net=c=>c.toUpperCase().replace(/[^A-Z0-9]/g,"");
let garde=PROF?{}:memo.lire("maths-corriges",{});
if(!PROF)for(const k of Object.keys(garde))if(!VERROUS.docs[k]&&VERROUS.docs["3e-5-"+k]){garde["3e-5-"+k]=garde[k];delete garde[k]} // anciens identifiants
const lireCle=k=>crypto.subtle.importKey("raw",k,"AES-GCM",false,["decrypt"]),hexa=u=>btoa(String.fromCharCode(...u));
async function cle(code){ // la clé du corrigé, calculée à partir du code
  const k=await crypto.subtle.importKey("raw",new TextEncoder().encode(net(code)),"PBKDF2",false,["deriveBits"]);
  return new Uint8Array(await crypto.subtle.deriveBits({name:"PBKDF2",hash:"SHA-256",salt:b64(VERROUS.sel),iterations:VERROUS.tours},k,256))}
async function dechiffre(id,k){const v=VERROUS.docs[id],o=JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:"AES-GCM",iv:b64(v.iv)},k,b64(v.c))));Object.assign(SITE.figs,o.g);sol[id]=o.s}
async function ouvrir(code){ // renvoie l'identifiant du document débloqué, ou null
  const u=await cle(code),k=await lireCle(u);
  for(const id of Object.keys(VERROUS.docs)){
    try{await dechiffre(id,k);garde[id]={iv:VERROUS.docs[id].iv,code:net(code),cle:hexa(u)};memo.ecrire("maths-corriges",garde);return id}catch{}}
  return null}
async function rouvrir(){ // les corrigés déjà débloqués sur cet appareil
  if(PROF||!globalThis.crypto?.subtle)return;const l=Object.entries(garde).filter(([id])=>VERROUS.docs[id]),vite=([id,g])=>g.cle&&g.iv===VERROUS.docs[id].iv;
  await Promise.all(l.filter(vite).map(async([id,g])=>{try{await dechiffre(id,await lireCle(b64(g.cle)))}catch{}}));
  const reste=l.filter(x=>!vite(x));if(reste.length)(async()=>{for(const[id,g]of reste)try{if(await ouvrir(g.code)&&location.hash.startsWith("#"+id))route()}catch{}})()}
function brancherCode(f,apres){f.addEventListener("submit",async ev=>{ev.preventDefault();
  const a=$(".avis",f),v=$("input",f).value,b=$("button",f);
  if(net(v).length!==8){a.textContent="Un code a 8 caractères, par exemple ABCD-2345. Vérifie ce que tu as recopié.";return}
  if(!globalThis.crypto?.subtle){a.textContent="Ce navigateur ne peut pas ouvrir les corrigés. Essaie depuis l'adresse en https du site.";return}
  a.textContent="Vérification du code…";b.disabled=true;
  let id=null;try{id=await ouvrir(v)}catch{}
  b.disabled=false;
  if(!id){a.textContent="Ce code n'ouvre aucun corrigé. Vérifie chaque caractère : il n'y a jamais de O, de 0, de I, de 1 ni de L.";return}
  apres(id)})}
const formCode=(n,lab)=>`<form class="saisie" autocomplete="off"><label for="${n}">${lab}</label><input id="${n}" name="cle-corrige" maxlength="12" placeholder="ABCD-2345" autocapitalize="characters" spellcheck="false"><button class="plein">Ouvrir</button><p class="avis" role="status"></p></form>`;

/* ---------- Fichiers ---------- */
const PAQUETS={}; // figures et .tex d'un chapitre, chargés au premier besoin
const paquet=u=>PAQUETS[u]??=new Promise((ok,non)=>{const s=document.createElement("script");s.src=u;s.onload=()=>ok();s.onerror=()=>{delete PAQUETS[u];s.remove();non()};document.head.append(s)});
let telecharge=null;const CHAP_DE=f=>SITE.paquets.find(c=>f.startsWith(c.replace(/^([34]e-)/,"$1ch")+"-"));
if(globalThis.claude?.use)claude.use("downloads").then(d=>telecharge=d).catch(()=>{});
const lienF=(p,t)=>`<a class="bouton" href="${p}" data-f="${p.split("/").pop()}" target="_blank" rel="noopener">${t}</a>`;
document.addEventListener("click",async ev=>{const a=ev.target.closest("a[data-f]");if(!a)return;const c=/\.tex$/.test(a.dataset.f)&&CHAP_DE(a.dataset.f);if(!c&&!globalThis.claude?.use)return;ev.preventDefault();
  const t=a.textContent;
  try{if(c){await paquet(`fichiers/tex-${c}.js`);const b=new Blob([TEX[a.dataset.f]],{type:"text/plain"});
      if(telecharge)await telecharge.save({filename:a.dataset.f,data:b});else{const l=document.createElement("a");l.href=URL.createObjectURL(b);l.download=a.dataset.f;l.click();setTimeout(()=>URL.revokeObjectURL(l.href),5000)}return}
    if(!telecharge)throw 0;const r=await fetch(a.getAttribute("href"));if(!r.ok)throw 0;await telecharge.save({filename:a.dataset.f,data:await r.blob()})}
  catch(e){if(e&&/declin|cancel|denied/i.test(e.code||e.name||""))return;a.textContent="Fichier indisponible ici";setTimeout(()=>a.textContent=t,2500)}});
async function copier(texte,b){const t=b.textContent;try{await navigator.clipboard.writeText(texte);b.textContent="Copié"}catch{b.textContent="Copie refusée par le navigateur"}setTimeout(()=>b.textContent=t,2000)}

// une fraction trop longue pour l'écran ne peut pas passer à la ligne : on la réduit juste assez
function ajuste(zone){for(const k of $$(".katex",zone)){if(k.closest("td,th"))continue;const c=k.closest("p,li,div,h1,h2,h3");if(!c||!c.clientWidth)continue;
  const s=getComputedStyle(c),L=c.clientWidth-parseFloat(s.paddingLeft)-parseFloat(s.paddingRight)-1,l=Math.max(0,...$$(".base",k).map(b=>b.getBoundingClientRect().width));
  if(l>L)k.style.fontSize=Math.max(.5,L/l)*.98*(parseFloat(getComputedStyle(k).fontSize)/parseFloat(getComputedStyle(k.parentElement).fontSize))+"em"}}
/* ---------- Pages ---------- */
const lienDoc=d=>"#"+d.cle;
const etat=d=>PROF?"":sol[d.cle]?"Corrigé ouvert":"";
const pluriel=(n,m)=>n+" "+m+(n>1?"s":"");
const nbEx=c=>docsDe(c).filter(d=>d.type==="exos").reduce((s,d)=>s+d.exos.length,0);
const ILLU={"3e-1":'<path d="M100 8L22 92M100 8L178 92M60 51H140M22 92H178"/>',
"3e-2":'<path d="M20 10H180V92H20zM100 10V92M100 51H180M140 51V92M140 71H180M160 71V92"/>',
"3e-3":'<path d="M24 6V88H184M24 70C62 -14 96 8 116 48S164 82 180 20"/>',
"3e-4":'<path d="M10 14H76V92H10zM76 45H116V92H76zM116 64H140V92H116z"/><path stroke-dasharray="6 7" stroke-width="2" d="M10 14L178 92"/>',
"3e-5":'<path d="M20 10H180V92H20zM120 10V92M20 60H180"/>',
"3e-6":'<path d="M20 92H180M32 92V56H56V92M66 92V24H90V92M100 92V10H124V92M134 92V44H158V92"/>',
"3e-7":'<path d="M22 8V92H180zM22 78H36V92"/><path stroke-width="2" d="M150 92A30 30 0 0 1 153 78"/>',
"3e-8":'<path d="M14 22H82V80H14zM118 22H186V80H118zM92 44H108M92 58H108"/>',
lycee:'<path d="M14 6H186V94H14zM40 18H178V86H40zM68 30H168V78H68zM98 42H156V68H98z"/>',
"4e-0":'<path d="M20 26H180M20 50H180M20 74H120"/>',
"4e-1":'<path d="M24 6V92H186M24 92L178 12"/><path stroke-width="2" stroke-dasharray="6 6" d="M101 92V52H24"/>',
"4e-2":'<path d="M84 66V92H132zM84 66H58V92H84M84 82H94V92"/><path stroke-width="2" d="M84 66L110 18L158 44L132 92"/>',
"4e-3":'<path d="M14 92L30 52L66 70L58 92zM124 58L140 18L176 36L168 58z"/><path stroke-width="2" d="M66 70L168 38M156 34L168 37L160 47"/>',
"4e-4":'<path d="M20 92H180M34 92V60M62 92V34M90 92V14M118 92V42M146 92V68" stroke-width="6"/>',
"4e-5":'<path d="M10 52H190M100 40V64M55 46V58M145 46V58"/><path stroke-width="5" d="M34 24H62M138 24H166M152 10V38"/>',
"4e-6":'<path d="M12 88L44 14L88 88zM112 88L144 14L188 88z"/><path stroke-width="2" d="M22 48L34 54M122 48L134 54"/>',
"4e-7":'<path d="M24 14H176V46H24zM74 14V46M125 14V46M60 60H140M24 72H176V96H24zM62 72V96M100 72V96M138 72V96"/>',
"4e-8":'<path d="M100 4L20 94H180zM56 54H144"/>',
"4e-9":'<path d="M20 14H180V88H20zM112 14V88"/>',
"4e-10":'<path d="M40 34H130V94H40zM40 34L72 8H162V68L130 94M130 34L162 8"/>',
"4e-11":'<path d="M100 20V90M70 92H130M24 28H176M24 28L8 60H40zM176 28L160 60H192z"/>',
"4e-12":'<path d="M20 10H180V92H20zM100 10V92M100 51H180M140 51V92M140 71H180M160 71V92"/>',
"4e-13":'<path d="M100 10V92M56 51H144"/>',
dnl:'<path d="M20 30H180V72H20zM60 30V72M100 30V72M140 30V72"/><path class="p" d="M20 30H140V72H20z"/>'};
// Accueil : les quatre classes, disposées comme les quatre rectangles du logo
const NIV=[["4e","4e","","bleu"],["3e","3e","","jaune"],["lycee","Lycée","Approfondissements après la 3e","rouge"],["dnl","DNL","Maths in English","ciel"]];
const nivDe=c=>c.niveau==="4e"||c.niveau==="3e"?c.niveau:c.id,enLigne=n=>LIGNE.filter(c=>nivDe(c)===n);
const nomCh=c=>c.n?c.niveau+", chapitre "+c.n:c.niveau,courtCh=c=>c.n?c.n+". "+c.titre:(c.niveau==="4e"?"":c.niveau+" : ")+c.titre;
const fiches=c=>[docsDe(c).filter(d=>d.type==="cours").length&&pluriel(docsDe(c).filter(d=>d.type==="cours").length,c.id==="dnl"?"session":"fiche")+(c.id==="dnl"?"":" de cours"),nbEx(c)&&pluriel(nbEx(c),"exercice")].filter(Boolean).join(", ");
function accueil(){
  main.innerHTML=`<div class="bande intro"><h1>Cours de Maths M.TESSON</h1><p>Choisis ${PROF?"une":"ta"} classe.</p></div><div class="choix" role="navigation" aria-label="Choisir une classe">${NIV.map(([n,t,s,k])=>{const L=enLigne(n);return`<a class="t-${k}" href="#${n}"><strong>${t}</strong><span>${s||pluriel(L.filter(c=>c.n).length,"chapitre")}</span><small>${pluriel(L.reduce((x,c)=>x+nbEx(c),0),"exercice")}</small></a>`}).join("")}</div>${PROF?"":blocCode()}`;
  brancheAccueil()}
function sommaire(n){
  main.innerHTML=`<div class="bande intro"><h1>Maths en ${n}</h1><p>${PROF?"Tous tes chapitres, avec corrigés, codes et évaluations.":"Cours, exercices et activités, rangés par chapitre."}</p></div><div class="sommaire">${enLigne(n).map(c=>`<a class="ruban ${c.teinte}" href="#${c.id}"><b>${c.b||c.n}</b><span><strong>${c.titre}</strong><small>${fiches(c)}</small></span><svg viewBox="0 0 200 100" aria-hidden="true">${ILLU[c.id]||""}</svg></a>`).join("")}</div>${PROF?"":blocCode()}`;
  brancheAccueil()}
const blocCode=()=>`<section class="code"><div class="bande deux"><div><h2>Ton professeur a donné un code ?</h2><p style="margin:10px 0 0">Il ouvre un corrigé, qui reste ensuite disponible sur cet appareil.</p></div>${formCode("code-accueil","Code du corrigé")}</div></section>`;
const brancheAccueil=()=>{const f=$("form.saisie",main);if(f)brancherCode(f,id=>location.hash=lienDoc(DOC[id]))};
// Motifs de tête : des moitiés de moitiés, une homothétie, un diagramme, une égalité, des ensembles emboîtés
const DECO={"hero moitie":'<i class="e1"></i><i class="e2"></i><i class="d1"></i><i class="d2"></i><i class="d3"></i><i class="d4"></i>',
"hero homo":'<svg class="rayons" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M40 40L100 100"/></svg><i class="centre"></i>',
"hero barres":'<i class="d1"></i><i class="d2"></i><i class="d3"></i>',"hero axe":'<i class="zero"></i>',"hero egal":'<i class="signe" aria-hidden="true"></i>',"hero emboite":'<i class="d1"></i><i class="d2"></i>'};
function affiche(CH){ // la figure en tête de chapitre
  const D=docsDe(CH),PRE=CH.id+"-",nb=t=>D.filter(d=>d.type===t).length,O=SITE.outils.filter(o=>o.ch===CH.id);
  const z=[...(nb("cours")?[["cours","Cours",CH.dit.cours]]:[]),...(nb("exos")?[["exos","Exercices",pluriel(nb("exos"),"fiche")+", "+pluriel(nbEx(CH),"exercice")]]:[]),...(nb("act")?[["act","Activités",CH.dit.act]]:[]),...(O.length?[["outils","Outils",PROF?"À manipuler, diaporamas":"Pour s'entraîner"]]:[])];
  if(CH.forme==="aire"){const P=["ac","ad","bc","bd"];return`<div class="aire" role="navigation" aria-label="${CH.titre}"><span class="lettre v" aria-hidden="true">a</span>${z.map(([t,n,d],i)=>`<a class="${P[i]}" href="#${PRE}type-${t}"><span class="prod" aria-hidden="true">${P[i]}</span>${i?"":`<h1>${CH.titre}</h1><span class="dans">${nomCh(CH)}</span>`}<b>${n}</b><small>${d}</small></a>${i===1?'<span class="lettre v" aria-hidden="true">b</span>':""}`).join("")}<span></span><span class="lettre h" aria-hidden="true">c</span><span class="lettre h" aria-hidden="true">d</span></div>`}
  return`<div class="${CH.forme}${CH.formule?" formu":""}" role="navigation" aria-label="${CH.titre}" style="--n:${z.length}">${z.map(([t,n,d],i)=>`<a class="z-${t}" href="#${PRE}type-${t}">${i?"":`<h1>${CH.titre}</h1><span class="dans">${nomCh(CH)}</span>${CH.formule?`<span class="formule">${math(CH.formule)}</span>`:""}`}<b>${n}</b><small>${d}</small></a>`).join("")}${DECO[CH.forme]||""}</div>`}
function chapitre(CH){
  const D=docsDe(CH),PRE=CH.id+"-",O=SITE.outils.filter(o=>o.ch===CH.id),S=(SITE.diapos||[]).filter(o=>o.ch===CH.id);
  main.innerHTML=affiche(CH)+`<div class="bande">${TYPES.filter(([t])=>D.some(d=>d.type===t)).map(([t,n])=>`<section class="type ${t}" id="${PRE}type-${t}"><h2><i></i>${n}</h2><ul class="liste">${D.filter(d=>d.type===t).map(d=>`<li><a href="${lienDoc(d)}"><strong>${d.titre}</strong><span>${d.det}</span>${etat(d)?`<em>${etat(d)}</em>`:""}</a></li>`).join("")}</ul></section>`).join("")}
${O.length||S.length?`<section class="type outils" id="${PRE}type-outils"><h2><i></i>Outils</h2><ul class="liste">${O.map(o=>`<li><a href="#outil-${o.id}"><strong>${o.titre}</strong><span>${o.det}</span></a></li>`).join("")}${S.map(o=>`<li><a href="${o.url}" target="_blank" rel="noopener"><strong>${o.titre}</strong><span>${o.det}</span><em>Ouvre Claude</em></a></li>`).join("")}</ul></section>`:""}</div>${PROF?"":blocCode()}
<nav class="bande autres" aria-label="Autres chapitres"><h2>${enLigne(nivDe(CH)).length>1?"Autres chapitres de "+CH.niveau:"Autres classes"}</h2>${enLigne(nivDe(CH)).length>1?enLigne(nivDe(CH)).filter(c=>c!==CH).map(c=>`<a class="bouton" href="#${c.id}">${courtCh(c)}</a>`).join(""):NIV.filter(x=>x[0]!==nivDe(CH)).map(x=>`<a class="bouton" href="#${x[0]}">${x[1]}</a>`).join("")}</nav>`;
  brancheAccueil()}

function pageDoc(d,ex){
  const CH=CHAP[d.ch],PRE=CH.id+"-",s=sol[d.cle];let corps="";
  if(d.exos)corps=d.exos.map((x,i)=>`<section class="exo" id="${d.cle}-${x.n}"><div class="num${typeof x.n==="number"?"":" mot"}" aria-hidden="true">${x.n}</div><div><h2${x.titre?"":' class="cache"'}><span class="cache">${nomEx(d,x.n)}${x.titre?" : ":""}</span>${x.titre}</h2><div class="enonce">${x.enonce.map(enonce).join("")}</div>${s?`<div class="corr"><button aria-expanded="false" data-corr="${i}">Voir le corrigé</button><div hidden style="margin-top:16px"></div></div>`:""}</div></section>`).join("");
  if(d.suivi)corps=`<p>${txt("**Règle :** "+d.regle)}</p><p><strong>Méthode :</strong></p><ol>${d.methode.map(m=>`<li>${m}</li>`).join("")}</ol>`+d.suivi.map((c,i)=>`<section class="cas"><h2>${txt(c.q)}</h2><div><h3>Exemple : je regarde</h3><div class="modele">${etapes(c.m).replace(" fin","")}</div></div><div><h3>À toi : j'écris tout</h3>${etapes([c.y])}${s?`<div class="corr"><button aria-expanded="false" data-corr="${i}">Voir le corrigé</button><div hidden style="margin-top:12px"></div></div>`:""}</div></section>`).join("");
  if(d.blocs)corps=`<div id="blocs">${d.blocs.map((b,i)=>bloc(b,s&&s[i],!!s&&!PROF)).join("")}</div>`;
  const quoi=d.blocs?"la version complétée":"le corrigé";
  main.innerHTML=`<div class="tete ${d.type}"><div class="bande"><a class="retour" href="#${PRE}type-${d.type}">${/^[34]e$/.test(CH.niveau)?CH.niveau+", ":""}${CH.titre}, ${TYPES.find(t=>t[0]===d.type)[1].toLowerCase()}</a><h1>${d.titre}</h1><p>${d.det}</p></div></div>
<div class="bande"><div class="outilsdoc">${PROF?`<button class="plein" id="projeter">Projeter</button>`:""}${lienF(d.pdf,PROF?"PDF élève":"Télécharger la fiche (PDF)")}${PROF?lienF(d.tex,".tex élève")+(d.cpdf?lienF(d.cpdf,"PDF corrigé")+lienF(d.ctex,".tex corrigé"):"")+(!CODES[d.cle]?"":`<span>Code élève : <span class="cle">${CODES[d.cle]}</span></span><button id="copcode">Copier le code</button>`):""}${(d.imp||[]).map(i=>lienF(i[0],i[1])).join("")}${d.lien?`<a class="bouton" href="${d.lien[0]}" target="_blank" rel="noopener">${d.lien[1]}</a>`:""}${d.blocs&&s?`<button id="trous" aria-pressed="${!PROF}">${PROF?"Montrer les réponses":"Cacher les réponses"}</button>`:""}</div>
${!PROF&&!s&&VERROUS.docs[d.cle]?`<section class="verrou"><div><h2>${d.blocs?"Version complétée":"Corrigé"} à débloquer</h2><p>Ton professeur donne le code quand ${quoi} est disponible.</p></div>${formCode("code-doc","Code du corrigé")}</section>`:""}${corps}</div>`;
  $$("[data-corr]",main).forEach(b=>b.onclick=()=>{const z=b.nextElementSibling,i=+b.dataset.corr,o=z.hidden;
    if(o&&!z.innerHTML)z.innerHTML=`<div class="corrige">${d.exos?corrige(s[i]):`<div>${etapes([d.suivi[i].y,...s[i]])}</div>`}</div>`;
    z.hidden=!o;if(o)ajuste(z);b.setAttribute("aria-expanded",o);b.textContent=o?"Cacher le corrigé":"Voir le corrigé"});
  const t=$("#trous");if(t)t.onclick=()=>{const v=t.getAttribute("aria-pressed")!=="true";t.setAttribute("aria-pressed",v);t.textContent=v?"Cacher les réponses":"Montrer les réponses";$("#blocs").innerHTML=d.blocs.map((b,i)=>bloc(b,s[i],v)).join("");ajuste($("#blocs"))};
  const f=$("form.saisie",main);if(f)brancherCode(f,id=>{if(id===d.cle)pageDoc(d);else location.hash=lienDoc(DOC[id])});
  if(PROF){$("#projeter").onclick=()=>projeter(d,0);if($("#copcode"))$("#copcode").onclick=e=>copier(CODES[d.cle],e.currentTarget)}
  if(ex)document.getElementById(d.cle+"-"+ex)?.scrollIntoView()}

function pageOutil(o){const CH=CHAP[o.ch],PRE=CH.id+"-";main.innerHTML=`<div class="tete outils"><div class="bande" style="padding-block:10px 14px"><a class="retour" href="#${PRE}type-outils">${CH.titre}, outils</a><h1 style="font-size:28px;margin:2px 0 0">${o.titre}</h1></div></div><iframe src="${o.url}" title="${o.titre}" allow="fullscreen; clipboard-write"></iframe>`}

/* ---------- Recherche ---------- */
const plat=s=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
const brut=s=>s.replace(/\$[^$]*\$/g," ").replace(/\[\[[^\]]*\]\]/g," ").replace(/\*/g,"");
let INDEX_=null;const INDEX=()=>INDEX_??=SITE.docs.flatMap(d=>{const T=TYPES.find(t=>t[0]===d.type)[1];
  const l=[{h:lienDoc(d),t:d.titre,s:()=>(/^[34]e$/.test(CHAP[d.ch].niveau)?CHAP[d.ch].niveau+", ":"")+CHAP[d.ch].titre+", "+T.toLowerCase()+". "+d.det,c:d.type,x:[CHAP[d.ch].niveau,d.titre,d.det,d.mots,T,d.blocs?d.blocs.flatMap(b=>[b.titre,...b.l.flatMap(x=>x.k?(x.t||[]).flat():x)]).map(brut).join(" "):"",d.suivi?d.suivi.map(c=>brut(c.q)).join(" "):""].join(" ")}];
  (d.exos||[]).forEach(x=>{const e=x.enonce.flatMap(b=>b.k==="modele"?[]:b.k==="cartes"?b.t.map(c=>c.t):b.k==="tab"?b.t.flat():b.t||[]).map(brut).join(" ").replace(/\s+/g," ");
    l.push({h:`${lienDoc(d)}-${x.n}`,t:`${nomEx(d,x.n)}${x.titre?` : ${x.titre}`:""}`,s:()=>CHAP[d.ch].niveau+", "+d.titre+". "+(x.enonce.find(b=>b.k==="p")?.t.map(z=>txt(z)).join(" ")||""),c:d.type,x:[CHAP[d.ch].niveau,x.titre,x.mots,e].join(" ")})});return l})
 .concat(SITE.outils.map(o=>({h:"#outil-"+o.id,t:o.titre,s:()=>CHAP[o.ch].niveau+", "+CHAP[o.ch].titre+", outil. "+o.det,c:"outils",x:CHAP[o.ch].niveau+" "+o.titre+" outil "+o.det+" "+(o.mots||"")}))).map(e=>({...e,p:plat(e.x)}));
let q="";
function recherche(){
  const sug=["puissance","écriture scientifique","antécédent","homothétie","médiane","probabilité","cosinus","produit nul","double distributivité","facteur commun","réciproque","programme de calcul","brevet","vrai faux"];
  main.innerHTML=`<div class="bande"><h1>Rechercher</h1><div class="champ" style="max-width:640px;margin-top:22px"><label for="q">Une notion ou un mot d'énoncé</label><input id="q" type="search" value="${ech(q)}"></div><div class="jetons">${sug.map(s=>`<button data-s="${s}">${s}</button>`).join("")}</div><p id="nbr" role="status" style="margin:26px 0 0"></p><ul class="liste" id="res"></ul></div>`;
  const ch=$("#q"),maj=()=>{q=ch.value;const m=plat(q).split(/\s+/).filter(Boolean),r=m.length?INDEX().filter(e=>m.every(w=>e.p.includes(w))):[];
    $("#nbr").textContent=!m.length?"":r.length?`${r.length} résultat${r.length>1?"s":""}${r.length>60?". Voici les 60 premiers : ajoute un mot pour préciser.":""}`:"Rien dans les chapitres en ligne. Essaie un seul mot, par exemple « facteur ».";
    $("#res").innerHTML=r.slice(0,60).map(e=>`<li class="${e.c}"><a href="${e.h}"><strong><i class="pastille" style="width:14px;height:14px;margin-right:10px"></i>${e.t}</strong><span>${e.s()}</span></a></li>`).join("")};
  ch.oninput=maj;$$("[data-s]").forEach(b=>b.onclick=()=>{ch.value=b.dataset.s;maj()});maj();if(matchMedia("(pointer:fine)").matches)ch.focus()}

/* ---------- Projection (site prof) ---------- */
let P=null;
function projeter(d,i){
  const s=sol[d.cle]||d.blocs?.map(()=>[]);let unites;
  if(d.exos)unites=d.exos.map((x,k)=>({nom:nomEx(d,x.n),g:`<div class="enonce">${x.enonce.map(enonce).join("")}</div>`,m:morceaux(s[k])}));
  else if(d.suivi)unites=d.suivi.map((c,k)=>({nom:`Cas ${k+1}`,g:`<h3>${txt(c.q)}</h3><div class="modele">${etapes(c.m).replace(" fin","")}</div>`,deb:etapes([c.y]),m:s[k].map((x,j)=>`<div class="etape${j===s[k].length-1?" fin":""}">${math("="+x)}</div>`)}));
  else{let part="";unites=[];d.blocs.forEach((b,k)=>{if(b.b==="section"||b.b==="sous")part=b.l[0];else unites.push({nom:txt(part||d.titre),b,rep:s[k]})})}
  P={d,unites,i,n:0,vu:new Set(),z:P?.z||1,ret:document.activeElement};document.body.style.overflow="hidden";tbi.hidden=false;dessine();$("#tbi [data-a=plus]").focus()}
function dessine(){
  const u=P.unites[P.i],fini=u.b?P.vu.size>=u.rep.length:P.n>=u.m.length;
  tbi.style.setProperty("--z",P.z);tbi.setAttribute("role","dialog");tbi.setAttribute("aria-label","Projection");
  tbi.innerHTML=`<div class="barre"><h2>${u.nom}</h2><button data-a="prec" ${P.i?"":"disabled"}>Précédent</button><button data-a="suiv" ${P.i<P.unites.length-1?"":"disabled"}>Suivant</button><button class="plein" data-a="plus" ${fini?"disabled":""}>Étape</button><button data-a="${fini?"cache":"tout"}">${fini?"Cacher":"Tout"}</button><button data-a="moins" aria-label="Réduire le texte">A−</button><button data-a="grand" aria-label="Agrandir le texte">A+</button>${document.fullscreenEnabled?'<button data-a="plein">Plein écran</button>':""}<button data-a="fin">Fermer</button></div>
<div class="scene${u.b?" seul":""}">${u.b?bloc(u.b,u.rep,P.vu):`<div>${u.g}</div><div class="corrige">${(u.deb||"")+u.m.slice(0,P.n).join("")}</div>`}</div>`;
  ajuste(tbi);
  if(!u.b){const c=$(".corrige",tbi);c.scrollTop=1e6;if(getComputedStyle($(".scene",tbi)).overflowY==="auto")c.lastElementChild?.scrollIntoView({block:"nearest"})}}
function action(a){const u=P.unites[P.i];
  if(a==="fin"){tbi.hidden=true;tbi.innerHTML="";document.body.style.overflow="";if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});P.ret?.focus?.();return}
  if(a==="prec"||a==="suiv"){const j=P.i+(a==="suiv"?1:-1);if(!P.unites[j])return;P.i=j;P.n=0;P.vu=new Set()}
  if(a==="plus"){if(u.b){const k=u.rep.findIndex((_,j)=>!P.vu.has(j));if(k>=0)P.vu.add(k)}else P.n=Math.min(P.n+1,u.m.length)}
  if(a==="tout"){P.n=u.m?.length||0;if(u.b)P.vu=new Set(u.rep.keys())}
  if(a==="cache"){P.n=0;P.vu=new Set()}
  if(a==="moins")P.z=Math.max(.6,P.z-.1);if(a==="grand")P.z=Math.min(1.8,P.z+.1);
  if(a==="plein"){document.fullscreenElement?document.exitFullscreen().catch(()=>{}):document.documentElement.requestFullscreen?.().catch(()=>{});return}
  dessine();($(`#tbi [data-a=${a}]:not(:disabled)`)||$("#tbi [data-a=cache],#tbi [data-a=fin]")).focus()}
tbi.addEventListener("click",e=>{const b=e.target.closest("[data-a]");if(b)return action(b.dataset.a);const t=e.target.closest(".trou"),i=t&&(t.dataset.i??$("[data-i]",t)?.dataset.i);if(i!=null){P.vu.add(+i);dessine()}});
document.addEventListener("keydown",e=>{if(tbi.hidden)return;const k={ArrowRight:"plus",PageDown:"plus",ArrowDown:"suiv",ArrowUp:"prec",ArrowLeft:"prec",PageUp:"prec",Escape:"fin"}[e.key];if(k){e.preventDefault();action(k)}
  if(e.key==="Tab"){const l=$$("button:not(:disabled)",tbi),a=document.activeElement;if(e.shiftKey&&a===l[0]){e.preventDefault();l.at(-1).focus()}else if(!e.shiftKey&&a===l.at(-1)){e.preventDefault();l[0].focus()}}});

/* ---------- Navigation ---------- */
const MENU=[...NIV.map(x=>[x[0],x[1]]),["recherche","Rechercher"],...(PROF?[["seance","Séance du jour"],["codes","Codes"],["manques","Manques"]]:[["code","Code"]])];
$("#bas").textContent=PROF?"Espace professeur. Les codes et les corrigés de cette page ne sont pas destinés aux élèves.":"";
const API={$,$$,main,ech,memo,copier,txt,LIGNE,CHAP,docsDe,DOC,TYPES,NOMB,nomEx,projeter,NIV,enLigne,nivDe,courtCh,nomCh};
function route(){
  const h=decodeURIComponent(location.hash.slice(1))||"accueil";
  if(h==="contenu")return;
  if(!tbi.hidden)action("fin");
  let menu="accueil",titre="Accueil",ancre=null;
  const o=SITE.outils.find(o=>"outil-"+o.id===h),c=CHAP[h],ty=/^(.+)-type-(\w+)$/.exec(h);
  let d=DOC[h],ex="";if(!d){const i=h.lastIndexOf("-"),e=DOC[h.slice(0,i)];if(e?.exos?.some(x=>String(x.n)===h.slice(i+1))){d=e;ex=h.slice(i+1)}}
  const pq=d&&SITE.paquets.includes(d.ch)&&`images/figures-${d.ch}.js`;
  if(pq&&PAQUETS[pq]?.ok!==true){const p=paquet(pq);p.then(()=>{p.ok=true},()=>{const v=PAQUETS[pq]=Promise.resolve();v.ok=true}).then(()=>{if(location.hash.slice(1)===h||decodeURIComponent(location.hash.slice(1))===h)route()});if(!main.children.length||$(".attend",main)||main.textContent.startsWith("Chargement"))main.innerHTML='<p class="bande attend">Chargement de la fiche…</p>';return}
  const CC=o?CHAP[o.ch]:d?CHAP[d.ch]:c?.enligne?c:ty?CHAP[ty[1]]:null;if(CC)menu=nivDe(CC);
  if(o){pageOutil(o);titre=o.titre}
  else if(d){pageDoc(d,ex);titre=d.titre;ancre=!!ex}
  else if(c?.enligne){chapitre(c);titre=c.titre}
  else if(ty&&CHAP[ty[1]]?.enligne){chapitre(CHAP[ty[1]]);titre=CHAP[ty[1]].titre;const m=document.getElementById(h);if(m){ancre=true;m.scrollIntoView()}}
  else if(h==="recherche"){recherche();menu=h;titre="Rechercher"}
  else if(h==="code"&&!PROF){main.innerHTML=`<div class="bande intro"><h1>Ouvrir un corrigé</h1></div>`+blocCode();brancheAccueil();menu=h;titre="J'ai un code"}
  else if(PROF&&PAGES[h]){PAGES[h](API);menu=h;titre=MENU.find(x=>x[0]===h)[1]}
  else if(h==="4e"||h==="3e"){sommaire(h);menu=h;titre="Maths en "+h}
  else accueil();
  ajuste(main);
  if(!ancre)scrollTo(0,0);
  document.title=titre+(PROF?" (professeur)":"")+", Cours de Maths M.TESSON";
  $("#nav").innerHTML=MENU.map(x=>`<a href="#${x[0]}"${x[0]===menu?' aria-current="page"':""}>${x[1]}</a>`).join("")}
addEventListener("hashchange",route);rouvrir().finally(route);
}
