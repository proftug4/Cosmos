global.Astronomy = require("./astro.js");
eval(
  require("fs").readFileSync("model.js", "utf8") +
    `
const ok=require('assert'),t=new Date('2027-08-02T10:06:38Z'),f=new A.Observer(32.65,-16.91,0)
let e=A.SearchGlobalSolarEclipse(new Date('2027-08-01'))
ok(Math.abs(e.peak.date-t)<30000 && Math.abs(e.latitude-25.505)<.2 && Math.abs(e.longitude-33.183)<.2)
ok(Math.cos(A.MoonPhase(t)*D)>.999)
ok(eclipse(f).kind==='partial')
ok(eclipse(new A.Observer(25.69,32.64,0)).kind==='total')
ok(horizontal(0,t,f).altitude>0 && horizontal(0,t,new A.Observer(-32.65,163.09,0)).altitude<0)
ok(Math.abs(flight(c*8,c*.8)[1]-6)<1e-9)
ok(Math.abs(position(3,new Date('2000-01-01T12:00Z')).x+.177)<.002)
bodies.forEach((_,i)=>ok(isFinite(position(i,t).x)))
console.log(e.peak.date,e.latitude,e.longitude,eclipse(f).obscuration)`,
);
eval(
  require("fs").readFileSync("model.js", "utf8") +
    `
const check=require('assert'),t=new Date('2027-08-02'),o=new A.Observer(32.65,-16.91,0)
check(Math.abs(eclipse(o).peak.time.date-Date.parse('2027-08-02T08:35Z'))<90000)
for(let i=1;i<10;i++){
let p=position(i,t),q=orbit(i,t,p)[0]
check(Math.hypot(q.x-p.x,q.y-p.y,q.z-p.z)<1e-8)}
check(Math.abs(A.Seasons(2024).mar_equinox.date-Date.parse('2024-03-20T03:06Z'))<120000)
check(Math.abs(A.SearchMoonPhase(180,new Date('2025-03-01'),30).date-Date.parse('2025-03-14T06:55Z'))<120000)
`,
);
