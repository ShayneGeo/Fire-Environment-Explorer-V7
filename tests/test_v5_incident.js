const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.join(__dirname,'../docs'),nodes={};
const c=vm.createContext({console,document:{readyState:'loading',addEventListener(){},getElementById(id){return nodes[id]||(nodes[id]={innerHTML:'',insertAdjacentHTML(){}})}}});
for(const f of ['app.js','vgov3_base.js'])vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),c,{filename:f});
const run=s=>vm.runInContext(s,c);
// Numerical regression based on two cached WEATHER examples, with no raw records distributed.
for(const [inputs,v,h] of [[[15,33,45,78,6,14],.16934972742781712,1.693497274278171],[[21,43,29,61,9,18],.3363030961206714,4.540091797629064]]){
 const a=run(`feeWorkbookWeather(${inputs.join(',')})`);assert.ok(Math.abs(a.VPDmean-v)<1e-12);assert.ok(Math.abs(a.HDWIlegacy-h)<1e-12);
}
assert.equal(run('feeWorkbookWeather(20,40,30,80,null,10).HDWIlegacy'),null);
assert.equal(run('feeWorkbookWeather(20,40,null,80,5,10).VPDmean'),null);
assert.ok(run("!WEATHER_FIELDS.includes('VPDmean')&&!WEATHER_FIELDS.includes('HDWIlegacy')"));
// Reproduce the reported wet-year chart card with 19 historical years and one wettest current year.
run(`const fixture=[];for(let y=2007;y<=2026;y++){for(const date of vg2FullDaySeries(y)){if(y===2026&&date>'2026-11-30')break;fixture.push({date,type:'O',weatherType:'O',Precip:date.endsWith('-01-01')?(y===2026?26.36:14.91):0});}}; results={daily:fixture,analysisDate:'2026-11-30',climoStart:2007,climoEnd:2025};vg2Plot=()=>{};vg2Precipitation()`);
assert.match(nodes.precipContent.innerHTML,/26\.36 in/);assert.match(nodes.precipContent.innerHTML,/14\.91 in/);assert.match(nodes.precipContent.innerHTML,/177%/);assert.match(nodes.precipContent.innerHTML,/Dryness rank · 1=driest<\/span><strong>20 \/ 20/);
run(`fixture.find(d=>d.date==='2026-01-01').Precip=1;vg2Precipitation()`);assert.match(nodes.precipContent.innerHTML,/Dryness rank · 1=driest<\/span><strong>1 \/ 20/);
assert.equal(run('feeDryRank([1,1,3],1)'),1);
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');assert.ok(!/fdop/i.test(html));assert.ok(!fs.readdirSync(root).some(f=>/^fdop/i.test(f)));assert.ok(!/fdopDaily/.test(fs.readFileSync(path.join(root,'browser-data.js'),'utf8')));
for(const m of html.matchAll(/(?:src|href)="([^"?]+)\?[^" ]*"/g))assert.ok(fs.existsSync(path.join(root,m[1])),m[1]);
console.log('V5 workbook calculations, wet/dry chart rank, release assets, and complete lab removal passed.');
