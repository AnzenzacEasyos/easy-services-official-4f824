import {getDatabase} from '@netlify/database';
import {getStore,getDeployStore} from '@netlify/blobs';
import {createApi} from './_easy/api.mjs';
import {paymentAdapter} from './_easy/payments.mjs';
import {pushAdapter,deliveryAdapter} from './_easy/notifications.mjs';
const env=k=>globalThis.Netlify?.env?.get(k)??process.env[k];
export default async function(req,context){
 if(env('EASY_ORDERS_ENABLED')!=='true')return Response.json({error:'ORDERS_NOT_CONFIGURED'},{status:503,headers:{'cache-control':'no-store','x-content-type-options':'nosniff'}});
 const db=getDatabase();const pool=db.pool;
 const query=(s,p)=>pool.query(s,p);
 const adapter={query,async tx(fn){const c=await pool.connect();try{await c.query('BEGIN');const out=await fn({query:(s,p)=>c.query(s,p)});await c.query('COMMIT');return out}catch(e){await c.query('ROLLBACK');throw e}finally{c.release()}}};
 const store=context?.deploy?.context==='production'?getStore({name:'easy-orders-private',consistency:'strong'}):getDeployStore({name:'easy-orders-test',consistency:'strong'});
 const storage={async set(k,b){await store.set(k,new Uint8Array(b))},get:k=>store.get(k,{type:'arrayBuffer'}),delete:k=>store.delete(k)};
 return createApi({db:adapter,storage,payment:paymentAdapter(env),push:pushAdapter(env,adapter),delivery:deliveryAdapter(env),env})(req,context)
}
export const config={path:'/api/easy-orders'};
