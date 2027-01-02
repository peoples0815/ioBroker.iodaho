'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),QR=require('qrcode'),{PNG}=require('pngjs');
const Q=require('../lib/qr'),{parseRelease,createReleaseLookup,API}=require('../lib/app-release');
test('download image is deterministic, contains a logo, and matches permanent link',async()=>{
 const png=await Q.branded(Q.DOWNLOAD,420);
 const stored=PNG.sync.read(fs.readFileSync('admin/iodaho-download.png'));
 const rendered=PNG.sync.read(png);
 assert.equal(stored.width,rendered.width);assert.equal(stored.height,rendered.height);
 assert.deepEqual(stored.data,rendered.data);
 const img=PNG.sync.read(png),matrix=QR.create(Q.DOWNLOAD,{errorCorrectionLevel:'H'}).modules;
 const area=Q.logoArea(matrix);assert.ok(area);assert.ok(area.size<=matrix.size*.18);
 assert.ok(img.width===img.height&&img.width>=420);
 for(let y=area.y;y<area.y+area.size;y++)for(let x=area.x;x<area.x+area.size;x++)assert.equal(Boolean(matrix.isReserved(y,x)),false);
 assert.ok(img.data.some((v,i)=>i%4===1&&v===199));
 assert.match(Q.DOWNLOAD,/\/releases\/latest\/download\/ioDaho\.apk$/);
});
const release={tag_name:'iodaho-v0.1.0',published_at:'2026-12-26T12:00:00Z',assets:[{name:'ioDaho.apk',state:'uploaded',size:123}]};
test('only published full releases with the expected APK are marked available',()=>{
 assert.equal(parseRelease(release).state,'available');
 assert.equal(parseRelease({...release,tag_name:'v1.0.0'}).state,'unavailable');
 assert.equal(parseRelease({...release,assets:[]}).state,'missingApk');
 assert.equal(parseRelease({...release,prerelease:true}).state,'unavailable');
 assert.equal(parseRelease({...release,draft:true}).state,'unavailable');
});
test('release info cached one day, shared concurrent request and stale data preserved on temporary failure',async()=>{
 let time=1000000000,calls=0,broken=false;
 const lookup=createReleaseLookup(async(url,options)=>{calls++;assert.equal(url,API);assert.equal(options.redirect,'error');if(broken)throw Error('offline');return {ok:true,status:200,json:async()=>release};},()=>time);
 const [one,two]=await Promise.all([lookup(),lookup()]);assert.equal(one.version,'0.1.0');assert.deepEqual(one,two);assert.equal(calls,1);
 time+=86399999;await lookup();assert.equal(calls,1);
 time++;broken=true;assert.equal((await lookup()).stale,true);assert.equal(calls,2);
 time+=3599999;await lookup();assert.equal(calls,2);
 time++;broken=false;assert.equal((await lookup()).stale,undefined);assert.equal(calls,3);
});
test('native app panel does not add states or configuration fields',()=>{
 const config=require('../admin/jsonConfig.json'),item=config.items.androidApp.items._download;
 assert.equal(item.name,'ioDahoResidents100/Components/AppDownload');
 assert.equal(item.url,config.items.residents.items._cards.url);
 assert.deepEqual(fs.readdirSync('admin/custom'),['residents-v100.js']);
});
test('download panel hides the old download when GitHub is offline',async()=>{
 global.HTMLElement=class{};global.customElements={get(){return null;},define(){}};
 const mod=await import('../admin/custom/residents-v100.js');
 const R={createElement:(type,props,...children)=>({type,props,children}),useEffect(){},useState(initial){return [initial===null?{state:'offline'}:initial,()=>{}];}};
 const component=mod.makeAppDownload(R,{Button:'button',Alert:'alert'}),tree=component({instance:0});
 const output=JSON.stringify(tree);
 assert.doesNotMatch(output,/iodaho-download\.png/);assert.doesNotMatch(output,/\/releases\/latest\/download\/ioDaho\.apk/);
 assert.match(output,/Versionsabfrage nicht verfügbar/);assert.match(output,/keine persönlichen Daten/);
});
