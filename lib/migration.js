'use strict';
// Explicit one-time same-host migration. The old instance stays intact.
// Only the sealed resident database is copied, never exported as plaintext.
const fs=require('node:fs/promises'),path=require('node:path'),crypto=require('node:crypto');
const P=require('./protocol');
function key(secret,namespace,brand='ioDaho'){
 return crypto.createHash('sha256').update(brand+':'+namespace+':'+secret).digest();
}
function decode(bytes,storeKey){
 if(bytes.length<29)throw Error('Ungültiger verschlüsselter Bewohnerbestand.');
 const d=crypto.createDecipheriv('aes-256-gcm',storeKey,bytes.subarray(0,12));
 d.setAuthTag(bytes.subarray(12,28));
 const data=JSON.parse(Buffer.concat([d.update(bytes.subarray(28)),d.final()]));
 if(!Number.isSafeInteger(data.offset)||data.offset<0||!Array.isArray(data.records)||
    data.records.some(r=>!r||!P.validName(r.person))||
    new Set(data.records.map(r=>r.person)).size!==data.records.length)throw Error('Ungültiger Bewohnerbestand.');
 return data;
}
function encode(data,storeKey){
 const iv=crypto.randomBytes(12),c=crypto.createCipheriv('aes-256-gcm',storeKey,iv);
 const payload=Buffer.concat([c.update(JSON.stringify(data)),c.final()]);
 return Buffer.concat([iv,c.getAuthTag(),payload]);
}
async function migrate(adapter,secret,target,sourceDirectory){
 const match=/^iodaho\.(\d+)$/.exec(adapter.namespace);
 if(!match)throw Error('Ungültige Zielinstanz.');
 const source='geocheck.'+match[1];
 const old=await adapter.getForeignObjectAsync('system.adapter.'+source);
 const current=await adapter.getForeignObjectAsync('system.adapter.'+adapter.namespace);
 const alive=await adapter.getForeignStateAsync('system.adapter.'+source+'.alive');
 if(!old||old.common?.enabled!==false||alive?.val!==false||!current?.common?.host||current.common.host!==old.common?.host)
  throw Error('Übernahme nur bei deaktivierter, vollständig gestoppter GeoCheck-Instanz auf demselben Host.');
 // The old instance marks its token protectedNative. ioBroker may hide it
 // from this adapter. In that case the explicit migration checkbox confirms
 // that the administrator has manually entered the same reception token.
 const oldToken=old.native?.token;
 const token=adapter.config.token;
 if(!/^\d+:[A-Za-z0-9_-]+$/.test(token||''))throw Error('Übernahme verweigert: gültigen Empfangsbot-Token eintragen.');
 const hidden=typeof oldToken!=='string'||!oldToken||/^\*+$/.test(oldToken);
 if(!hidden){
  let same=oldToken===token;
  if(!same){try{same=adapter.decrypt(oldToken)===token;}catch{}}
  if(!same)throw Error('Übernahme verweigert: denselben Empfangsbot-Token wie in GeoCheck eintragen.');
 }else{
  adapter.log?.info?.('GeoCheck-Empfangsbot-Token ist geschützt. Der Administrator bestätigt über den Übernahmehaken, dass derselbe Token eingetragen wurde.');
 }
 const sourceFile=path.join(sourceDirectory(source),'residents.enc');
 let bytes;
 try{bytes=await fs.readFile(sourceFile);}catch{throw Error('GeoCheck-Bewohnerdatei nicht gefunden oder nicht lesbar. Backup prüfen.');}
 let data;
 try{data=decode(bytes,key(secret,source,'GeoCheck'));}catch{throw Error('GeoCheck-Bewohnerbestand konnte nicht entschlüsselt werden. Alten Bestand und Systemschlüssel prüfen.');}
 const sealed=encode(data,key(secret,adapter.namespace));
 const temp=target+'.migration-'+crypto.randomBytes(8).toString('hex');
 // Atomic create without overwrite; a failed migration never leaves a half-written destination.
 try{
  await fs.writeFile(temp,sealed,{mode:0o600,flag:'wx'});
  await fs.link(temp,target);
 }finally{await fs.unlink(temp).catch(()=>{});}
 return data;
}
module.exports={key,decode,encode,migrate};
