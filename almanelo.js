{
const EL={Brasa:['#FF6A2B','fire','Raiz Gelo Ferro'],'Maré':['#2F9BFF','drop','Brasa Pedra Ferro'],Raiz:['#4CC24A','leaf','Maré Pedra Trovão'],'Trovão':['#FFD42E','lightning','Maré Vento Névoa'],Pedra:['#B08A5E','mountains','Brasa Vento Trovão'],'Névoa':['#9FA8DA','cloud-fog','Areia Lutador Veneno'],Veneno:['#A349D6','skull','Raiz Maré Lutador'],Gelo:['#7FE3FF','snowflake','Raiz Vento Areia'],Vento:['#6FE0B8','wind','Névoa Areia Lutador'],Ferro:['#93A1AE','gear-six','Gelo Névoa Veneno'],Areia:['#E9BE6A','hourglass-medium','Trovão Brasa Veneno'],Lutador:['#E2483D','hand-fist','Ferro Pedra Gelo'],Sonho:['#FF8AD8','eye-closed','Sonho'],Sol:['#FFC24A','sun','Lua'],Lua:['#8C7BFF','moon','Sol']};
const ST=['Vida','Ataque','Defesa','Ataque especial','Defesa especial','Velocidade'],SC=['Vida','Atq','Def','Atq esp','Def esp','Vel'];
const ELO={Puxa:'Puxa',Camufla:'Se camufla',Foge:'Foge',Pulsa:'Pulsa',Embaralha:'Embaralha'};
const COLS=19,MAX=6,$=i=>document.getElementById(i),R=document.documentElement;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const ic=n=>`<svg class="ic" viewBox="0 0 256 256" aria-hidden="true">${ICO[n]}</svg>`;
const el=e=>`<span class="el" style="--c:${EL[e][0]}" title="${esc(e)}">${ic(EL[e][1])}</span>`;
const vence=(a,b)=>EL[a][2].split(' ').includes(b);
const contra=(a,b)=>vence(a,b)?1.5:vence(b,a)?.75:1;
const mult=(a,els)=>els.reduce((m,e)=>m*contra(a,e),1);
const claro=c=>{const l=[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)/255).map(v=>v<=.04?v/12.9:((v+.055)/1.055)**2.4);return .2126*l[0]+.7152*l[1]+.0722*l[2]>.2};
const plano=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const guarda=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage.getItem(k));localStorage.setItem(k,JSON.stringify(v))}catch{return null}};
const nivel=x=>x.fam.length>1?`Estágio ${x.est} de ${x.fam.length}`:'Não evolui';

let L=[],P={},linhas=0,maxSt=[],temSt=[],F=Object.assign({q:'',els:[],ilha:'',rar:'',est:'',ordem:'n'},guarda('almanelo-filtros')||{});
let time=guarda('almanelo-equipe')||[],atual=null,lum=false,lista=[],onde='Salvando neste aparelho';

const mini=x=>`<span class="mini" style="background-size:${COLS*100}% ${linhas*100}%;background-position:${x.i%COLS/(COLS-1)*100}% ${Math.floor(x.i/COLS)/(linhas-1)*100}%"></span>`;
const foto=(x,l)=>`background-image:url(f/${x.i>>4}${l?'-l':''}.webp);background-position:${x.i%4/3*100}% ${(x.i%16>>2)/3*100}%`;
const total=x=>x.st.every(v=>v!=null)?x.st.reduce((a,b)=>a+b,0):null;
const valor=(x,o)=>o==='t'?total(x):x.st[o];
const naEquipe=id=>time.findIndex(m=>m.id===id);

function grade(){
  const q=plano(F.q.trim());
  lista=L.filter(x=>(!q||x.busca.includes(q))&&(!F.els.length||F.els.some(e=>x.el.includes(e)))&&(!F.ilha||(F.ilha==='-'?!x.ilha:x.ilha===F.ilha))&&(!F.rar||x.rar===F.rar)&&(!F.est||(F.est==='u'?x.fam.length===1:x.fam.length>1&&String(x.est)===F.est)));
  const num=F.ordem!=='n'&&F.ordem!=='a';
  if(F.ordem==='a')lista.sort((a,b)=>a.nome.localeCompare(b.nome,'pt'));
  if(num)lista.sort((a,b)=>valor(b,F.ordem)-valor(a,F.ordem)||a.i-b.i);
  $('conta').textContent=lista.length===L.length?`${L.length} criaturas`:`${lista.length} de ${L.length}`;
  $('vazio').hidden=!!lista.length;
  $('grade').innerHTML=lista.map(x=>`<button class="c" data-id="${esc(x.id)}"><span class="r">${mini(x)}<span class="els2">${x.el.map(el).join('')}</span></span><b>${esc(x.nome)}</b>${num?`<i>${esc(valor(x,F.ordem))}</i>`:''}</button>`).join('');
  marcas();guarda('almanelo-filtros',F);
}
function marcas(){
  for(const c of $('grade').children){
    c.classList.toggle('on',c.dataset.id===atual);
    const t=naEquipe(c.dataset.id)>=0,m=c.querySelector('.na');
    if(t&&!m)c.firstChild.insertAdjacentHTML('beforeend',`<span class="na">${ic('check')}</span>`);
    if(!t&&m)m.remove();
  }
}
function ficha(){
  const x=P[atual];if(!x)return;
  const c1=EL[x.el[0]][0],c2=x.el[1]?EL[x.el[1]][0]:'#FFC23D',t=total(x),n=naEquipe(x.id);
  const fr=Object.keys(EL).map(e=>[e,mult(e,x.el)]),lst=a=>a.map(([e])=>`<span>${el(e)}${esc(e)}</span>`).join('');
  const muito=fr.filter(f=>f[1]>2),fraco=fr.filter(f=>f[1]>1&&f[1]<=2),forte=fr.filter(f=>f[1]<1);
  $('ficha').innerHTML=`<div class="topo" style="--c1:${c1};--c2:${c2};--t:${claro(c1)?'#171B45':'#fff'}">
<h2>${esc(x.nome)}</h2><button class="x" data-a="fecha" aria-label="Fechar ficha">${ic('x')}</button>
<div class="q">${x.el.map(e=>`<span>${el(e)}${esc(e)}</span>`).join('')}<span>${esc(x.rar)}</span></div>
<div class="foto"><div id="img" class="ft" role="img" aria-label="${esc(x.nome)}${lum?' luminosa':''}" style="${foto(x,lum)}"></div><button class="lum" data-a="lum" aria-pressed="${lum}"><span>${ic('star-four')}</span>Luminosa</button></div></div>
<div class="corpo"><p class="txt">${esc(x.txt)}</p>
<button class="por ${n>=0?'sai':''}" data-a="time" ${n<0&&time.length>=MAX?'disabled':''}>${n>=0?'Tirar da equipe':time.length>=MAX?'Equipe cheia (6 de 6)':'Pôr na equipe'}</button>
<section><h3>Status</h3><div class="st">${ST.map((s,i)=>`<span>${s}</span>${x.st[i]==null?'<span class="p">Pendente</span>':`<b>${esc(x.st[i])}</b><div><i style="width:${x.st[i]/maxSt[i]*100}%"></i></div>`}`).join('')}${t==null?'':`<span>Total</span><b>${t}</b><div style="background:none"></div>`}</div>
<p class="nota">Estes são os status da espécie. Cada criatura que você sela ainda soma de 0 a 31 pontos próprios em cada status, e cada 2 valem 1 ponto a mais aqui. Com 31 nos seis, ela é perfeita.</p></section>
<section><h3>Golpes</h3>${x.gol.map(g=>`<div class="g">${el(g[1])}<div><b>${esc(g[0])}</b><small>${esc([g[5],g[2].toLowerCase()].filter(Boolean).join(', '))}, recarga de ${esc(String(g[4]).replace('.',','))} s</small></div><div><small>Poder</small><strong style="display:block">${esc(g[3])}</strong></div></div>`).join('')}</section>
${x.fam.length>1?`<section><h3>Evolução</h3><div class="evo">${x.fam.map((f,i)=>`<button data-ir="${esc(f.id)}" ${f.id===x.id?'aria-current="true"':''}><span class="r">${mini(P[f.id])}</span>${esc(P[f.id].nome)}</button>${i<x.fam.length-1?`<em>nível<br>${esc(f.nivel??'?')}</em>`:''}`).join('')}</div></section>`:''}
<section class="fr"><h3>Contra cada elemento</h3>${muito.length?`<p><b>Sofre muito dano de</b>${lst(muito)}</p>`:''}${fraco.length?`<p><b>Sofre mais dano de</b>${lst(fraco)}</p>`:''}${forte.length?`<p><b>Resiste a</b>${lst(forte)}</p>`:''}</section>
<section><h3>Dados</h3><dl>${[['Ilha',x.ilha||'Secreta'],['Estágio',nivel(x)],['Ambiente',x.amb],['Temperamento',x.jeito],['Resiste ao elo',ELO[x.elo]||x.elo],['Trabalho na base',x.trab],['Altura no jogo',String(x.alt).replace('.',',')+' studs'],['Número',x.n]].map(([a,b])=>`<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl></section>
<div class="nav"><button data-p="-1">Anterior</button><button data-p="1">Próxima</button></div></div>`;
}
function abre(id,nova){
  if(!P[id])return;
  const outra=atual!==id;atual=id;if(outra||nova)lum=false;
  document.body.classList.add('aberta');ficha();marcas();if(outra)$('ficha').scrollTop=0;
  new Image().src=`f/${P[id].i>>4}-l.webp`;
}
function barra(){
  $('barra').innerHTML=`<b>Equipe<br>${time.length} de ${MAX}</b>`+Array.from({length:MAX},(_,i)=>{const m=time[i];return `<span class="${m?.lum?'lu':''}">${!m?'':m.lum?`<span class="ft" style="${foto(P[m.id],true)}"></span>`:mini(P[m.id])}</span>`}).join('');
}
function equipe(){
  const T=time.map(m=>({...m,x:P[m.id]})),cols=ST.map((_,i)=>i).filter(i=>temSt[i]);
  const mx=cols.map(i=>Math.max(...T.map(m=>m.x.st[i]||0)));
  const fr=Object.keys(EL).map(e=>[e,T.filter(m=>mult(e,m.x.el)>1).length]).filter(f=>f[1]>1).sort((a,b)=>b[1]-a[1]);
  $('equipe').innerHTML=`<div><div><h2>Sua equipe</h2><p class="cap" id="onde">${esc(onde)}</p></div><button class="x" data-a="fechaEq" aria-label="Fechar equipe">${ic('x')}</button>
${T.length?T.map(m=>`<div class="m"><div class="r"><div class="ft" style="${foto(m.x,m.lum)}"></div></div><button class="nm" data-ir="${esc(m.id)}"><b>${esc(m.x.nome)}</b>${esc(m.x.rar)}<br><span>${m.x.el.map(el).join('')}</span></button><button data-lum="${esc(m.id)}" aria-pressed="${!!m.lum}" aria-label="${esc(m.x.nome)} luminosa">${ic('star-four')}</button><button data-tira="${esc(m.id)}" aria-label="Tirar ${esc(m.x.nome)}">${ic('x')}</button></div>`).join(''):'<p>Ninguém ainda. Abra a ficha de uma criatura e toque em Pôr na equipe. Cabem 6.</p>'}
${T.length>1?`<section><h3>Lado a lado</h3><div class="scroll"><table><thead><tr><th class="name">Criatura</th>${cols.map(i=>`<th>${SC[i]}</th>`).join('')}<th>Total</th></tr></thead><tbody>${T.map(m=>`<tr><td class="name">${esc(m.x.nome)}</td>${cols.map((i,k)=>`<td class="${m.x.st[i]===mx[k]?'mx':''}">${esc(m.x.st[i])}</td>`).join('')}<td>${esc(total(m.x)??'')}</td></tr>`).join('')}</tbody></table></div></section>
<section class="fr"><h3>Fraquezas em comum</h3>${fr.length?`<p>${fr.map(([e,n])=>`<span>${el(e)}${esc(e)} pega ${n}</span>`).join('')}</p>`:'<p>Nenhum elemento pega duas da equipe.</p>'}</section>`:''}
${T.length?'<div><button class="bt" data-a="copia">Copiar equipe</button><textarea id="copia" aria-label="Equipe em texto" readonly hidden></textarea></div>':''}</div>`;
}
async function salva(){
  guarda('almanelo-equipe',time);barra();marcas();if(atual)ficha();if(!$('equipe').hidden)equipe();
}
function rota(){
  const h=location.hash.slice(1),eq=h==='equipe';
  $('equipe').hidden=!eq;document.body.classList.toggle('eqAberta',eq);
  if(eq){equipe();return}
  if(P[h])abre(h);else{document.body.classList.remove('aberta');if(innerWidth>=900&&!atual)abre(P.Gatufao?'Gatufao':L[0].id)}
  R.style.overflow=innerWidth<900&&P[h]?'hidden':'';
}
const vai=h=>{if(location.hash.slice(1)===h)rota();else location.hash=h};

function comeca(d){
  L=d;linhas=Math.ceil(L.length/COLS);
  L.forEach((x,i)=>{x.i=i;P[x.id]=x;x.busca=plano([x.nome,x.txt,x.rar,x.ilha||'',...x.el,...x.gol.map(g=>g[0])].join(' '))});
  ST.forEach((_,i)=>{maxSt[i]=Math.max(1,...L.map(x=>x.st[i]||0));temSt[i]=L.every(x=>x.st[i]!=null)});
  time=time.filter(m=>P[m.id]);F.els=F.els.filter(e=>EL[e]);
  $('lupa').innerHTML=ic('magnifying-glass');
  $('els').innerHTML=Object.keys(EL).map(e=>`<button data-e="${e}" style="--c:${EL[e][0]}" aria-label="${e}" title="${e}" aria-pressed="${F.els.includes(e)}">${ic(EL[e][1])}</button>`).join('');
  $('ilha').insertAdjacentHTML('beforeend',[...new Set(L.map(x=>x.ilha).filter(Boolean))].map(i=>`<option>${esc(i)}</option>`).join('')+'<option value="-">Míticas secretas</option>');
  $('rar').insertAdjacentHTML('beforeend',['Comum','Incomum','Raro','Épico','Lendário','Mítico'].map(i=>`<option>${i}</option>`).join(''));
  $('ordem').innerHTML='<option value="n">Por número</option><option value="a">Por nome</option>'+ST.map((s,i)=>temSt[i]?`<option value="${i}">Mais ${s.toLowerCase()}</option>`:'').join('')+(temSt.every(Boolean)?'<option value="t">Maior total</option>':'');
  for(const k of['ilha','rar','est','ordem']){$(k).value=F[k];if($(k).selectedIndex<0){$(k).selectedIndex=0;F[k]=$(k).value}$(k).onchange=()=>{F[k]=$(k).value;grade()}}
  $('busca').value=F.q;let t;$('busca').oninput=()=>{clearTimeout(t);t=setTimeout(()=>{F.q=$('busca').value;grade()},120)};
  $('els').onclick=e=>{const b=e.target.closest('button');if(!b)return;const k=b.dataset.e,on=!F.els.includes(k);F.els=on?[...F.els,k]:F.els.filter(z=>z!==k);b.setAttribute('aria-pressed',on);grade()};
  $('limpar').onclick=()=>{F={q:'',els:[],ilha:'',rar:'',est:'',ordem:F.ordem};$('busca').value='';for(const k of['ilha','rar','est'])$(k).value='';for(const b of $('els').children)b.setAttribute('aria-pressed',false);grade()};
  $('grade').onclick=e=>{const c=e.target.closest('.c');if(c)vai(c.dataset.id)};
  $('barra').onclick=()=>vai('equipe');
  $('ficha').onclick=e=>{
    const b=e.target.closest('button');if(!b)return;const a=b.dataset.a;
    if(b.dataset.ir)vai(b.dataset.ir);
    if(b.dataset.p){const k=lista.length?lista:L,i=k.findIndex(x=>x.id===atual);vai(k[(i+ +b.dataset.p+k.length)%k.length].id)}
    if(a==='fecha')vai('lista');
    if(a==='lum'){lum=!lum;const m=$('img');m.style=foto(P[atual],lum);m.ariaLabel=P[atual].nome+(lum?' luminosa':'');b.setAttribute('aria-pressed',lum)}
    if(a==='time'){const i=naEquipe(atual);if(i>=0)time.splice(i,1);else if(time.length<MAX)time.push({id:atual,lum});salva()}
  };
  $('equipe').onclick=async e=>{
    const b=e.target.closest('button');if(!b)return;const D=b.dataset;
    if(D.a==='fechaEq')vai(atual&&document.body.classList.contains('aberta')?atual:'lista');
    if(D.ir)vai(D.ir);
    if(D.tira){time=time.filter(m=>m.id!==D.tira);salva()}
    if(D.lum){const m=time.find(m=>m.id===D.lum);m.lum=!m.lum;salva()}
    if(D.a==='copia'){const s=time.map((m,i)=>`${i+1}. ${P[m.id].nome}${m.lum?' (luminosa)':''}: ${P[m.id].el.join(' + ')}`).join('\n');
      try{await navigator.clipboard.writeText(s);b.textContent='Copiada'}catch{const c=$('copia');c.hidden=false;c.value=s;c.focus();c.select()}}
  };
  addEventListener('hashchange',rota);
  addEventListener('keydown',e=>{if(e.key==='Escape'&&location.hash.length>1)vai('lista')});
  grade();barra();rota();
}
fetch('criaturas.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(comeca).catch(e=>{console.error(e);$('conta').textContent='Os dados não carregaram. Recarregue a página.'});
}
