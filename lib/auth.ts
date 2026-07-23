import { getPool } from "./db";

const cookieValue=(request:Request,name:string)=>request.headers.get("cookie")?.split(";").map(x=>x.trim()).find(x=>x.startsWith(`${name}=`))?.slice(name.length+1) ?? "";
export const sessionCookie=(request:Request)=>cookieValue(request,"rankup_session");
export async function sha256(value:string){const bytes=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(value));return [...new Uint8Array(bytes)].map(x=>x.toString(16).padStart(2,"0")).join("")}
export async function currentUser(request:Request){const token=sessionCookie(request);if(!token)return null;const hash=await sha256(token);const result=await getPool().query<{id:string;phone:string;nickname:string;avatar:string|null}>(`SELECT u.id,u.phone,u.nickname,u.avatar FROM auth_sessions s JOIN app_users u ON u.id=s.user_id WHERE s.token_hash=$1 AND s.expires_at>NOW()`,[hash]);return result.rows[0]??null}
export const secureCookie=(url:string)=>new URL(url).protocol==="https:"?"; Secure":"";
const hex=(bytes:Uint8Array)=>[...bytes].map(value=>value.toString(16).padStart(2,"0")).join("");
const fromHex=(value:string)=>new Uint8Array(value.match(/.{2}/g)?.map(byte=>parseInt(byte,16))??[]);
async function pbkdf2(password:string,salt:Uint8Array){const material=await crypto.subtle.importKey("raw",new TextEncoder().encode(password),"PBKDF2",false,["deriveBits"]);return new Uint8Array(await crypto.subtle.deriveBits({name:"PBKDF2",hash:"SHA-256",salt,iterations:210000},material,256))}
export async function hashPassword(password:string){const salt=crypto.getRandomValues(new Uint8Array(16));return `pbkdf2$210000$${hex(salt)}$${hex(await pbkdf2(password,salt))}`}
export async function verifyPassword(password:string,stored:string){const [method,iterations,saltHex,keyHex]=stored.split("$");if(method!=="pbkdf2"||iterations!=="210000"||!saltHex||!keyHex)return false;const expected=fromHex(keyHex),actual=await pbkdf2(password,fromHex(saltHex));if(expected.length!==actual.length)return false;let difference=0;for(let i=0;i<expected.length;i++)difference|=expected[i]^actual[i];return difference===0}
export async function createSession(userId:string){const token=`${crypto.randomUUID()}${crypto.randomUUID()}`.replaceAll("-","");await getPool().query("INSERT INTO auth_sessions(token_hash,user_id,expires_at) VALUES($1,$2,NOW()+INTERVAL '30 days')",[await sha256(token),userId]);return token}
export const sessionSetCookie=(token:string,requestUrl:string)=>`rankup_session=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=2592000${secureCookie(requestUrl)}`;
