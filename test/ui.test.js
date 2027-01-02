'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const config=require('../admin/jsonConfig.json');
test('native UI has responsive sizes, correct multiline property and compact resident management without duplicate tab or migration controls',()=>{
 const settings=config.items.settings.items;
 for(const field of ['home','near','far']){assert.equal(settings[field].type,'number');assert.equal(settings[field].xs,12);assert.equal(settings[field].sm,4);assert.equal(settings[field].unit,'m');}
 assert.equal(settings.wifi.minRows,3);assert.equal(settings.wifi.maxRows,6);assert.ok(!('multiline' in settings.wifi));
 assert.ok(!config.items.standardResidents);assert.ok(!('migrateGeoCheck' in settings));
 assert.equal(require('../io-package.json').common.adminUI.config,'json');
});
test('pending approvals and automatic QR only for newly invited resident',async()=>{
 global.HTMLElement=class{};global.customElements={get(){return null;},define(){}};
 const {pendingCount,shouldOpenQr}=await import('../admin/custom/residents-v100.js');
 const row={person:'Test',phase:'invited',expires:2000,revision:'abc'};
 const dialog={kind:'createBot',person:'Test'};
 assert.equal(pendingCount([{phase:'pending'},{phase:'approved'},{phase:'pending'}]),2);
 assert.equal(shouldOpenQr(dialog,row,false,false,'',1000),true);
 assert.equal(shouldOpenQr(dialog,row,false,false,'abc',1000),false);
 assert.equal(shouldOpenQr(dialog,row,true,false,'',1000),false);
 assert.equal(shouldOpenQr(dialog,row,false,true,'',1000),false);
 assert.equal(shouldOpenQr(dialog,row,false,false,'',2000),false);
 assert.equal(shouldOpenQr(dialog,{...row,phase:'pending'},false,false,'',1000),false);
 assert.equal(shouldOpenQr({kind:'createBot',person:'Other'},row,false,false,'',1000),false);
});
test('QR card expiry display and shared layout use known purpose only',async()=>{
 global.HTMLElement=class{};global.customElements={get(){return null;},define(){}};
 const mod=await import('../admin/custom/residents-v100.js');
 assert.equal(mod.remainingQrTime(undefined,1000),null);
 assert.equal(mod.remainingQrTime(61601,1000),'1 min 01 s');
 assert.equal(mod.remainingQrTime(1000,1000),'Abgelaufen');
 const R={createElement:(type,props,...children)=>({type,props,children}),useState:n=>[n,()=>{}],useEffect(){}};
 const card=mod.makeQrCard(R)({src:'data:image/png;base64,AAAA',alt:'Test',title:'Testbewohner',hint:'Mit ioDaho scannen',expires:Date.now()+60000});
 const out=JSON.stringify(card);assert.match(out,/Testbewohner/);assert.match(out,/Mit ioDaho scannen/);assert.match(out,/Gültig noch/);assert.match(out,/#62cba3/);
});
