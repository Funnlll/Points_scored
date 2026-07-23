import { createSession, sessionSetCookie, verifyPassword } from "../../../../lib/auth";
import { getPool } from "../../../../lib/db";

export async function POST(request:Request){
  try{
    const {phone,password}=await request.json() as {phone?:string;password?:string};
    const normalized=(phone??"").trim();
    if(!/^1[3-9]\d{9}$/.test(normalized)||!password)return Response.json({error:"手机号或密码不正确"},{status:401});
    const result=await getPool().query<{id:string;phone:string;nickname:string;avatar:string|null;password_hash:string}>("SELECT id,phone,nickname,avatar,password_hash FROM app_users WHERE phone=$1",[normalized]);
    const user=result.rows[0];
    if(!user||!await verifyPassword(password,user.password_hash))return Response.json({error:"手机号或密码不正确"},{status:401});
    const token=await createSession(user.id);
    const {password_hash:_,...safeUser}=user;
    return Response.json({user:safeUser},{headers:{"Set-Cookie":sessionSetCookie(token,request.url)}});
  }catch{return Response.json({error:"登录失败，请稍后重试"},{status:500})}
}
