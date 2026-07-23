import { createSession, hashPassword, sessionSetCookie } from "../../../../lib/auth";
import { getPool } from "../../../../lib/db";

const validPhone=(phone:string)=>/^1[3-9]\d{9}$/.test(phone);
export async function POST(request:Request){
  try{
    const {phone,password}=await request.json() as {phone?:string;password?:string};
    const normalized=(phone??"").trim();
    if(!validPhone(normalized))return Response.json({error:"请输入正确的中国大陆手机号"},{status:400});
    if(!password||password.length<8||password.length>72)return Response.json({error:"密码需要 8–72 位"},{status:400});
    const existing=await getPool().query("SELECT 1 FROM app_users WHERE phone=$1",[normalized]);
    if(existing.rowCount)return Response.json({error:"该手机号已经注册，请直接登录"},{status:409});
    const id=crypto.randomUUID(),nickname=`用户${normalized.slice(-4)}`;
    await getPool().query("INSERT INTO app_users(id,phone,password_hash,nickname) VALUES($1,$2,$3,$4)",[id,normalized,await hashPassword(password),nickname]);
    const token=await createSession(id);
    return Response.json({user:{id,phone:normalized,nickname,avatar:null}},{status:201,headers:{"Set-Cookie":sessionSetCookie(token,request.url)}});
  }catch(error){console.error("register failed",error);return Response.json({error:"注册失败，请稍后重试"},{status:500})}
}
