const test=require("node:test");
const assert=require("node:assert/strict");
const {initial,compute}=require("../kosten.js");
const {parseOffer,offerURL}=require("../import.js");
function near(a,b){assert.ok(Math.abs(a-b)<0.00001,a+" entspricht nicht "+b)}
test("Kosten summieren sich bei verschiedenen Laufzeiten und Ladeprofilen",()=>{
  for(const months of [1,12,24,36,60,120])for(const home of [0,20,80,100]){
    const s={...structuredClone(initial),home,months};
    for(let i=0;i<3;i++){
      const r=compute(s,i);
      near(r.parts.reduce((a,b)=>a+b,0),r.month);
      near(r.rows.reduce((a,b)=>a+b[1],0),r.month);
      near(r.cash*months+r.start-(i===2?s.cars[i].resale:0),r.total);
    }
  }
});
test("Gewichteter Strompreis, Ladeverluste und Jahreskilometer",()=>{
  const s=structuredClone(initial);
  s.km=12000;s.home=75;s.homePrice=.30;s.awayPrice=.70;
  s.cars[0].loss=10;s.cars[0].cons=18;
  near(compute(s,0).energy,80);
  s.home=0;near(compute(s,0).energy,140);
  s.home=100;near(compute(s,0).energy,60);
});
test("Feste Vertragslaufzeit, Mehrkilometer, Einmalkosten, Gutschrift",()=>{
  const s=structuredClone(initial);s.km=20000;
  Object.assign(s.cars[1],{term:24,extra:15,free:2000,down:2400,delivery:0,reg:0,credit:600});
  const r=compute(s,1);
  near(r.extra,50);near(r.parts[3],125);near(r.start,2400);near(r.total,36*r.month);
});
test("Barzahlung und zinsfreier Kredit haben gleiche Kosten, unterschiedliche Liquidität",()=>{
  const s=structuredClone(initial);
  s.cars[2].loan=0;
  const cash=compute(s,2);
  s.cars[2].loan=18000;s.cars[2].apr=0;
  const loan=compute(s,2);
  near(loan.month,cash.month);near(loan.payment,500);near(cash.start-loan.start,18000);
});
test("Deutsche Angebotsangaben",()=>{
  const a=parseOffer("VW ID.3 Pro\nElektro\nLeasingrate 249,90 €\nLaufzeit 36 Monate\nLaufleistung 10.000 km/Jahr\nSonderzahlung 0 €\nÜberführungskosten 1.090,00 €\n16,4 kWh/100 km");
  assert.deepEqual(a,{name:"VW ID.3 Pro",type:"ev",rate:249.9,term:36,included:10000,down:0,delivery:1090,cons:16.4});
  const b=parseOffer("Ford Focus\nDiesel\n299 € mtl.\n24 Monate\n15.000 km/Jahr\nMehrkilometer 0,15 €\n5,7 l/100 km\nOhne Anzahlung");
  assert.deepEqual(b,{name:"Ford Focus",type:"diesel",rate:299,term:24,included:15000,down:0,extra:15,cons:5.7});
  const c=parseOffer("BMW 320i\nBenzin\nKaufpreis 23.000 €\n6,4 l/100 km");
  assert.deepEqual(c,{name:"BMW 320i",type:"gas",price:23000,cons:6.4});
});
test("Nur unterstützte HTTPS-Angebote und erkannte URL-Parameter",()=>{
  for(const site of ['www.goleasy.de','meinauto.de','www.leasingmarkt.de','suchen.mobile.de','www.null-leasing.com']){
    const url=offerURL('https://'+site+'/angebot?annualMileage=10000&leasingRate=199&duration=24');
    assert.deepEqual(parseOffer('','',url),{included:10000,rate:199,term:24});
  }
  for(const invalid of ['https://mobile.de.example.org/angebot','http://mobile.de','https://user:pass@mobile.de/','file:///abc'])assert.equal(offerURL(invalid),null);
});
