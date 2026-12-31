"use strict";
const offerDomains=['goleasy.de','meinauto.de','leasingmarkt.de','mobile.de','null-leasing.com'];
function offerURL(s){
  try{
    const u=new URL(/^https?:\/\//i.test(s)?s:'https://'+s);
    if(u.protocol!=='https:'||u.port||u.username||u.password||!offerDomains.some(d=>u.hostname===d||u.hostname.endsWith('.'+d)))return null;
    return u;
  }catch{return null}
}
function numberDE(s){
  s=String(s).replace(/\s/g,'');
  if(s.includes(',')||/^\d{1,3}(\.\d{3})+$/.test(s))s=s.replace(/\./g,'').replace(',','.');
  return Number(s);
}
function parseOffer(source,title='',url=null){
  const t=source.slice(0,200000).replace(/[\u00A0\u202F]/g,' ').replace(/[ \t]+/g,' ').replace(/[\r\n]+/g,'\n').trim();
  const out={};
  const num='(\\d{1,3}(?:[. ]\\d{3})+(?:,\\d{1,2})?|\\d+(?:[.,]\\d{1,2})?)';
  const sep='\\s*(?:\\(?(?:brutto|inkl\\.? MwSt\\.?|mtl\\.?|monatlich|einmalig|pro Jahr|p\\.?\\s*a\\.?)\\)?)?\\s*(?:[:=]|ab)?\\s*(?:€\\s*)?';
  function put(k,v,min=0,max=9999999){
    if(out[k]===undefined&&Number.isFinite(v)&&v>=min&&v<=max)out[k]=v;
  }
  function get(k,patterns,min,max){
    for(const pattern of patterns){
      const m=t.match(new RegExp(pattern,'i'));
      if(m)put(k,numberDE(m[1]),min,max);
      if(k in out)return;
    }
  }
  get('rate',['(?:Leasingrate|Monatsrate|Monatliche Rate|Leasingpreis|Bruttorate|Rate pro Monat|Monatsraten? à|Rate mtl\\.?)'+sep+num,
    num+'\\s*(?:€|EUR)\\s*(?:/\\s*(?:Monat|mtl\\.?|Mon\\.)|mtl\\.?|monatlich|pro Monat|im Monat)',
    '(?:mtl\\.?|monatlich|Leasing ab)'+sep+num+'\\s*(?:€|EUR)'],1,50000);
  get('down',['(?:Leasing[- ]?)?(?:Sonderzahlung|Anzahlung|Einmalzahlung)'+sep+num,num+'\\s*€\\s+(?:Anzahlung|Sonderzahlung)']);
  if(/(?:ohne|keine) (?:Anzahlung|Sonderzahlung)/i.test(t))out.down=0;
  get('delivery',['(?:Überführung(?:skosten)?|Bereitstellung(?:skosten)?|Transportkosten|Lieferkosten|Auslieferungskosten)'+sep+num,num+'\\s*€\\s+(?:Überführungskosten|Bereitstellungskosten)']);
  get('reg',['Zulassung(?:skosten)?'+sep+num]);
  get('term',['(?:Vertragsdauer|(?:Leasing|Vertrags)?laufzeit)'+sep+'(\\d{1,3})\\b','\\b(\\d{1,3})\\s*(?:Monate?n?|Mon\\.)\\b'],1,120);
  get('included',['(?:Fahrleistung|Freikilometer|Inklusiv[- ]?kilometer|Jahreskilometer|Laufleistung|Kilometerleistung|Kilometer pro Jahr)'+sep+num+'\\s*(?:km|Kilometer)?(?!\\s*gesamt)',num+'\\s*km\\s*(?:\\/\\s*(?:Jahr|a\\b)|jährlich|pro Jahr|p\\.?\\s*a\\.?|im Jahr)'],100,300000);
  get('extra',['Mehrkilometer(?:preis)?'+sep+num+'\\s*(?:ct|cent)'],0,1000);
  const perKm=t.match(/Mehrkilometer(?:preis)?\s*:?\s*(\d+[,.]\d{1,4})\s*(?:€|EUR)/i);
  if(perKm)put('extra',Math.round(numberDE(perKm[1])*100000)/1000);
  get('price',['(?:Kaufpreis|Barpreis|Fahrzeugpreis|Verkaufspreis|Gesamtpreis)'+sep+num,'(?:^|\\n)\\s*(?:ab )?'+num+'\\s*(?:€|EUR)(?:\\s*\\n|$)'],1000);
  const electric=t.match(/\b(\d{1,2}(?:[.,]\d{1,2})?)\s*kwh\s*(?:\/|pro|je)\s*100\s*km/i);
  const gas=t.match(/\b(\d{1,2}(?:[.,]\d{1,2})?)\s*(?:l|liter)\s*(?:\/|pro|je)\s*100\s*km/i);
  if(!/plug[ -]?in|hybrid/i.test(t)){
    if(electric&&!gas||/\b(elektrisch|elektro(?:auto|motor)?|BEV|Strom)\b/i.test(t)&&!gas)out.type='ev';
    else if(/\bdiesel\b/i.test(t))out.type='diesel';
    else if(gas||/\b(benzin|super|Ottomotor)\b/i.test(t))out.type='gas';
    const cons=out.type==='ev'?electric:gas;
    if(cons)put('cons',numberDE(cons[1]),0.1,200);
  }
  const carLine=t.split('\n').map(l=>l.trim()).find(l=>/^(?:VW|Volkswagen|Audi|BMW|Dacia|Mercedes(?:-Benz)?|Tesla|Opel|Cupra|Polestar|Fiat|Ford|Seat|Skoda|Škoda|Renault|Peugeot|Hyundai|Volvo|Citro[eë]n|Toyota|BYD|Honda|Kia|Mazda|MG|Porsche|Smart|Nissan|Mini|Jeep|Lexus|Suzuki|Mitsubishi|Alfa Romeo|Jaguar|Land Rover)\s+\S+/i.test(l));
  const name=(carLine||t.match(/(?:Fahrzeug|Modell)\s*:\s*([^\n]+)/i)?.[1]||title).split(/(?:\s+ab\s+\d|\s*[|•]|\s+(?:leasen|leasing|für|kaufen|mtl\.|bei|ab €)|\s+\d+[,.]?\d*\s*€)/i)[0].trim();
  if(name.length>2&&!/captcha|access denied|fehler|error|robot|cookie|browser|forbidden|blocked|unavailable|verifizieren|bitte warten/i.test(name))out.name=name.slice(0,80);
  if(url){
    const map={leasingrate:'rate',monthlyrate:'rate',monthlypayment:'rate',leasingduration:'term',duration:'term',laufzeit:'term',months:'term',leasingterm:'term',annualmileage:'included',mileageperyear:'included',jahreskilometer:'included',kilometersperyear:'included',downpayment:'down',anzahlung:'down',sonderzahlung:'down',deliverycosts:'delivery',kaufpreis:'price'};
    for(const [key,value] of url.searchParams){
      const k=map[key.toLowerCase().replace(/[-_]/g,'')];
      if(k&&/^\d+(?:[,.]\d{1,2})?$/.test(value))put(k,numberDE(value),k==='term'?1:0,k==='term'?120:999999);
    }
  }
  return out;
}
function htmlOffer(html,url){
  // Read only inert template content. Nothing from the offer is attached to the document.
  const tpl=document.createElement('template');tpl.innerHTML=html;
  const root=tpl.content;
  const title=root.querySelector('h1')?.textContent?.trim()||root.querySelector('meta[property="og:title"]')?.content||root.querySelector('title')?.textContent||'';
  const extra=[];
  for(const node of root.querySelectorAll('script[type="application/ld+json"]')){
    try{
      const data=JSON.parse(node.textContent);
      for(const v of [data].flat().flatMap(v=>v?.['@graph']||[v])){
        if(!/Product|Car|Vehicle/i.test(String(v?.['@type'])))continue;
        if(v.name)extra.push(v.name);
        if(v.fuelType)extra.push(v.fuelType);
        const info=[v.offers].flat()[0];
        if(info?.priceCurrency==='EUR'&&+info.price>=3000&&!/leasing/i.test(title))extra.push('Kaufpreis '+info.price);
      }
    }catch{}
  }
  root.querySelectorAll('script,style,svg,noscript,nav,footer,template').forEach(el=>el.remove());
  root.querySelectorAll('div,li,p,tr,td,dt,dd,br,h1,h2,h3,span').forEach(n=>n.after('\n'));
  return parseOffer([root.querySelector('main')?.textContent||root.textContent,root.querySelector('meta[name=description]')?.content,...extra].join('\n'),title,url);
}
if(typeof module!=='undefined')module.exports={parseOffer,offerURL,numberDE};
