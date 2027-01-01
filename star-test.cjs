const fs = require('fs'), vm = require('vm'), assert = require('node:assert/strict');
const read = (dir) => vm.runInNewContext(fs.readFileSync(dir+'/catalog.js','utf8')+';JSON.stringify([stars,lines,path,iau])');
const [stars,lines,path,iau] = JSON.parse(read(__dirname));
const digest = x => require('node:crypto').createHash('sha256').update(JSON.stringify(x)).digest('hex');
// Invariants of the audited D3 sample and all unrelated catalog arrays.
// Checked against the baseline and pinned D3 source.
assert.equal(digest(stars.map(x=>x.slice(0,3))), '3ee42e5967d7e1f523e044860c82e25e4ad60fd9165fd8c508661c1fadaab3cc');
assert.equal(digest([lines,path,iau]), '50322c712947b58592c202ad3423590f6aa59c0d93b4097a4b188012c92979ce');
assert.equal(digest(stars.map(x=>[...x.slice(0,3),x[4]])), 'f31987fbced2387dac3ffdd0931aa84f136320d3064d9dbf48cab196ec46e27b');

const baseline = process.argv[2];
if (baseline) {
  const [before,oldLines,oldPath,oldIAU] = JSON.parse(read(baseline));
  assert.deepEqual(stars.map(x=>x.slice(0,3)),before.map(x=>x.slice(0,3)));
  assert.deepEqual([lines,path,iau],[oldLines,oldPath,oldIAU]);
  const labels = new Map();
  before.forEach(x=>labels.set(x[3],(labels.get(x[3])||0)+1));
  assert.equal([...labels.values()].filter(n=>n>1).length,16);
}
assert.equal(stars.length,1627);
assert.equal(new Set(stars.map(x=>x[4])).size,1627);
assert.equal(new Set(stars.map(x=>x[3])).size,1627);
assert(stars.every(x=>Number.isInteger(x[4]) && x[4]>0 && x[0]>=-180 && x[0]<=180 && x[1]>=-90 && x[1]<=90 && x[2]<=5 && typeof x[3]==='string' && Array.isArray(x[5])&&Array.isArray(x[6])));
const byHIP=new Map(stars.map(x=>[x[4],x]));
// Independent position/name tuples from IAU-CSN 2022-04-04; D3 positions stay unchanged.
// Proper-motion/rounding differences in the two catalogues are not corrections.
const known = [
  [7588,'Achernar',24.428523,-57.236753],
  [60718,'Acrux',186.649563,-63.099093],
  [75411,'Alkalurops',231.122618,37.377169],
  [26311,'Alnilam',84.053389,-1.201919],
  [677,'Alpheratz',2.096916,29.090431],
  [83608,'Alrakis',256.333807,54.470078],
  [9487,'Alrescha',30.511772,2.763735],
  [42913,'Alsephina',131.175944,-54.708819],
  [69673,'Arcturus',213.915300,19.182409],
  [27989,'Betelgeuse',88.792939,7.407064],
  [30438,'Canopus',95.987958,-52.695661],
  [116727,'Errai',354.836655,77.632313],
  [72105,'Izar',221.246763,27.074207],
  [14135,'Menkar',45.569885,4.089737],
  [65378,'Mizar',200.981429,54.925362],
  [33856,'Nganurganity',105.429782,-27.934830],
  [11767,'Polaris',37.954561,89.264109],
  [84345,'Rasalgethi',258.661910,14.390333],
  [24436,'Rigel',78.634467,-8.201638],
  [71683,'Rigil Kentaurus',219.902066,-60.833975],
  [32349,'Sirius',101.287155,-16.716116],
  [40167,'Tegmine',123.053168,17.647801],
  [71681,'Toliman',219.896096,-60.837528],
  [91262,'Vega',279.234735,38.783689],
];
for (const [hip,name,ra,dec] of known) {
  const x=byHIP.get(hip);
  assert.equal(x[3],name);
  assert(Math.abs((x[0]-ra+540)%360-180)<.001, name+' RA');
  assert(Math.abs(x[1]-dec)<.001,name+' Dec');
}
assert.deepEqual(byHIP.get(13954).slice(0,5),[44.9288,8.9074,4.71,'HIP 13954',13954]);
assert.deepEqual(byHIP.get(14135).slice(0,5),[45.5699,4.0897,2.54,'Menkar',14135]);
assert.equal(byHIP.get(13954)[7],'Menkar');
assert.equal(byHIP.get(72105)[6].map(x=>x[0]).join(','),'Izar,Pulcherrima');
assert.equal(byHIP.get(72105)[6][0][1],'ε Boo A');
assert.equal(byHIP.get(72105)[6][1][1],'ε Boo B');
assert.equal(byHIP.get(4436)[3],'HIP 4436');
assert.equal(byHIP.get(3031)[3],'HIP 3031');
assert.equal(byHIP.get(68002)[3],'Leepwal');
assert.equal(byHIP.get(26176)[3],'Mrigashira');
assert.equal(byHIP.get(301)[3],'Hydor');
assert.equal(byHIP.get(112961)[3],'Shatabhisha');
console.log('COS-02:',stars.length,'unique HIP;',known.length,'independent IAU identity/coordinate references; targeted regressions passed');
