'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs/promises'),os=require('node:os'),path=require('node:path');
const M=require('../lib/migration'),P=require('../lib/protocol'),B=require('./bot-fixture');
async function fixture(fn){
 const dir=await fs.mkdtemp(path.join(process.cwd(),'.migration-test-'));
 try{
  const secret='test-system-secret',src=path.join(dir,'geocheck.0'),dest=path.join(dir,'iodaho.0');
  await fs.mkdir(src);await fs.mkdir(dest);
  const old=P.issue('Example',B.household({},12345));old.phase='approved';old.telegramId=old.senderId;old.status='HOME';old.source='GPS';old.lastSeen=Date.now();old.history=[{ts:old.lastSeen,status:'HOME'}];old.avatar='test-profile';delete old.household;old.invite='';
  const data={offset:55,records:[old]},file=path.join(src,'residents.enc'),target=path.join(dest,'residents.enc');
  await fs.writeFile(file,M.encode(data,M.key(secret,'geocheck.0','GeoCheck')));
  const adapter={namespace:'iodaho.0',config:{token:'12345:example-test-token'},getForeignObjectAsync:async id=>id==='system.adapter.geocheck.0'?{common:{enabled:false,host:'host'},native:{token:'encrypted-test'}}:{common:{host:'host'}},getForeignStateAsync:async()=>({val:false}),decrypt:()=> '12345:example-test-token'};
  const migrate=()=>M.migrate(adapter,secret,target,n=>path.join(dir,n));
  await fn({adapter,data,file,target,migrate,secret});
 }finally{await fs.rm(dir,{recursive:true,force:true});}
}
test('migration copies authenticated encrypted residents, history, image, registration and offset; retains source',()=>fixture(async({data,file,target,migrate,secret})=>{
 const original=await fs.readFile(file);assert.deepEqual(await migrate(),data);
 const bytes=await fs.readFile(target);
 assert.deepEqual(M.decode(bytes,M.key(secret,'iodaho.0')),data);
 assert.throws(()=>M.decode(bytes,M.key(secret,'geocheck.0','GeoCheck')));
 assert.deepEqual(await fs.readFile(file),original);
 await assert.rejects(migrate(),/EEXIST/);assert.deepEqual(await fs.readFile(target),bytes);
 assert.equal((await fs.stat(target)).mode&0o777,0o600);
}));
test('migration rejects active source and wrong token without creating target',()=>fixture(async({adapter,target,migrate})=>{
 adapter.getForeignStateAsync=async()=>({val:true});
 await assert.rejects(migrate(),/gestoppter/);await assert.rejects(fs.stat(target),/ENOENT/);
 adapter.getForeignStateAsync=async()=>({val:false});adapter.config.token='999:wrong-token';
 await assert.rejects(migrate(),/Empfangsbot-Token/);await assert.rejects(fs.stat(target),/ENOENT/);
}));
test('migration rejects damaged encrypted database and retains old file',()=>fixture(async({file,target,migrate})=>{
 const damage=Buffer.from('bad-data');await fs.writeFile(file,damage);await assert.rejects(migrate(),/entschlüsselt/);
 await assert.rejects(fs.stat(target),/ENOENT/);assert.deepEqual(await fs.readFile(file),damage);
}));

test('adapter startup imports once and publishes approved residents without new registration',()=>fixture(async({adapter,data,file,target,secret})=>{
 const Module=require('node:module'),original=Module._load,dir=path.dirname(path.dirname(target));
 let factory;
 try{
  Module._load=function(name,...args){
   if(name==='@iobroker/adapter-core')return {Adapter:class{on(){}},getAbsoluteInstanceDataDir:a=>path.join(dir,typeof a==='string'?a:a.namespace)};
   return original.call(this,name,...args);
  };
  factory=require('../main');
 }finally{Module._load=original;}
 const a=factory();Object.assign(a,adapter);a.config={...adapter.config,timeout:900,migrateGeoCheck:true};a.geoClosing=true;
 const oldGet=a.getForeignObjectAsync;
 a.getForeignObjectAsync=async id=>id==='system.config'?{native:{secret}}:oldGet(id);
 const published=[];a.setStateAsync=async()=>{};a.setObjectNotExistsAsync=async()=>{};a.publish=async resident=>published.push(resident.person);
 a.log={info(){},warn(){},error(){}};
 const originalFile=await fs.readFile(file);await a.start();
 assert.equal(a.offset,data.offset);assert.equal(a.records.get('Example').phase,'approved');assert.equal(a.records.get('Example').key,data.records[0].key);
 assert.ok(published.includes('Example'));assert.deepEqual(await fs.readFile(file),originalFile);
 const saved=await fs.readFile(target);await a.start();assert.deepEqual(await fs.readFile(target),saved);
}));

test('explicit migration accepts a manually entered valid token when old protectedNative is hidden',()=>fixture(async({adapter,target,migrate,data,secret})=>{
 adapter.getForeignObjectAsync=async()=>({common:{enabled:false,host:'host'},native:{}});
 adapter.log={info(){}};
 assert.deepEqual(await migrate(),data);
 assert.deepEqual(M.decode(await fs.readFile(target),M.key(secret,'iodaho.0')),data);
}));
