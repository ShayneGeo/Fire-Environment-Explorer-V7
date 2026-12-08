/* Synthetic regression for Ben's feedback. No network or browser required. */
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.join(__dirname,'../docs'),nodes={};
function node(){return {value:'',innerHTML:'',classList:{toggle(){},add(){}},addEventListener(e,fn){this[e]=fn},insertAdjacentHTML(){},querySelectorAll(){return[]}};}
const doc={readyState:'loading',addEventListener(){},getElementById(id){return nodes[id]||(nodes[id]=node())}};
const c=vm.createContext({console,document:doc});for(const f of ['app.js','vgov3_base.js'])vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),c,{filename:f});const run=s=>vm.runInContext(s,c);
assert.equal(run('newInc().fuel'),'Y');assert.equal(run("feeParseUSDate('2/29/2024')"),'2024-02-29');assert.equal(run("feeParseUSDate('02/29/2023')"),null);assert.equal(run("feeParseUSDate('04/31/2024')"),null);assert.equal(run("niceDate('2024-12-03')"),'12/03/2024');
assert.equal(run('feeTermConfig().erc'),80);
run(`saveSoon=()=>{};vg2Set('eventErc',70);vg2Set('eventType','rain');`);assert.equal(run('feeTermConfig().erc'),70);assert.equal(run('feeTermConfig().type'),'rain');
run(`appState=JSON.parse(JSON.stringify(appState));`);assert.equal(run('feeTermConfig().erc'),70);assert.equal(run('feeTermConfig().type'),'rain');
run(`results={distributions:{ERC:[10,20,30,40,50]},climo:[],analysisDate:'2024-08-01'};vg2Set('eventType','erc');`);assert.match(run('feeTermLabel(feeTermConfig())'),/70th percentile.*38/);
// Simulate seasonal tab reconstruction and actual change listener.
const tab=doc.getElementById('tabContent');Object.defineProperty(tab,'innerHTML',{set(html){this.html=html;for(const id of ['eventType','eventErc','eventRain','eventCount','eventWindow'])nodes[id]=node();nodes.eventType.value=html.match(/<option value="(erc|rain)" selected>/)[1];nodes.eventErc.value=html.match(/<option value="(\d+)" selected>/)[1];for(const [id,lo,hi] of [['eventRain',.01,10],['eventCount',1,10],['eventWindow',1,60]]){nodes[id].value=html.match(new RegExp('id="'+id+'"[^>]*value="([^"]+)"'))[1];nodes[id].min=lo;nodes[id].max=hi;}},get(){return this.html}});
run(`vg2Plot=(id,traces,layout)=>{globalThis.lastLayout=layout};vg2RefreshPdfButtons=()=>{};disposeCharts=()=>{};tabTerm()`);assert.equal(nodes.eventErc.value,'70');nodes.eventErc.value='60';nodes.eventErc.change();assert.equal(run('feeTermConfig().erc'),60);run('tabTerm()');assert.equal(nodes.eventErc.value,'60');assert.match(run('lastLayout.title.text'),/60th percentile/);
// 3 hits out of 4 eligible years: unconditional 75% is the last hit, not the 75th percentile of hits.
run(`vg2AnnualEvents=()=>[{year:'2020',eligible:true,date:'2020-08-01',n:200},{year:'2021',eligible:true,date:'2021-09-01',n:200},{year:'2022',eligible:true,date:'2022-10-01',n:200},{year:'2023',eligible:true,date:null,n:200}];vg2TermRender()`);assert.match(nodes.termDetails.innerHTML,/<td>75%<\/td><td>10-01<\/td>/);
// Exercise actual map zoom method with a lightweight DOM stub and projected cursor coordinates.
const mapEl={classList:{add(){}},style:{},dataset:{},append(){},addEventListener(e,f){this[e]=f},getBoundingClientRect(){return {left:10,top:20,width:800,height:600}},clientWidth:0,clientHeight:0};
function elem(){return {classList:{add(){}},dataset:{},style:{},children:[{dataset:{basemap:'map'},setAttribute(){}},{dataset:{basemap:'satellite'},setAttribute(){}}],append(){},setAttribute(){}};}
const mapCtx=vm.createContext({document:{getElementById(){return mapEl},createElement:elem,createElementNS:elem},window:{addEventListener(){}},console});vm.runInContext(fs.readFileSync(path.join(root,'mini-map.js'),'utf8'),mapCtx);const map=mapCtx.window.L.map('map');map.draw=()=>{};
function project(lat,lon,z){const t=256*2**z;return [(lon+180)/360*t,(1-Math.asinh(Math.tan(lat*Math.PI/180))/Math.PI)/2*t]};
const anchor={x:150,y:-110},old=project(...map.center,map.zoom),z=map.zoom;map.setZoom(z+1,anchor);const next=project(...map.center,map.zoom);assert.ok(Math.abs(next[0]+anchor.x-2*(old[0]+anchor.x))<1e-8);assert.ok(Math.abs(next[1]+anchor.y-2*(old[1]+anchor.y))<1e-8);map.setZoom(z,anchor);assert.ok(Math.abs(map.center[0]-39)<1e-8&&Math.abs(map.center[1]+107)<1e-8);map.setZoom(z+1);assert.ok(Math.abs(map.center[0]-39)<1e-8);
assert.equal(run('pearson([1,2,3,4],[8,6,4,2])'),-1);
console.log('V4 default fuel, date validation, seasonal persistence, chart criteria, unconditional event date, cursor zoom and negative Pearson r passed.');
// Collapse and reopen the sidebar without mutating incident state or recreating controls.
const classes=new Set(),sidebarButtons={},resizeEvents=[];
for(const id of ['feeSidebarToggle','feeSidebarClose'])sidebarButtons[id]={attrs:{},addEventListener(type,cb){this[type]=cb},setAttribute(k,v){this.attrs[k]=v},focus(){this.focused=true}};
vm.runInNewContext(fs.readFileSync(path.join(root,'sidebar.js'),'utf8'),{document:{querySelector(){return {classList:{toggle(c,on){if(on)classes.add(c);else classes.delete(c)},contains(c){return classes.has(c)}}}},getElementById(id){return sidebarButtons[id]}},requestAnimationFrame(cb){cb()},window:{dispatchEvent(e){resizeEvents.push(e.type)}},Event:class {constructor(type){this.type=type}}});
sidebarButtons.feeSidebarClose.click();assert.ok(classes.has('fee-sidebar-collapsed'));assert.equal(sidebarButtons.feeSidebarToggle.attrs['aria-expanded'],'false');assert.ok(sidebarButtons.feeSidebarToggle.focused);sidebarButtons.feeSidebarToggle.click();assert.ok(!classes.has('fee-sidebar-collapsed'));assert.equal(sidebarButtons.feeSidebarToggle.attrs['aria-expanded'],'true');assert.deepEqual(resizeEvents,['resize','resize']);
console.log('V4 sidebar close, reopen, accessible state and resize passed.');
