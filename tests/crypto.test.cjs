const {test}=require('node:test');
const assert=require('node:assert/strict');
const CK=require('../crypto.js');
test('AES-GCM roundtrip and wrong password rejection',async()=>{const p='a-long-test-password';const s=await CK.encrypt(CK.bytes('Hello مرحبا'),p,{name:'example.txt'});const r=await CK.decrypt(s,p);assert.equal(CK.dec.decode(r.data),'Hello مرحبا');assert.equal(r.meta.name,'example.txt');await assert.rejects(CK.decrypt(s,'incorrect-password'));const tampered=JSON.parse(s);tampered.header.meta.name='changed';await assert.rejects(CK.decrypt(JSON.stringify(tampered),p));});
test('AES-GCM unique salt and IV',async()=>{const p='a-long-test-password';const a=JSON.parse(await CK.encrypt(CK.bytes('same'),p));const b=JSON.parse(await CK.encrypt(CK.bytes('same'),p));assert.notEqual(a.header.salt,b.header.salt);assert.notEqual(a.header.iv,b.header.iv);assert.notEqual(a.ciphertext,b.ciphertext)});
test('RFC 6238 SHA-1 TOTP vector',async()=>{assert.equal(await CK.totp('GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ',59000,8),'94287082')});
test('random password includes chosen sets',()=>{for(let i=0;i<20;i++){const p=CK.password(24,['abc','XYZ','012','!@#']);assert.equal(p.length,24);for(const r of [/[abc]/,/[XYZ]/,/[012]/,/[!@#]/])assert.match(p,r)}});
test('Unicode base64 and SHA-256',async()=>{assert.equal(CK.dec.decode(CK.unb64(CK.b64(CK.bytes('أهلاً')))),'أهلاً');assert.equal(CK.hex(await crypto.subtle.digest('SHA-256',CK.bytes('abc'))),'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad')});
