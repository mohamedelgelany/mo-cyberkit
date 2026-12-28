/* Local cryptographic primitives; no networking. */
'use strict';
const CK = (() => {
 const enc = new TextEncoder(), dec = new TextDecoder();
 const bytes = v => enc.encode(v);
 const hex = b => Array.from(new Uint8Array(b), x=>x.toString(16).padStart(2,'0')).join('');
 const b64 = b => {const u=new Uint8Array(b);let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));return btoa(s)};
 const unb64 = s => Uint8Array.from(atob(s),c=>c.charCodeAt(0));
 const random = n => crypto.getRandomValues(new Uint8Array(n));
 const ITER=600000;
 async function key(password,salt){const base=await crypto.subtle.importKey('raw',bytes(password),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:ITER,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
 async function encrypt(data,password,meta={}){if(password.length<12)throw Error('Use at least 12 characters');const salt=random(16),iv=random(12);const header={v:1,kdf:'PBKDF2-SHA256',iterations:ITER,salt:b64(salt),iv:b64(iv),meta};const aad=bytes(JSON.stringify(header));const ciphertext=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:aad},await key(password,salt),data);return JSON.stringify({header,ciphertext:b64(ciphertext)})}
 async function decrypt(payload,password){const {header:h,ciphertext:c}=JSON.parse(payload);if(h.v!==1||h.kdf!=='PBKDF2-SHA256'||h.iterations!==ITER)throw Error('Unsupported format');const salt=unb64(h.salt),iv=unb64(h.iv);if(salt.length!==16||iv.length!==12)throw Error('Invalid header');const data=await crypto.subtle.decrypt({name:'AES-GCM',iv,additionalData:bytes(JSON.stringify(h))},await key(password,salt),unb64(c));return {data,meta:h.meta}}
 function password(n,sets){if(!sets.length||n<sets.length||n>128)throw Error('Invalid length or character selection');const rand=max=>{const limit=256-(256%max);let r;do{r=random(1)[0]}while(r>=limit);return r%max};const pool=sets.join('');const chars=sets.map(s=>s[rand(s.length)]);while(chars.length<n)chars.push(pool[rand(pool.length)]);for(let i=chars.length-1;i>0;i--){const j=rand(i+1);[chars[i],chars[j]]=[chars[j],chars[i]]}return chars.join('')}
 function base32(s){const abc='ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';s=s.toUpperCase().replace(/[\s-]/g,'').replace(/=+$/,'');if(!s||!/^[A-Z2-7]+$/.test(s))throw Error('Invalid Base32 secret');let val=0,bits=0;const out=[];for(const c of s){val=(val<<5)|abc.indexOf(c);bits+=5;if(bits>=8){bits-=8;out.push((val>>bits)&255)}}if(!out.length)throw Error('Invalid secret');return new Uint8Array(out)}
 async function totp(secret,time=Date.now(),digits=6){const counter=Math.floor(time/30000);const message=new Uint8Array(8);new DataView(message.buffer).setBigUint64(0,BigInt(counter));const k=await crypto.subtle.importKey('raw',base32(secret),{name:'HMAC',hash:'SHA-1'},false,['sign']);const mac=new Uint8Array(await crypto.subtle.sign('HMAC',k,message));const o=mac[mac.length-1]&15;const num=new DataView(mac.buffer).getUint32(o)&0x7fffffff;return String(num%10**digits).padStart(digits,'0')}
 return {bytes,dec,hex,b64,unb64,encrypt,decrypt,password,totp};
})();
if(typeof module!=='undefined')module.exports=CK;
