const extractShareUrl=(text:string)=>text.match(/https?:\/\/(?:v\.)?douyin\.com\/[^\s]+/i)?.[0]?.replace(/[，。！？、；）】》]+$/g,"");
type Candidate={url:string;path:string;score:number};
const mediaHosts=["douyinvod.com","byteimg.com","douyinpic.com","ibytedtos.com","snssdk.com"];
const isMediaHost=(hostname:string)=>mediaHosts.some(suffix=>hostname===suffix||hostname.endsWith(`.${suffix}`));
function collect(value:unknown,path="",result:Candidate[]=[]){
  if(typeof value==="string"&&/^https:\/\//i.test(value)){try{const parsed=new URL(value);if(isMediaHost(parsed.hostname)){let score=0;const key=path.toLowerCase();if(/play|download|video|bit_rate/.test(key))score+=10;if(/cover|avatar|image|music/.test(key))score-=20;if(/\.mp4(?:\?|$)/i.test(value))score+=4;result.push({url:value,path,score})}}catch{}}
  else if(Array.isArray(value))value.forEach((item,index)=>collect(item,`${path}[${index}]`,result));
  else if(value&&typeof value==="object")Object.entries(value as Record<string,unknown>).forEach(([key,item])=>collect(item,path?`${path}.${key}`:key,result));
  return result;
}
function titleFrom(value:unknown,path="",result:Array<{text:string;score:number}>=[]){if(!value||typeof value!=="object")return result;for(const [key,item] of Object.entries(value as Record<string,unknown>)){const next=path?`${path}.${key}`:key;if(typeof item==="string"&&item.trim()&&["desc","title","caption"].includes(key)){let score=key==="desc"?10:4;if(/aweme|detail|item|video/i.test(next))score+=4;if(/music|author|share|commerce/i.test(next))score-=12;result.push({text:item.trim(),score})}else titleFrom(item,next,result)}return result}
export async function POST(request:Request){
  try{
    const {text}=await request.json() as {text?:string};const shareUrl=extractShareUrl(text??"");
    if(!shareUrl)return Response.json({error:"没有识别到有效的抖音分享链接"},{status:400});
    const key=process.env.TIKHUB_API_KEY;if(!key)return Response.json({error:"服务端尚未配置 TIKHUB_API_KEY"},{status:503});
    const endpoint=new URL("https://api.tikhub.io/api/v1/douyin/app/v3/fetch_one_video_by_share_url");endpoint.searchParams.set("share_url",shareUrl);
    const upstream=await fetch(endpoint,{headers:{Authorization:`Bearer ${key}`,Accept:"application/json"},signal:AbortSignal.timeout(45000)});
    const payload=await upstream.json() as Record<string,unknown>;
    if(!upstream.ok||Number(payload.code??200)>=400)throw new Error(typeof payload.message_zh==="string"?payload.message_zh:"TikHub 暂时无法解析该视频");
    const best=collect(payload).sort((a,b)=>b.score-a.score)[0];if(!best)throw new Error("已读取作品信息，但没有找到可播放的视频地址");
    const title=titleFrom(payload).sort((a,b)=>b.score-a.score)[0]?.text||"抖音分享视频";
    return Response.json({title,videoUrl:`/api/video/proxy?url=${encodeURIComponent(best.url)}`});
  }catch(error){return Response.json({error:error instanceof Error?error.message:"解析抖音链接失败"},{status:502})}
}
