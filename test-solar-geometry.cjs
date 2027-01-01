// Regression test for COS-01. Observe the actual scene's 2400 dot calls,
// not a reimplementation of the renderer. No DOM or browser dependency.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = process.argv[2] || __dirname;
const diagnose = process.argv.includes("--diagnose");
const ctx = { Astronomy: require(path.resolve(root, 'astro.js')), Date,
  localStorage: {}, land: [], document: {
    querySelector: () => ({ getContext: () => canvas }),
    createElement: () => ({ getContext: () => canvas }),
  }, canvas: undefined };
const canvas = new Proxy({}, {get: (_, prop) => prop === 'getImageData' ? () => ({data: []}) : () => {}});
vm.createContext(ctx);
for (const name of ['model.js', 'app.js']) vm.runInContext(fs.readFileSync(path.join(root,name),'utf8'), ctx, {filename:name});
// Eliminate unrelated drawing cost while preserving real solar geometry and calls.
vm.runInContext(`
let beltCalls, orbitCalls, bodyCalls;
background = () => {};
portraitBall = () => {};
dot = (x,y,r,color) => {
  if (color === '#d7caba66') beltCalls.push([x,y,r,color]);
  else if (color === 'white') bodyCalls.push([x,y]);
};
ball = (x,y) => bodyCalls.push([x,y]);
line = (points,color) => orbitCalls.push({points,color});
mark = (x,y,r,name,i) => hits.push([x,y,r,i]);
function captureSolar(s) {
  ({idx,real,flat,zoom,yaw,pitch,W,H,R,X,Y,en} = s);
  t = new Date(s.date);
  mode=0; beltCalls=[];orbitCalls=[];bodyCalls=[];hits=[];labels=[];
  const html=solar();
  return {beltCalls,orbitCalls,bodyCalls,hits,html,
    loc: bodies.map((_,i)=>{const {x,y,z}=position(i,t);return {x,y,z}}),
    rings:bodies.slice(1,10).map((_,i)=>orbit(i+1,t,position(i+1,t)))};
}
`,ctx);
const capture = (s) => {ctx.s = s;return vm.runInContext('captureSolar(s)',ctx);};
const ranges = [0, .387, .723, 1, 1.524, 5.2, 9.54, 19.2, 30, 39.5];
const adjusted = [0,.18,.29,.41,.535,.73,.96,1.17,1.36,1.57];
const epsilon = 1e-7;
let checks=0;
function close(actual, expected, detail) {
  checks++;
  assert.ok(Number.isFinite(actual) && Math.abs(actual-expected) <= epsilon + Math.abs(expected)*1e-12,
    `${detail}: ${actual} != ${expected}`);
}
function xy(actual, expected, detail) {
  close(actual[0],expected[0],detail+' x');close(actual[1],expected[1],detail+' y');
}
// Independent affine oracle: rotate with a matrix, scale, centre canvas. The
// model supplies the heliocentric source vectors, never screen coordinates.
function oracle(s,v) {
  const p = s.flat ? Math.PI/2 : s.pitch, c = Math.cos(s.yaw), a=Math.sin(s.yaw);
  const rows = [[c,-a,0],[-a*Math.sin(p),-c*Math.sin(p),-Math.cos(p)]];
  const q = [v.x,v.y,v.z];
  return rows.map((row,i)=>[s.X,s.Y][i]+s.zoom*s.R*row.reduce((sum,value,j)=>sum+value*q[j],0));
}
function subScale(v,f,k) {return {x:(v.x-f.x)*k,y:(v.y-f.y)*k,z:(v.z-f.z)*k};}
function beltVector(j,real) {
  const rad=(j%2?(real?40:1.53):(real?2.7:.62))*(1+.065*Math.sin(j*327));
  return {x:rad*Math.cos(j*4),y:rad*Math.sin(j*4),z:(real?.48:.015)*Math.sin(j)};
}
const dates=['1900-01-01T00:00:00Z','2000-01-01T12:00:00Z','2027-08-02T10:06:38Z','2100-12-31T23:59:00Z'];
const cameras=[
  {W:1280,H:800,zoom:1,yaw:1.15,pitch:.68,flat:false},
  {W:390,H:844,zoom:.4,yaw:-2.1,pitch:-1.57,flat:false},
  {W:844,H:390,zoom:50000,yaw:3.7,pitch:1.57,flat:false},
  {W:844,H:390,zoom:2.1,yaw:.21,pitch:-.95,flat:true},
];
if (diagnose) {
  for(const idx of [0,3,5,9,10,11,14]) {
    const s={...cameras[0],real:true,date:dates[2],idx,en:false};
    s.R=Math.min(s.W*.36,s.H*.48);s.X=s.W/2;s.Y=s.H/2;
    const got=capture(s),f=got.loc[idx],sun=oracle(s,subScale(got.loc[0],f,1/32));
    let wrong=0,maxError=0;
    for(let j=0;j<2400;j++) {
      const expected=oracle(s,subScale(beltVector(j,true),f,1/32));
      const d=Math.hypot(got.beltCalls[j][0]-expected[0],got.beltCalls[j][1]-expected[1]);
      if(d>epsilon)wrong++;
      maxError=Math.max(d,maxError);
    }
    console.log(JSON.stringify({idx,total:got.beltCalls.length,wrong,maxError,sun}));
  }
  process.exit(0);
}
let scenes=0,particles=0,orbits=0,visibleBodies=0,maxBeltError=0;
const diameter=[1391400,4879,12104,12742,6779,139820,116460,50724,49244,2377,3475,3643,3122,5268,4821];
const adjustedRadius=[.092,.016,.023,.027,.02,.063,.05,.035,.034,.012,.009,.01,.01,.012,.01];
for(const real of [true,false]) for(const date of dates) for(const idx of Array.from({length:15},(_,i)=>i)) for(const camera of cameras) {
  const s={...camera,real,date,idx,en:scenes%2===1};
  s.R=Math.min(s.W*.36,s.H*.48);s.X=s.W/2;s.Y=s.H/2;
  const got=capture(s),f=got.loc[real?idx:0];
  const vectorToScreen=(v,i)=>oracle(s,subScale(v,f,real||!i?1/32:adjusted[i]/ranges[i]));
  const sun=vectorToScreen(got.loc[0],0);
  assert.equal(got.beltCalls.length,2400);
  const sum=[[0,0],[0,0]],expectedSum=[[0,0],[0,0]];
  for(let j=0;j<2400;j++) {
    const v=beltVector(j,real),zero={x:0,y:0,z:0};
    const relative=oracle(s,subScale(v,zero,real?1/32:1));
    const expected=[relative[0]+sun[0]-s.X,relative[1]+sun[1]-s.Y];
    const actual=got.beltCalls[j];
    maxBeltError=Math.max(maxBeltError,Math.hypot(actual[0]-expected[0],actual[1]-expected[1]));
    xy(actual,expected,`belt point ${j}, target=${idx}, real=${real}, date=${date}, zoom=${s.zoom}, flat=${s.flat}`);
    assert.equal(actual[2],.7);assert.equal(actual[3],'#d7caba66');
    for(let k=0;k<2;k++){sum[j%2][k]+=actual[k]-sun[k];expectedSum[j%2][k]+=relative[k]-[s.X,s.Y][k];}
    particles++;
  }
  for(let b=0;b<2;b++)xy(sum[b].map(v=>v/1200),expectedSum[b].map(v=>v/1200),'belt mean offset from projected Sun');
  // An orbit passes through the body, and all 181 actual points use the
  // same focus/rotation/scale. Inspect real orbit draw calls, incl. colour.
  assert.equal(got.orbitCalls.length,9);
  for(let i=1;i<10;i++) {
    assert.equal(got.orbitCalls[i-1].points.length,181);
    assert.equal(got.orbitCalls[i-1].color,i===idx?'#75ebd6aa':'#adc3ef45');
    for(let j=0;j<181;j++) {
      xy(got.orbitCalls[i-1].points[j],vectorToScreen(got.rings[i-1][j],i),`orbit ${i}/${j}`);orbits++;
    }
    xy(got.orbitCalls[i-1].points[0],vectorToScreen(got.loc[i],i),'orbit current point');
  }
  const points=got.loc.slice(0,10).map(vectorToScreen);
  for(let i=10;i<15;i++) {
    const p=i===10?3:5;
    const k=i===10?.00257:[.00282,.00449,.00716,.01259][i-11];
    const scale=(i===10?.08:.105+.04*(i-11))/k;
    const relative=oracle(s,subScale(got.loc[i],got.loc[p],scale));
    points.push(real?vectorToScreen(got.loc[i],i):[points[p][0]+relative[0]-s.X,points[p][1]+relative[1]-s.Y]);
  }
  const visible=points.filter(([x,y],i)=>{
    if(!real && i>10 && idx!==5 && idx<11)return false;
    const r=real ? (diameter[i]/2/149597870.7/32)*s.zoom*s.R : adjustedRadius[i]*s.R*Math.sqrt(s.zoom);
    return !(x+r*2<0||x-r*2>s.W||y+r*2<0||y-r*2>s.H);
  });
  assert.equal(got.bodyCalls.length,visible.length);
  visible.forEach((p,i)=>{xy(got.bodyCalls[i],p,'visible body');visibleBodies++;});
  if(real)xy(points[idx],[s.X,s.Y],'selected body centred');
  assert.match(got.html,s.en?/Illustrative textures and belts \(including thickness\)/:/Texturas e cinturas ilustrativas \(incluindo a espessura\)/);
  scenes++;
}
console.log(JSON.stringify({scenes,particles,orbits,visibleBodies,checks,maxBeltError}));
