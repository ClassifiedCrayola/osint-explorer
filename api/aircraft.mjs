// Vercel server-side ADSB.lol proxy. No API key required for limited usage.
const json=(body,status=200,cache=false)=>new Response(JSON.stringify(body),{status,headers:{'content-type':'application/json; charset=utf-8','cache-control':cache?'public, s-maxage=60, stale-while-revalidate=30':'no-store','access-control-allow-origin':'*'}});
export default {async fetch(request){if(request.method!=='GET')return json({error:'GET only'},405);
 const u=new URL(request.url),lat=Number(u.searchParams.get('lat')),lon=Number(u.searchParams.get('lon')),dist=Number(u.searchParams.get('dist'));
 if(!Number.isFinite(lat)||!Number.isFinite(lon)||lat < -90||lat > 90||lon < -180||lon > 180||dist!==100)return json({error:'Invalid map coordinates or radius'},400);
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),9000);
 try{const endpoint=`https://api.adsb.lol/v2/lat/${lat.toFixed(4)}/lon/${lon.toFixed(4)}/dist/100`;
 const headers={accept:'application/json'};if(process.env.ADSB_LOL_API_KEY)headers['x-api-key']=process.env.ADSB_LOL_API_KEY;
 const response=await fetch(endpoint,{headers,signal:controller.signal});if(!response.ok)return json({error:response.status===429?'Aircraft provider rate limit reached':'Aircraft provider returned HTTP '+response.status},503);
 const data=await response.json();const aircraft=(Array.isArray(data.ac)?data.ac:[]).filter(p=>Number.isFinite(p.lat)&&Number.isFinite(p.lon)).slice(0,1500).map(p=>({lat:p.lat,lon:p.lon,callsign:String(p.flight||'').trim().slice(0,24),registration:String(p.r||'').slice(0,24),hex:String(p.hex||'').slice(0,16),type:String(p.t||'').slice(0,16),altitude:typeof p.alt_baro==='number'||p.alt_baro==='ground'?p.alt_baro:null,speed:Number.isFinite(p.gs)?Math.round(p.gs):null,track:Number.isFinite(p.track)?Math.round(p.track):null,age:Number.isFinite(p.seen_pos)?Math.round(p.seen_pos):null}));
 return json({aircraft,timestamp:new Date(Number(data.now)||Date.now()).toISOString(),source:'ADSB.lol',license:'ODbL 1.0'},200,true);
 }catch{return json({error:'Could not reach aircraft provider'},503)}finally{clearTimeout(timer)}}};
