import { timingSafeEqual, randomBytes } from 'node:crypto';

const API = 'https://api.cinetpay.net';
const TEST_AMOUNTS = Object.freeze({ CDF: 1000 });
const response = (data, status = 200) => Response.json(data, { status, headers: {
  'cache-control': 'no-store', 'x-content-type-options': 'nosniff',
  'referrer-policy': 'no-referrer'
}});
function exactSecret(a,b) {
  if (typeof a !== 'string' || typeof b !== 'string' || b.length < 16) return false;
  const x=Buffer.from(a), y=Buffer.from(b);
  return x.length===y.length && timingSafeEqual(x,y);
}
export function configuration(env, context) {
  const key=env('CINETPAY_SANDBOX_KEY_CD'), password=env('CINETPAY_SANDBOX_PASSWORD_CD');
  const code=env('EASY_PAYMENT_TEST_ACCESS'), requestedOrigin=env('EASY_PAYMENT_TEST_ORIGIN');
  if (env('EASY_PAYMENT_SANDBOX_ENABLED')!=='true' || context?.deploy?.context==='production' ||
    !/^sk_test_[A-Za-z0-9_-]+$/.test(key||'') || !password || !code || code.length<16) return null;
  try {
    const u=new URL(requestedOrigin);
    if(u.protocol!=='https:' || u.origin!==requestedOrigin || u.username || u.password ||
      (u.origin+'/.netlify/functions/cinetpay-sandbox-notify').length>120 ||
      (u.origin+'/boutique/payment/?retour=1').length>120) return null;
    return {key,password,code,origin:u.origin};
  } catch { return null; }
}
async function request(fetcher, path, method, body, token) {
  const headers={'content-type':'application/json'};
  if(token) headers.authorization='Bearer '+token;
  const r=await fetcher(API+path,{method,headers,redirect:'error',
    signal:AbortSignal.timeout(12000),...(body?{body:JSON.stringify(body)}:{})});
  if(!r.ok) throw new Error('provider');
  return r.json();
}
function validateCheckout(url) {
  const u=new URL(url);
  if(u.protocol!=='https:' || u.hostname!=='secure.cinetpay.net' || u.port || u.username || u.password) throw new Error('sandbox checkout required');
  return u.href;
}
export function makeHandler(env, fetcher=fetch, makeId=()=>randomBytes(10).toString('hex')) {
  return async (req,context={})=>{
    const cfg=configuration(env,context);
    if(req.method==='GET') return response({mode:'sandbox',enabled:!!cfg,amounts:TEST_AMOUNTS});
    if(req.method!=='POST') return response({error:'METHOD_NOT_ALLOWED'},405);
    if(!cfg) return response({error:'SANDBOX_NOT_CONFIGURED'},503);
    if(req.headers.get('origin')!==cfg.origin || new URL(req.url).origin!==cfg.origin) return response({error:'ORIGIN_NOT_ALLOWED'},403);
    let input;
    try {
      if(!req.headers.get('content-type')?.startsWith('application/json')) throw Error();
      const raw=await req.text();
      if(raw.length>2048) throw Error();
      input=JSON.parse(raw);
      if(!input||typeof input!=='object'||Array.isArray(input)) throw Error();
    } catch { return response({error:'INVALID_REQUEST'},400); }
    if(!exactSecret(input.accessCode,cfg.code)) return response({error:'NOT_AUTHORIZED'},401);
    if(!['start','status'].includes(input.action)) return response({error:'INVALID_ACTION'},400);
    if(input.action==='start' && (!Object.hasOwn(TEST_AMOUNTS,input.currency)||Object.hasOwn(input,'amount'))) return response({error:'INVALID_TEST_AMOUNT'},400);
    if(input.action==='status' && !/^ESG-TEST-[a-f0-9]{20}$/i.test(input.reference||'')) return response({error:'INVALID_TEST_REFERENCE'},400);
    try {
      const auth=await request(fetcher,'/v1/oauth/login','POST',{api_key:cfg.key,api_password:cfg.password});
      if(typeof auth.access_token!=='string'||!auth.access_token) throw new Error('auth');
      if(input.action==='start'){
        const reference='ESG-TEST-'+makeId();
        if(!/^ESG-TEST-[a-f0-9]{20}$/i.test(reference))throw Error('invalid reference');
        const back=cfg.origin+'/boutique/payment/?retour=1';
        const payload={
          currency:input.currency,merchant_transaction_id:reference,amount:TEST_AMOUNTS[input.currency],
          designation:'Easy Services Global - ESSAI SANS ENCAISSEMENT',lang:input.lang==='en'?'en':'fr',
          client_email:'sandbox@example.com',client_first_name:'Test',client_last_name:'EasyStore',
          success_url:back,failed_url:back,notify_url:cfg.origin+'/.netlify/functions/cinetpay-sandbox-notify',
          channel:'PUSH',direct_pay:false
        };
        const result=await request(fetcher,'/v1/payment','POST',payload,auth.access_token);
        if(result.merchant_transaction_id!==reference||result.details?.status!=='INITIATED') throw Error('unexpected transaction');
        return response({mode:'sandbox',reference,amount:payload.amount,currency:payload.currency,checkoutUrl:validateCheckout(result.payment_url)});
      }
      const result=await request(fetcher,'/v1/payment/'+encodeURIComponent(input.reference),'GET',null,auth.access_token);
      if(result.merchant_transaction_id!==input.reference) throw Error('reference mismatch');
      const status=['SUCCESS','FAILED','PENDING','INITIATED','EXPIRED','CANCELED','INSUFFICIENT_BALANCE'].includes(result.status)?result.status:'UNKNOWN';
      return response({mode:'sandbox',reference:input.reference,status});
    } catch { return response({error:'SANDBOX_PROVIDER_UNAVAILABLE'},502); }
  };
}
export default makeHandler(name => globalThis.Netlify?.env?.get(name) ?? process.env[name]);
