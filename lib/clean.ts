// Preserve encoded image data. Replace movie metadata with equal-size free
// boxes, keeping every media offset valid, even for fast-start movies.
export function inspect(buffer:ArrayBuffer,video:boolean){
 const bytes=new Uint8Array(buffer),view=new DataView(buffer),size=bytes.length;
 const text=(p:number,n=4)=>String.fromCharCode(...bytes.subarray(p,p+n));
 const u32=(p:number)=>view.getUint32(p);
 function check(ok:boolean){if(!ok)throw Error('format')}
 const blocks:{type:string,start:number,end:number}[]=[];
 function record(type:string,start:number,end:number){check(blocks.length<10000);blocks.push({type,start,end})}
 let webp=false,flags=-1;
 if(video){
  let movie=false,media=false;
  function boxes(p:number,end:number,depth:number){
   check(depth<20);
   while(p+8<=end){
    const key=text(p+4),len=u32(p),head=len===1?16:8;
    const next=len===1?p+Number(view.getBigUint64(p+8)):len?p+len:end;
    check(next>=p+head&&next<=end);
    const data=p+head;
    if(key==='moov')movie=true;
    if(key==='mdat'&&next>data)media=true;
    if(['moov','trak','mdia','minf','stbl','udta','ilst','moof','traf'].includes(key))boxes(data,next,depth+1);
    else if(key==='meta')boxes(data+(text(data+4)==='hdlr'?0:4),next,depth+1);
    else if(key==='uuid'){
     const uuid=Array.from(bytes.slice(data,data+16),n=>n.toString(16).padStart(2,'0')).join('');
     if(uuid==='d8fec3d61b0e483c92975828877ec481'||/c2pa/i.test(text(data+16,64)))record('C2PA',p,next);
     else if(uuid==='be7acfcb97a942e89c71999491e3afac'||/xmp/i.test(text(data+16,128)))record('XMP',p,next);
    }else if(/^(XMP_|XMP |xml |Exif|IPTC|c2pa|jumb)$/i.test(key))record(/xml|xmp/i.test(key)?'XMP':/jumb/i.test(key)?'C2PA':key.toUpperCase(),p,next);
    p=next;
   }
  }
  boxes(0,size,0);check(movie&&media);
 }else if(view.getUint16(0)===0xffd8){
  let p=2,scan=false;
  while(p<size){
   const start=p;check(bytes[p]===255);while(bytes[p]===255)p++;
   const marker=bytes[p++];if(marker===218){scan=true;break}if(marker===217)break;
   const end=p+view.getUint16(p);check(end>=p+2&&end<=size);
   const id=text(p+2,Math.min(64,end-p-2));
   if(marker===225&&/^Exif/.test(id))record('EXIF',start,end);
   if(marker===225&&/xmp|xap/i.test(id))record('XMP',start,end);
   if(marker===235&&/^JP/.test(id))record('C2PA',start,end);
   if(marker===237)record('IPTC',start,end);
   p=end;
  }check(scan);
 }else if(u32(0)===0x89504e47){
  let p=8,done=false;
  while(p+12<=size){
   const end=p+12+u32(p),key=text(p+4);check(end<=size);
   if(key==='IEND'){done=true;break}
   if(key==='caBX')record('C2PA',p,end);
   if(key==='eXIf')record('EXIF',p,end);
   if(['tEXt','iTXt','zTXt'].includes(key)){
    const keyword=text(p+8,Math.min(80,u32(p))).split('\0')[0];
    const type=keyword.match(/xmp|exif|iptc|c2pa/i)?.[0];if(type)record(type.toUpperCase(),p,end);
   }p=end;
  }check(done);
 }else{
  check(text(0)==='RIFF'&&text(8)==='WEBP');webp=true;
  let p=12;
  while(p+8<=size){
   const key=text(p),len=view.getUint32(p+4,true),next=p+8+len+(len%2);check(next<=size);
   if(key==='VP8X')flags=p+8;
   if(['EXIF','XMP ','C2PA','IPTC'].includes(key))record(key.trim(),p,next);
   p=next;
  }check(p===size);
 }
 return {blocks,strip(keep?:(b:{type:string;start:number;end:number})=>boolean){
  const drop=keep?blocks.filter(keep):blocks;
  if(!drop.length)return buffer;
  if(video){const out=bytes.slice();for(const b of drop){const header=u32(b.start)===1?16:8;out.set([102,114,101,101],b.start+4);out.fill(0,b.start+header,b.end)}return out.buffer}
  const out=new Uint8Array(size-drop.reduce((n,b)=>n+b.end-b.start,0));let read=0,write=0;
  for(const b of drop){out.set(bytes.subarray(read,b.start),write);write+=b.start-read;read=b.end}
  out.set(bytes.subarray(read),write);
  if(webp){new DataView(out.buffer).setUint32(4,out.length-8,true);const gone=new Set(drop.map(b=>b.type));if(gone.has('EXIF'))out[flags]&=~8;if(gone.has('XMP'))out[flags]&=~4}
  return out.buffer;
 }};
}
