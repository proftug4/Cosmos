const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM || '/usr/bin/chromium',args:['--no-sandbox']});
 try {
  const page=await browser.newPage({viewport:{width:1280,height:800},serviceWorkers:'block'});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(process.argv[2]||'http://127.0.0.1:8125/');
  await page.locator('nav button').nth(1).click();
  const query=page.locator('#sky-star-query'), results=page.locator('#sky-star-results'), data=page.locator('#data');
  await query.fill('Menkar');
  assert.deepEqual(await results.locator('option').evaluateAll(xs=>xs.map(x=>x.value)),['','14135','13954']);
  assert.match(await results.locator('option[value="13954"]').textContent(), /não validado/);
  await results.selectOption('14135');
  assert.match(await data.innerText(), /Menkar · HIP 14135/);
  assert.match(await data.innerText(), /45\.5699°/);
  assert.match(await data.innerText(), /4\.0897°/);
  assert.match(await data.innerText(), /2\.54/);
  assert(!(await data.innerText()).includes('Nasce'));
  const first=await page.evaluate(()=>({picked,expected:A.HorizonFromVector(A.RotateVector(A.Rotation_EQJ_HOR(t,obs()),A.VectorFromSphere(new A.Spherical(4.0897,45.5699,1),t)),"normal")}));
  assert.equal(first.picked.hip,14135);
  assert.match(await data.innerText(),new RegExp(first.expected.lat.toFixed(2).replace('.','\\.')+'°'));
  assert.match(await data.innerText(),new RegExp(first.expected.lon.toFixed(2).replace('.','\\.')+'°'));
  // Same previous body (Sun) can be selected directly after a star.
  assert.equal(await page.locator('aside select').nth(1).inputValue(),'');
  await page.locator('aside select').nth(1).selectOption('0');
  assert.match(await data.innerText(),/Nasce/);
  assert.equal(await query.inputValue(),'');
  assert.deepEqual(await results.locator('option').evaluateAll(xs=>xs.map(x=>x.value)),['']);
  await query.fill('Menkar');
  await results.selectOption('13954');
  assert.match(await data.innerText(),/HIP 13954/);
  assert.match(await data.innerText(),/44\.9288°/);
  assert.match(await data.innerText(),/8\.9074°/);
  assert.match(await data.innerText(),/4\.71/);
  await query.fill('alpha cet'); assert.equal(await results.locator('option').nth(1).getAttribute('value'),'14135');
  await query.fill('HD 18604'); assert.equal(await results.locator('option').nth(1).getAttribute('value'),'13954');
  await query.fill('Pulcherrima'); await results.selectOption('72105');
  assert.match(await data.innerText(),/Pulcherrima/);
  assert.match(await data.innerText(),/ε Boo B/);
  await page.locator('#lang').click();
  assert.match(await data.innerText(),/IAU name\(s\) and component/);
  assert.match(await data.innerText(),/Pulcherrima/);
  await query.fill('HIP 13954'); await results.selectOption('13954');
  assert.match(await data.innerText(),/Former D3 label/);
  // Find a deterministic time when both stars are visible, with no other hit nearer.
  const visible=await page.evaluate(()=>{
    t=new Date('2027-01-01T21:00:00Z'); draw();
    for(let j=0;j<24;j++){
      t=new Date(Date.UTC(2027,0,1,j)); draw();
      const pair=[14135,13954].map(hip=>hits.find(h=>h[3]?.hip===hip));
      if(pair.every(Boolean)) return pair.map(h=>h.slice(0,2));
    }
    return null;
  });
  assert(visible);
  const box=await page.locator('#view').boundingBox();
  for(let j=0;j<2;j++){
    await page.mouse.click(box.x+visible[j][0],box.y+visible[j][1]);
    assert.equal(await page.evaluate(()=>picked.hip),[14135,13954][j]);
  }
  let below=await page.evaluate(()=>{
    for(let j=0;j<24;j++){t=new Date(Date.UTC(2027,0,1,j));draw();if(!hits.some(h=>h[3]?.hip===13954))return true}
  });
  assert(below);
  await query.fill('HIP 13954'); await results.selectOption('13954');
  assert.match(await data.innerText(),/Below the horizon/);
  await page.locator('aside select').nth(1).selectOption('1');
  assert.match(await data.innerText(),/Rise/);
  assert(!(await data.innerText()).includes('HIP 13954'));
  // A constellation click shows no inherited solar-system alt/az/rise/set.
  const con=await page.evaluate(()=>{draw();return hits.filter(h=>h[3]?.kind==='constellation').find(h=>hits.every(o=>o===h||Math.hypot(o[0]-h[0],o[1]-h[1])>1))?.slice(0,2)});
  assert(con);
  await page.mouse.click(box.x+con[0],box.y+con[1]);
  assert.match(await data.innerText(),/Constellation/);
  assert(!(await data.innerText()).includes('Rise'));
  assert.equal(await query.inputValue(),'');
  assert.equal(await page.locator('aside select').nth(1).inputValue(),'');
  await page.locator('aside select').nth(1).selectOption('1');
  assert.match(await data.innerText(),/Rise/);
  for (const [width,height] of [[320,640],[390,844],[844,390],[1280,800]]) {
    await page.setViewportSize({width,height});
    await query.fill('Pulcherrima'); await results.selectOption('72105');
    assert.match(await data.innerText(),/Pulcherrima/);
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    await page.locator('aside select').nth(1).selectOption('1');
  }
  assert.deepEqual(errors,[]);
  console.log('COS-02 browser: exact official/legacy search, HIP/designation aliases, both sky hits, below horizon, coordinate identity, planet vs constellation, bilingual; OK');
 } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
