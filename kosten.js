"use strict";
const initial = {
  km:15000, months:36, home:80, homePrice:0.31, awayPrice:0.59, fuel:1.79, diesel:1.68,
  example:true,
  cars:[
    {name:"VW ID.3 Pro",type:"ev",rate:299,down:1000,delivery:990,reg:120,cons:17.2,loss:0,insurance:780,tax:0,service:240,other:0,setup:0,credit:0,included:15000,extra:12,free:0,term:0},
    {name:"VW Golf 1.5 TSI",type:"gas",rate:269,down:1000,delivery:990,reg:120,cons:6.5,insurance:720,tax:120,service:360,other:0,setup:0,credit:0,included:15000,extra:12,free:0,term:0},
    {name:"VW Golf 1.5 TSI",type:"gas",price:29900,resale:18900,loan:20000,apr:5.5,delivery:0,reg:120,cons:6.5,insurance:720,tax:120,service:480,other:0,setup:0,credit:0}
  ]
};
function compute(s,i){
  const c=s.cars[i], buy=i===2, electric=c.type==='ev';
  const term=c.term||s.months;
  const unit=electric?(s.home*s.homePrice+(100-s.home)*s.awayPrice)/100:c.type==='diesel'?s.diesel:s.fuel;
  const energy=unit*c.cons*s.km/1200/(electric?1-c.loss/100:1);
  const extra=buy?0:Math.max(0,(s.km-c.included)*term/12-c.free)*c.extra/100/term;
  const interestRate=buy?c.apr/1200:0;
  const payment=buy?(interestRate?c.loan*interestRate/(-Math.expm1(-term*Math.log1p(interestRate))):c.loan/term):c.rate;
  const interest=buy?Math.max(0,payment-c.loan/term):0;
  const base=buy?(c.price-c.resale)/term+interest:c.rate;
  const fees=c.delivery+c.reg+c.setup+(buy?0:c.down);
  const start=fees+(buy?c.price-c.loan:0);
  const fixed=(c.tax+c.insurance+c.service)/12+c.other;
  const month=base+energy+fixed+extra+(fees-c.credit)/term;
  const cash=payment+fixed+energy;
  const total=month*s.months;
  const parts=[base,energy,fixed,(fees-c.credit)/term+extra];
  return {month,total,cash,start,energy,fixed,fees,extra,payment,interest,base,term,parts,unit,
    rows:[
      ...(buy?[["Wertverlust",(c.price-c.resale)/term],["Kreditzinsen",interest]]:[["Leasingrate",c.rate],["Sonderzahlung",c.down/term],["Mehrkilometer",extra]]),
      ["Überführung",c.delivery/term],["Zulassung",c.reg/term],["Weitere Einmalkosten",c.setup/term],["Zuschüsse",-c.credit/term],
      [electric?"Strom":"Kraftstoff",energy],["Versicherung",c.insurance/12],["Kfz-Steuer",c.tax/12],["Wartung & Reparaturen",c.service/12],["Sonstiges",c.other]
    ]
  };
}
if(typeof module!=="undefined") module.exports={initial,compute};
