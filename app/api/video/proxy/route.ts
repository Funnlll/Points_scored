const allowed=["douyinvod.com","byteimg.com","douyinpic.com","ibytedtos.com","snssdk.com"];
export async function GET(request:Request){
  try{
    const raw=new URL(request.url).searchParams.get("url");if(!raw)return new Response("Missing URL",{status:400});
    const target=new URL(raw);if(target.protocol!=="https:"||!allowed.some(suffix=>target.hostname===suffix||target.hostname.endsWith(`.${suffix}`)))return new Response("Unsupported media host",{status:403});
    const range=request.headers.get("range");const upstream=await fetch(target,{headers:{...(range?{Range:range}:{}),"User-Agent":"Mozilla/5.0"},redirect:"follow",signal:AbortSignal.timeout(30000)});
    if(!upstream.ok&&upstream.status!==206)return new Response("Video source unavailable",{status:upstream.status});
    const headers=new Headers({"Content-Type":upstream.headers.get("content-type")||"video/mp4","Cache-Control":"private, max-age=1800","Accept-Ranges":"bytes"});
    for(const name of ["content-length","content-range"])if(upstream.headers.get(name))headers.set(name,upstream.headers.get(name)!);
    return new Response(upstream.body,{status:upstream.status,headers});
  }catch{return new Response("Video proxy failed",{status:502})}
}
