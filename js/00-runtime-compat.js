/* Compatibility for older Android System WebView. */
(function(g){
 if(!Object.hasOwn)Object.hasOwn=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
 if(!Array.prototype.at)Object.defineProperty(Array.prototype,'at',{value:function(i){i=Math.trunc(i)||0;if(i<0)i+=this.length;return this[i]},configurable:true,writable:true});
 if(!g.structuredClone)g.structuredClone=function clone(value,seen=new Map()){
  if(value===null||typeof value!=='object')return value;
  if(seen.has(value))return seen.get(value);
  if(value instanceof Blob)return value.slice(0,value.size,value.type);
  if(value instanceof Date)return new Date(value);
  if(value instanceof ArrayBuffer)return value.slice(0);
  const out=Array.isArray(value)?[]:{};
  seen.set(value,out);
  for(const k of Object.keys(value))Object.defineProperty(out,k,{value:clone(value[k],seen),enumerable:true,writable:true,configurable:true});
  return out;
 };
 if(g.crypto&&!g.crypto.randomUUID)g.crypto.randomUUID=()=>{const b=g.crypto.getRandomValues(new Uint8Array(16));b[6]=(b[6]&15)|64;b[8]=(b[8]&63)|128;const h=Array.from(b,x=>x.toString(16).padStart(2,'0')).join('');return [h.slice(0,8),h.slice(8,12),h.slice(12,16),h.slice(16,20),h.slice(20)].join('-')};
})(globalThis);
