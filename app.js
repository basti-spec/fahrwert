"use strict";
const $=q=>document.querySelector(q);
const names=["Elektro-Leasing","Verbrenner-Leasing","Kauf"];
const drive={ev:"Elektro",gas:"Benzin",diesel:"Diesel"};
const paths={
  trophy:'M8 3h8v6a4 4 0 0 1-8 0zM8 5H4v2q0 4 5 4m7-6h4v2q0 4-5 4m-3 2v5m-4 3h8m-6-3h4l2 3H8z',
  link:'m9 15 6-6m-5-2 2-2a5 5 0 0 1 7 7l-2 2m-3 3-2 2a5 5 0 0 1-7-7l2-2',
  gauge:'M3 19a10 10 0 1 1 18 0H3zm9-5 5-6M6 13h1m1-5 1 1m3-4v1m5 7h1',
  calendar:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2zm2-3v6m10-6v6M3 11h18',
  plug:'M8 8V3m8 5V3M5 8h14M7 8v4a5 5 0 0 0 10 0V8m-5 9v5',
  sliders:'M3 7h4m4 0h10M3 17h10m4 0h4M7 7a2 2 0 1 0 4 0 2 2 0 1 0-4 0m6 10a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
  bolt:'M13.5 2 4 13h7l-1 9L20 10h-7z',
  pump:'M3 21h12m-10 0V5q0-2 2-2h5q2 0 2 2v16m-9-11h9m0 3h1q2 0 2 2v2a2 2 0 0 0 4 0V8l-4-4m2 2v3q0 1 2 1',
  key:'M13 13a6 6 0 1 0-2-2l-8 8v3h4v-3h3v-3zM17 7h.01',
  edit:'m4 16 12-12a2.83 2.83 0 0 1 4 4L8 20l-5 1zM14 6l4 4',
  bookmark:'M6 5q0-2 2-2h8q2 0 2 2v16l-6-4-6 4z',
  reset:'M3 11a9 9 0 1 1 2 7M3 5v6h6',
  check:'m4 12 5 5L20 6',
  close:'m6 6 12 12M6 18 18 6',
  print:'M6 9V3h12v6M6 17H3V9h18v8h-3M6 14h12v7H6zm11-2h1',
  remove:'M3 6h18M6 6l1 15h10l1-15m-9 0V3h6v3m-5 4v7m4-7v7',
  info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0zm-10-1v6m0-10v.2'
};
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[k]+'"/></svg>';
document.querySelectorAll('i[data-icon]').forEach(x=>x.outerHTML=icon(x.dataset.icon));
const esc=s=>String(s??'').replace(/[<>"'&]/g,k=>'&#'+k.charCodeAt(0)+';');
const de=(n,d=0)=>n.toLocaleString('de-DE',{minimumFractionDigits:d,maximumFractionDigits:d});
const eur=(n,d=2)=>de(n,d)+' €';
const safeLoad=(k,fb)=>{try{return JSON.parse(localStorage.getItem('fw3.'+k))??fb}catch{return fb}};
function persist(k,v){
  try{localStorage.setItem('fw3.'+k,JSON.stringify(v));return true}
  catch{$('#privacy').textContent='Speicherung gesperrt. Änderungen gelten nur bis zum Schließen.';return false}
}
let state=safeLoad('state',structuredClone(initial)), saved=safeLoad('saved',[]),mode='month';
let toastTimer;
function toast(message){
  $('#toast').textContent=message;
  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>$('#toast').textContent='',3500);
}
function refresh(){
  $('#km').value=de(state.km);
  $('#months').value=state.months;
  for(const [selector,val] of [['#kmRange',state.km],['#monthRange',state.months],['#homeRange',state.home]]){
    const x=$(selector);x.value=val;
    x.style.setProperty('--pos',(x.value-x.min)/(x.max-x.min)*100+'%');
  }
  $('#home').textContent=state.home+' %';
  $('#away').textContent=100-state.home+' %';
  $('#homeRange').setAttribute('aria-valuetext',state.home+' Prozent zu Hause');
  const results=state.cars.map((_,i)=>compute(state,i));
  const order=[0,1,2].sort((a,b)=>results[a].month-results[b].month);
  const [best,second,last]=order, min=results[best].month;
  const isBest=i=>eur(results[i].month)===eur(min);
  $('#bestName').textContent=names[best];
  $('#bestLabel').textContent=isBest(second)?'Gleichstand beim Bestpreis':'Günstigste Option'+(!state.cars[best].edited?' · Beispiel':'');
  $('#bestPrice').textContent=eur(min);
  $('#saving').innerHTML=isBest(second)?'Gleichauf mit '+names[second]+(isBest(last)?' und '+names[last]:''):'<b>'+eur(results[second].month-min)+'</b> weniger als beim '+names[second]+'.';
  $('main>.bar h2').textContent={month:'Effektive Monatskosten',total:'Gesamtkosten',km:'Kosten pro Kilometer'}[mode];
  const unit={month:'Monat',total:state.months+' Mon.',km:'km'}[mode];
  const fmt=v=>eur(mode==='month'?v:mode==='total'?v*state.months:v*12/state.km,mode==='km'?3:2);
  $('#cards').innerHTML=results.map((r,i)=>{
    const c=state.cars[i], win=isBest(i);
    const labels=[i===2?'Wertverlust & Zinsen':'Leasingrate',c.type==='ev'?'Strom':'Kraftstoff','Laufende Fixkosten',i===2?'Einmalkosten':'Einmaliges & Mehr-km'];
    const sum=r.parts.reduce((n,x)=>n+Math.max(0,x),0);
    return `<article class="card ${win?'win':''}">
      <div class="toprow"><div class="typeicon">${icon(['bolt','pump','key'][i])}</div>
      <div class="carname"><h3>${names[i]}</h3><div title="${esc(c.name)}">${esc(c.name)}${i===2?' · '+drive[c.type]:''}</div></div>
      <button class="edit" aria-label="${names[i]} bearbeiten" data-action="edit" data-i="${i}">${icon('edit')}</button></div>
      <div class="cost"><strong>${fmt(r.month)}</strong><small> / ${unit}</small></div>
      <div class="diff">${win?'<span class="tag">'+icon('check')+'Günstigste Option</span>':'+'+fmt(r.month-min)+' gegenüber Bestpreis'}</div>
      <div class="stack" aria-hidden="true">${r.parts.map((v,j)=>v>0?`<span class="part${j}" style="width:${100*v/sum}%"></span>`:'').join('')}</div>
      ${labels.map((l,j)=>`<div class="item"><span class="dot part${j}"></span>${l}<b>${fmt(r.parts[j])}</b></div>`).join('')}
      <button class="outline full" data-action="edit" data-i="${i}">Kosten bearbeiten</button>
    </article>`;
  }).join('');
  const fixed=results.some(r=>r.term!==state.months);
  $('#notes').textContent=fixed?'Abweichende Vertragslaufzeiten • Durchschnittskosten auf '+state.months+' Monate umgerechnet.':'';
  $('#example').innerHTML=icon('info')+(state.example?'Enthält Beispielwerte · Alle Kosten sind anpassbar.':'Prüfe Raten und Restwert für deine Laufzeit.');
  const row=(name,cb,cls='')=>'<tr class="'+cls+'"><th scope="row">'+name+'</th>'+results.map((r,i)=>'<td>'+cb(r,i)+'</td>').join('')+'</tr>';
  const head='<thead><tr><th scope="col">Kosten</th>'+names.map(n=>'<th scope="col">'+n.replace('-Leasing','<span class="suffix">-<wbr>Leasing</span>')+'</th>').join('')+'</tr></thead>';
  const bestLease=Math.min(results[0].month,results[1].month);
  const threshold=state.cars[2].resale+(results[2].month-bestLease)*state.months;
  $('#analysis').innerHTML=`<h3>Was geht vom Konto ab?</h3>
    <div class="tablewrap"><table>${head}<tbody>
    ${row('Zum Start',r=>eur(r.start))}
    ${row('Rate pro Monat',r=>eur(r.payment))}
    ${row('Energie & laufende Kosten pro Monat',r=>eur(r.fixed+r.energy))}
    ${row('Laufende Belastung pro Monat',r=>eur(r.cash),'bold')}
    ${row('Effektiv pro Monat',r=>eur(r.month),'bold')}
    </tbody></table></div>
    <p>Die laufende Belastung enthält monatliche Rücklagen für jährliche Kosten. Effektiv zählen auch Einmalzahlungen, Mehrkilometer und Zuschüsse. Beim Kauf wird der erwartete Verkaufserlös abgezogen.</p>
    <div class="insight">${icon('key')}<div><b>Wann lohnt sich der Kauf?</b>
    <div>${threshold<0?'Der Kauf ist auch ohne Verkaufserlös günstiger.':'Bei einem Verkaufserlös über <strong>'+eur(threshold)+'</strong> nach '+state.months+' Monaten ist der Kauf günstiger als beide Leasingangebote.'} Angenommen sind ${eur(state.cars[2].resale)}.</div></div></div>`;
  const detailRows=['Leasingrate','Sonderzahlung','Mehrkilometer','Wertverlust','Kreditzinsen',...results[0].rows.slice(3).map(p=>p[0]==='Strom'?'Energie':p[0])];
  $('#breakdown').innerHTML=`<h3>Alle Kosten pro Monat</h3><div class="tablewrap"><table>${head}<tbody>
    ${row('Kalkulationsdauer',r=>r.term+' Mon.')}
    ${detailRows.map(l=>row(l,r=>{const pair=r.rows.find(([k])=>k===l);return l==='Energie'?eur(r.energy):pair?eur(pair[1]):'–'})).join('')}
    ${row('Effektiv pro Monat',r=>eur(r.month),'bold')}
    ${row('Gesamt für '+state.months+' Monate',r=>eur(r.total),'bold')}
    ${row('Pro Kilometer',r=>eur(r.month*12/state.km,3))}
    </tbody></table></div>
    <p>${de(state.km)} km pro Jahr · ${de(state.km*state.months/12)} km insgesamt · Mischpreis Strom ${eur(results[0].unit,3)}/kWh</p>`;
  persist('state',state);
}
for (const [q,k,min] of [['#kmRange','km',500],['#monthRange','months',6],['#homeRange','home',0]]){
  $(q).oninput=e=>{state[k]=Math.max(min,+e.target.value);refresh()};
}
for(const k of ['km','months']){
  const el=$('#'+k);
  el.onchange=()=>{
    const val=k==='km'?numberDE(el.value):+el.value;
    state[k]=Math.min(k==='km'?200000:120,Math.max(1,Math.round(val||state[k])));refresh()
  };
  if(k==='km')el.onfocus=()=>{el.value=state.km;el.select()};
  if(k==='km')el.onblur=()=>el.value=de(state.km);
  el.onkeydown=e=>{if(e.key==='Enter')el.blur()};
}
$('#period').onclick=e=>{
  if(!e.target.dataset.mode)return;
  mode=e.target.dataset.mode;
  for(const b of $('#period').children)b.setAttribute('aria-pressed',mode===b.dataset.mode);
  refresh();
};
const modal=$('#modal');
function dialog(title,content){
  modal.innerHTML='<div class="modalhead"><h2 id="modalHeading">'+title+'</h2><button aria-label="Schließen" class="edit" data-action="close">'+icon('close')+'</button></div>'+content;
  if(!modal.open)modal.showModal();
  modal.scrollTop=0;
}
modal.onclick=e=>{
  if(e.target!==modal)return;
  const r=modal.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close();
};
const foot=(label='Übernehmen')=>'<div class="foot"><button type="button" class="outline" data-action="close">Abbrechen</button><button class="primary">'+label+'</button></div>';
function field(o,k,label,unit='€',max=9999999,step='0.01',min=0){
  return `<label class="field">${label}<span><input name="${k}" type="number" step="${step}" min="${min}" max="${max}" required value="${o[k]}"><small>${unit}</small></span></label>`;
}
function energy(){
  dialog('Energiepreise',`<form><div class="fields">
    ${field(state,'homePrice','Strom zu Hause','€/kWh',20,0.001)}
    ${field(state,'awayPrice','Öffentliches Laden','€/kWh',20,0.001)}
    ${field(state,'fuel','Benzin','€/l',20,0.001)}
    ${field(state,'diesel','Diesel','€/l',20,0.001)}
    </div><p>Die Preise gelten für alle Fahrzeuge. Den Ladeanteil kannst du im Fahrprofil ändern.</p>${foot()}</form>`);
  $('dialog form').onsubmit=e=>{
    e.preventDefault();for(const [k,v] of new FormData(e.target))state[k]=+v;
    modal.close();refresh();
  };
}
function edit(i, incoming=null){
  const c={...state.cars[i],...incoming};
  const buy=i===2;
  if(incoming?.type&&c.type!==state.cars[i].type&&!incoming.cons)c.cons=c.type==='ev'?18:6.5;
  c.loss??=0;
  if(buy&&incoming?.price){
    c.loan=Math.min(c.loan,c.price);
    if(c.resale>c.price)c.resale=0;
  }
  const f=(...args)=>field(c,...args);
  const detected=incoming?Object.keys(incoming):[];
  dialog(names[i],`<form>
    ${incoming?`<div class="notice">Bitte prüfe die markierten Angaben aus dem Angebot. Alle übrigen Felder behalten ihre bisherigen Werte oder Beispielwerte. Vergleiche Bruttopreise. ${buy?'Passe Restwert und Kreditbetrag an dein Fahrzeug an.':''}</div>`:`<button type="button" class="importLink" data-i="${i}" data-action="import">${icon('link')} Angebot importieren</button>`}
    <div class="fields">
    <label class="field">Fahrzeug<span><input type="text" maxlength="80" name="name" required value="${esc(c.name)}"></span></label>
    <label class="field">Antrieb<select name="type">${Object.keys(drive).filter(k=>buy||(i===0)===(k==='ev')).map(k=>'<option value="'+k+'" '+(k===c.type?'selected':'')+'>'+drive[k]+'</option>').join('')}</select></label>
    </div>
    <h3>${buy?'Kauf & Finanzierung':'Leasingvertrag'}</h3>
    <div class="fields">
    ${buy?
      f('price','Kaufpreis')+f('resale','Restwert nach '+state.months+' Mon.')+f('loan','Kreditbetrag')+f('apr','Sollzins pro Jahr','%',100):
      f('rate','Monatsrate')+f('down','Anzahlung / Sonderzahlung')+f('included','Inklusive Kilometer','km/Jahr',300000,1)+f('term','Feste Vertragsdauer','Mon.',120,1)+f('extra','Mehrkilometer','ct/km',1000,0.001)+f('free','Freigrenze gesamt','km',200000,1)}
    </div>
    <p id="finance"></p>
    <h3>Verbrauch & laufende Kosten</h3>
    <div class="fields">
    ${f('cons','Verbrauch','',200,0.001)}
    ${f('loss','Ladeverlust','%',90)}
    ${f('insurance','Versicherung','€/Jahr')}${f('tax','Kfz-Steuer','€/Jahr')}
    ${f('service','Wartung & Reparaturen','€/Jahr')}${f('other','Weitere Fixkosten','€/Monat')}
    </div>
    <h3>Einmalige Beträge</h3>
    <div class="fields">${f('delivery','Überführung')}${f('reg','Zulassung')}${f('setup','Sonstiges, z. B. Wallbox')}${f('credit','Zuschüsse / Erstattungen')}</div>
    <p>Trage nur Beträge ein, die noch nicht in der Rate oder im Kaufpreis enthalten sind.</p>
    <div class="foot"><div><small>Effektiv pro Monat</small><strong id="preview"></strong></div><button class="primary">Übernehmen</button></div>
  </form>`);
  const form=$('dialog form'),els=form.elements;
  detected.forEach(k=>els.namedItem(k)?.closest('.field')?.classList.add('matched'));
  function update(){
    for(const [k,v] of new FormData(form))c[k]=['type','name'].includes(k)?v.trim():+v;
    const ev=c.type==='ev';
    els.namedItem('cons').nextElementSibling.textContent=ev?'kWh/100 km':'l/100 km';
    els.namedItem('loss').closest('label').hidden=!ev;
    const r=compute({...state,cars:[c,c,c]},i);
    if(buy)els.namedItem('loan').setCustomValidity(c.loan>c.price?'Der Kredit darf den Kaufpreis nicht übersteigen.':'');
    els.namedItem('name').setCustomValidity(c.name?'':'Gib eine Fahrzeugbezeichnung ein.');
    $('#finance').textContent=buy?'Eigenanteil '+eur(c.price-c.loan)+' · Kreditrate '+eur(r.payment)+' über '+state.months+' Monate. Für Barkauf Kreditbetrag auf 0 setzen.':'0 Monate übernimmt die Vergleichsdauer ('+state.months+' Monate). Eine feste Dauer gilt nur für diesen Vertrag.';
    if(buy&&c.resale>c.price)$('#finance').textContent+=' Achtung, der erwartete Verkaufserlös übersteigt den Kaufpreis.';
    $('#preview').textContent=form.matches(':invalid')?'–':eur(r.month);
  }
  els.namedItem('type').onchange=e=>{
    if((e.target.value==='ev')!==(c.type==='ev'))els.namedItem('cons').value=e.target.value==='ev'?18:6.5;
    update();
  };
  els.namedItem('type').oninput=e=>e.stopPropagation();
  form.oninput=update;
  update();
  form.onsubmit=e=>{
    e.preventDefault();update();
    c.edited=true;state.cars[i]=c;state.example=state.cars.some(car=>!car.edited);modal.close();refresh();toast('Kosten aktualisiert');
  };
}
function save(){
  dialog('Vergleich speichern',`<form><label class="field">Name<span><input required name="title" type="text" maxlength="70" value="${esc((state.cars[0].name+' vs. '+state.cars[1].name).slice(0,70))}"></span></label><p>Gespeichert werden alle drei Optionen und das Fahrprofil in diesem Browser.</p>${foot('Speichern')}</form>`);
  $('dialog form').onsubmit=e=>{
    e.preventDefault();
    saved.unshift({title:new FormData(e.target).get('title').trim()||'Vergleich',date:new Date().toLocaleDateString('de-DE'),state:structuredClone(state)});
    const ok=persist('saved',saved);modal.close();toast(ok?'Vergleich gespeichert':'Nur für diese Sitzung gespeichert');
  };
}
function library(){
  dialog('Gespeicherte Vergleiche',saved.length?saved.map((v,i)=>`<div class="saved"><button data-action="load" data-i="${i}"><strong>${esc(v.title)}</strong><small>${esc(v.date)} · ${de(v.state.km)} km/Jahr · ${v.state.months} Monate</small></button><button class="edit" aria-label="Löschen" data-action="remove" data-i="${i}">${icon('remove')}</button></div>`).join(''):'<p>Noch kein Vergleich gespeichert. Mit „Vergleich speichern“ unter den Kostenkarten kannst du deine Einstellungen hier ablegen.</p>');
}
function confirmAction(title,note,label,cb){
  dialog(title,'<form><p>'+note+'</p>'+foot(label)+'</form>');
  $('dialog form').onsubmit=e=>{e.preventDefault();modal.close();cb()};
}
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-action]');if(!b)return;
  const i=Number(b.dataset.i);
  switch(b.dataset.action){
    case 'edit':edit(i);break;
    case 'close':modal.close();break;
    case 'energy':energy();break;
    case 'import':openImport(i);break;
    case 'save':save();break;
    case 'library':library();break;
    case 'print':window.print();break;
    case 'remove':confirmAction('Vergleich löschen?',esc(saved[i].title),'Löschen',()=>{saved.splice(i,1);persist('saved',saved);library()});break;
    case 'load':confirmAction('Vergleich laden?','Deine aktuellen Einstellungen werden ersetzt.','Laden',()=>{state=structuredClone(saved[i].state);refresh();window.scrollTo(0,0)});break;
    case 'reset':confirmAction('Beispielwerte wiederherstellen?','Gespeicherte Vergleiche bleiben erhalten.','Zurücksetzen',()=>{state=structuredClone(initial);refresh()});break;
  }
});
function nav(){
  $('header').classList.toggle('scrolled',window.scrollY>15);
  const detail=$('#details').getBoundingClientRect().top<innerHeight*0.45;
  document.querySelectorAll('nav a').forEach((a,i)=>a.classList.toggle('active',detail===!!i));
}
window.addEventListener('scroll',nav,{passive:true});
refresh();nav();
function openImport(i){
  const extension=location.protocol==='chrome-extension:';
  dialog('Angebot importieren',`<form>
    <label class="field">Angebotslink oder kopierter Angebotstext
    <textarea maxlength="200000" name="source" placeholder="https://www.leasingmarkt.de/…" autofocus required></textarea></label>
    <p>GoLeasy, MeinAuto, LeasingMarkt, mobile.de und Null-Leasing. Verwende ein einzelnes Angebot.</p>
    <label class="field">Ziel<select name="target"><option value="auto">Automatisch erkennen</option>${names.map((n,j)=>'<option value="'+j+'" '+(i===j?'selected':'')+'>'+n+'</option>').join('')}</select></label>
    <div id="importStatus" role="status" hidden class="notice"></div>
    <details><summary>Wenn sich der Link nicht auslesen lässt</summary>
    <p>Öffne das Angebot, markiere die Fahrzeugdaten und die Konditionen und kopiere sie hier in das Textfeld. Der Text wird direkt auf deinem Gerät verarbeitet.</p>
    ${extension?'<p>Bei dynamischen Seiten kannst du das Angebot in einem eigenen Tab öffnen und nach dem Laden auslesen lassen.</p>':'<p>Viele Portale sperren direkte Zugriffe aus Webseiten. Für mehr Linkzugriffe kannst du den Fahrwert-Ordner als optionale Erweiterung in Chrome oder Edge laden. Die Anleitung steht in der README.md.</p>'}</details>
    <div id="more" hidden></div>
    ${foot('Daten auslesen')}</form>`);
  const form=$('dialog form'),input=form.elements.source,submit=form.querySelector('.primary'),more=$('#more');
  input.addEventListener('input',()=>{
    more.hidden=true;
    $('#importStatus').hidden=true;
  });
  const status=msg=>{const el=form.querySelector('#importStatus');el.hidden=false;el.textContent=msg};
  const use=data=>{
    if(!modal.open||!form.isConnected)return;
    const target=form.elements.target.value;
    let j=target==='auto'?(data.price&&!data.rate?2:data.type==='ev'?0:data.type?1:-1):+target;
    if(j<0){status('Bitte wähle das passende Ziel aus und lies die Angaben erneut aus.');return}
    if(j!==2&&data.type&&(data.type==='ev')!==(j===0)){status('Der erkannte Antrieb passt nicht zum Ziel. Bitte prüfe die Auswahl.');return}
    const allowed=j===2?['price','delivery','reg','cons','name','type']:['rate','delivery','reg','cons','name','type','included','extra','down','term'];
    const values=Object.fromEntries(Object.entries(data).filter(([k])=>allowed.includes(k)));
    if(!Object.keys(values).some(k=>!['type','name'].includes(k))){
      status('Keine passenden Kosten oder Vertragsdaten gefunden. Kopiere bitte die Konditionen als Text und prüfe das gewählte Ziel.');return
    }
    edit(j,values);
  };
  form.onsubmit=async e=>{
    e.preventDefault();
    const raw=input.value.trim();
    const link=/^(?:https?:\/\/|www\.|[\w.-]+\.(?:de|com)\/)[^\s]*$/i.test(raw);
    if(!link){use(parseOffer(raw));return}
    const u=offerURL(raw);
    if(!u){status('Verwende einen HTTPS-Link zu einem der fünf unterstützten Portale oder füge den Angebotstext ein.');return}
    submit.disabled=true;submit.textContent='Wird geladen …';
    more.hidden=false;more.replaceChildren();
    if(extension){
      let tabId;
      const button=document.createElement('button');button.type='button';button.className='outline full';button.textContent='Angebot im Tab öffnen';
      button.onclick=async()=>{
        try{
          if(!tabId){
            tabId=(await chrome.tabs.create({url:u.href})).id;
            button.textContent='Geladenes Angebot auslesen';status('Wenn das Angebot sichtbar ist, kehre hierher zurück und klicke auf „Geladenes Angebot auslesen“.');return
          }
          const [{result}]=await chrome.scripting.executeScript({target:{tabId},func:()=>({body:(document.querySelector('main')||document.body).innerText.slice(0,200000),title:document.querySelector('h1')?.innerText||document.title,origin:location.origin})});
          if(!offerURL(result.origin))throw Error();
          use(parseOffer(result.body,result.title,u));
        }catch{tabId=null;button.textContent='Angebot im Tab öffnen';status('Tab nicht erreichbar. Bitte kopiere den Angebotstext hier hinein.')}
      };
      more.append(button);
    }else{
      const a=document.createElement('a');a.textContent='Originalangebot öffnen';a.className='outline full';a.href=u.href;a.target='_blank';a.rel='noopener noreferrer';more.append(a);
    }
    try{
      const res=await fetch(u.href,{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(9000)});
      if(!res.ok||!offerURL(res.url)||!res.headers.get('content-type')?.includes('html'))throw Error();
      const offer=htmlOffer((await res.text()).slice(0,4000000),u);
      if(raw===input.value.trim())use(offer);
    }catch{
      if(raw!==input.value.trim()||!form.isConnected)return;
      const partial=parseOffer('','',u);
      if(Object.keys(partial).length){
        const accept=document.createElement('button');accept.type='button';accept.className='outline full';accept.textContent='Nur Angaben aus der URL prüfen';accept.onclick=()=>use(partial);more.append(accept);
      }
      status(extension?'Direktabruf nicht möglich. Öffne das Angebot unten im Tab oder füge den Angebotstext ein.':'Der Browser konnte den Link nicht abrufen. Öffne das Angebot und ersetze den Link durch den kopierten Angebotstext.');
      input.select();
    }finally{submit.disabled=false;submit.textContent='Daten auslesen'}
  };
}
