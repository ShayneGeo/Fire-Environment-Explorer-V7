const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const nodes={};const ctx=vm.createContext({console,document:{readyState:'loading',addEventListener(){},getElementById(id){return nodes[id]||null}},window:{}});
for(const f of ['app.js','vgov3_base.js','vgov3_pdf.js','vgov3.js','vgov32.js','fee6.js','surface-weather.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,'../docs',f),'utf8'),ctx,{filename:f});
const run=s=>vm.runInContext(s,ctx),get=s=>JSON.parse(JSON.stringify(run(s)));
(async()=>{
run(`results={analysisDate:'2020-11-30',climoStart:2005,climoEnd:2019,selected:[{id:'20503',name:'A'}],fuel:'Y',daily:[],surfaceMonths:{}};activeTab='overview';const requested=[];fetchCsv=async(kind,ids,fuel,month)=>{requested.push(month);return Array.from({length:24},(_,i)=>({StationID:'20503',ObservationTime:month+'T'+String(i).padStart(2,'0')+':00:00Z',ObservationType:'O','Temperature(F)':68+i,'RelativeHumidity(%)':50,'WindSpeed(mph)':10}));};processResults=()=>{};`);
assert.deepEqual(get("feeSurfaceRange(results,'2020-08','2020-11')"),['2020-08-01','2020-09-01','2020-10-01','2020-11-01']);
assert.deepEqual(get("feeSurfaceRange(results,'2020-08','2020-12')"),[]);
assert.deepEqual(get("feeSurfaceRange(results,'2020-00','2020-11')"),[]);
await run("Promise.all([feeLoadSurface(results,'2020-11','2020-11',true),feeLoadSurface(results,'2020-08','2020-11')])");
assert.deepEqual(get('requested'),['2020-11-01','2020-08-01','2020-09-01','2020-10-01']);
assert.deepEqual(get('feeSurfaceSelection(results)'),{start:'2020-08',end:'2020-11',display:'all',reference:'historical'});
assert.equal(run('Object.keys(results.surfaceMonths).length'),4);
run("const period=feeSurfaceSeries(results,feeSurfaceRange(results,'2020-08','2020-11'));const reference=feeSurfaceReference(results,feeSurfaceSelection(results),period);const traces=feeSurfaceTraces(period,reference);");
assert.equal(run('period.length'),(31+30+31+30)*24);assert.equal(run('new Set(period.map(h=>h.time)).size'),run('period.length'));assert.equal(run('period.filter(h=>Number.isFinite(h.VPD)).length'),96);assert.equal(run('reference.distributions.HDWI.length'),0);assert.equal(run('traces[1].yaxis'),undefined);assert.equal(run('traces[0].y.every(x=>x===null)'),true);
assert.deepEqual(get('[null,0,60,60.1,80,80.1,90,90.1,97,97.1,100].map(feeSurfaceClass)'),['Unranked','Low','Low','Moderate','Moderate','High','High','Very High','Very High','Severe','Severe']);
run("results.surfaceMonths['2019-08-01']={hourly:[{time:'2019-08-01T00:00:00Z',VPD:2,HDWI:20}],daily:[]};feeSurfaceSelection(results).reference='historical';");assert.deepEqual(get('feeSurfaceReference(results,feeSurfaceSelection(results),period).distributions'),{VPD:[2],HDWI:[20]});
assert.deepEqual(get("FEE_GROWTH_OVERLAYS.filter(k=>/VPD|HDWI/.test(k))"),['VPD','HDWI','VPDmax','HDWImax']);
run("activeIncident={feeGrowthIndex:'HDWIlegacy',acres:[{date:'2020-08-01',acres:10},{date:'2020-11-30',acres:100}]};");assert.equal(run('feeGrowthOverlayKey()'),'HDWI');assert.equal(run('feeGrowthSurfaceSeries(results,vg2GrowthPairs()).length'),122);assert.equal(run('feeGrowthSurfaceSeries(results,vg2GrowthPairs()).filter(d=>Number.isFinite(d.HDWImax)).length'),4);
// Inspect generated controls and redraw without resetting historical months.
nodes.tabContent={insertAdjacentHTML(where,html){this.html=html;}};for(const id of ['feeSurfaceStart','feeSurfaceEnd','feeSurfaceLoad','feeSurfaceStatus','feeSurfaceMonth','feeSurfaceReference','feeSurfaceReferenceNote','feeSurfaceExport','feeSurfaceChart'])nodes[id]={value:'',innerHTML:'',textContent:''};
run('vg2Plot=()=>{};vg2RefreshPdfButtons=()=>{};feeSurfaceControls()');assert.match(nodes.tabContent.html,/value="2020-08"/);assert.match(nodes.tabContent.html,/value="2020-11"/);assert.equal(nodes.feeSurfaceMonth.value,'all');assert.match(nodes.feeSurfaceMonth.innerHTML,/2020-08/);
run("feeSurfaceSelection(results).display='2020-09';feeSurfaceControls()");assert.equal(nodes.feeSurfaceMonth.value,'2020-09');
console.log('V6 historical range, auto-load queue, month boundaries, missing hours, independent percentile references, growth maxima and control redraw passed.');
})().catch(e=>{console.error(e);process.exit(1)});
