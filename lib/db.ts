import { Pool, type QueryResultRow } from "pg";

export function getPool() {
  const connectionString=process.env.DATABASE_URL;
  if(!connectionString)throw new Error("服务端尚未配置 DATABASE_URL");
  return {
    async query<T extends QueryResultRow=QueryResultRow>(text:string,values?:unknown[]){
      const pool=new Pool({connectionString,max:1,connectionTimeoutMillis:10000,keepAlive:true,allowExitOnIdle:true});
      try{return await pool.query<T>(text,values)}finally{await pool.end()}
    }
  };
}
