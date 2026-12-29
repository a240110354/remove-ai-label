import mode from '../lib/shipsite-measure-mode.js';
const limits=new Map();
function limited(req,contact){
  const key=String(contact)+(req.headers.get('cf-connecting-ip')||'local');
  const minute=Math.floor(Date.now()/60000);
  const current=limits.get(key);
  if(current?.minute===minute)return ++current.count>(contact?8:180);
  if(limits.size>20000)limits.clear();
  limits.set(key,{minute,count:1});return false;
}
export async function inbox(request,env){
  const url=new URL(request.url), contact=url.pathname==='/api/contact'||url.pathname==='/api/_site/contact';
  if(!contact && url.pathname!=='/api/_site/events')return null;
  const fail=status=>Response.json({ok:false},{status});
  if(request.method!=='POST')return fail(405);
  const origin=request.headers.get('origin');
  if(origin && origin!==url.origin)return fail(403);
  if(limited(request,contact))return fail(429);
  const text=await request.text();if(contact ? new TextEncoder().encode(text).length>65536 : text.length>12000)return fail(413);
  let body;try{body=JSON.parse(text)}catch{return fail(400)}
  if(!body || typeof body!=='object')return fail(400);
  const id=crypto.randomUUID().replaceAll('-','').slice(0,16),now=new Date().toISOString();
  let statement;
  if(contact){
    const {name=''}=body;
    const email=typeof body.email==='string'?body.email.trim():'';
    const message=typeof body.message==='string'?body.message.trim().replace(/\s+/g,' '):'';
    if(email.length>254||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||message.length<10||message.length>5000||typeof name!=='string'||name.length>120)return fail(400);
    if(!env.DB)return fail(503);
    statement=env.DB.prepare('INSERT INTO shipsite_contact_messages(id,path,payload,created_at) VALUES (?,?,?,?)').bind('msg_'+id,'/contact/',JSON.stringify({email,message,name}),now);
  }else{
    const {name,path}=body;
    if(typeof name!=='string'||! /^[a-z][a-z0-9_]{1,39}$/.test(name)||['purchase','refund','paid_task','checkout_started','checkout_completed','checkout_expired','payment_failed','checkout_error'].includes(name)||typeof path!=='string'||!/^\/[\w/-]{0,200}$/.test(path))return fail(400);
    const sid=mode==='session'&&typeof body.sid==='string'&&/^[\w-]{1,96}$/.test(body.sid)?body.sid:'';
    const props={};
    for(const [key,value] of Object.entries(body.props||{})){
      if(!/^(site_version_id|probe|retry|tool|operation|capability|format|reason|error|duration|plan|product|offer|moment|variant|experiment|where|utm_source|utm_medium|utm_campaign|utm_content)$/.test(key)&&!(sid&&key==='attempt_id'))continue;
      if(['number','boolean'].includes(typeof value)||typeof value==='string'&&/^[\w .:/-]{1,120}$/.test(value))props[key]=value;
    }
    if(request.headers.has('x-shipsite-qa-visit')||request.headers.get('x-shipsite-probe')==='1')props.probe=1;
    if(!env.DB)return fail(503);
    statement=env.DB.prepare('INSERT INTO shipsite_events(id,name,path,props,occurred_at,sid) VALUES (?,?,?,?,?,?)').bind('evt_'+id,name,path,JSON.stringify(props),now,sid);
  }
  try{
    const result=await statement.run();
    if(!result.success || result.meta?.changes!==1)return fail(503);
    return Response.json({ok:true});
  }catch{return fail(503)}
}
