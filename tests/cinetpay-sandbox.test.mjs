import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { makeHandler, configuration } from '../netlify/functions/cinetpay-sandbox.mjs';
import notify from '../netlify/functions/cinetpay-sandbox-notify.mjs';

const origin='https://preview.example.org';
const access='test-only-access-0123456789';
const uuid='1234567890abcdefabcd';
const reference='ESG-TEST-'+uuid;
const envBase={EASY_PAYMENT_SANDBOX_ENABLED:'true',CINETPAY_SANDBOX_KEY_CD:'sk_test_mock',CINETPAY_SANDBOX_PASSWORD_CD:'mock-password',EASY_PAYMENT_TEST_ACCESS:access,EASY_PAYMENT_TEST_ORIGIN:origin};
const environment=(overrides={})=>name=>({...envBase,...overrides})[name];
const context={deploy:{context:'branch-deploy'}};
const noNetwork=()=>{throw Error('network must not be invoked')};
const getReq=()=>new Request(origin+'/.netlify/functions/cinetpay-sandbox');
const post=(data,overrides={})=>new Request(origin+'/.netlify/functions/cinetpay-sandbox',{method:'POST',headers:{origin,'content-type':'application/json',...overrides},body:JSON.stringify(data)});
const start=(currency='CDF')=>({action:'start',accessCode:access,currency});
function provider({url='https://secure.cinetpay.net/payment/opaque',status='SUCCESS',statusReference=reference,authFailure=false}={}){
 const calls=[];
 const mock=async (u,options)=>{
  calls.push({url:u,method:options.method,headers:options.headers,body:options.body?JSON.parse(options.body):null});
  if(u==='https://api.cinetpay.net/v1/oauth/login')return Response.json(authFailure?{}:{access_token:'mock-bearer'});
  if(u==='https://api.cinetpay.net/v1/payment')return Response.json({merchant_transaction_id:reference,payment_url:url,details:{status:'INITIATED'}});
  if(u==='https://api.cinetpay.net/v1/payment/'+reference)return Response.json({merchant_transaction_id:statusReference,status});
  throw Error('unexpected route')
 };
 return {mock,calls};
}
test('missing keys and disabled mode do not call provider',async()=>{
 const handler=makeHandler(environment({CINETPAY_SANDBOX_KEY_CD:undefined}),noNetwork);
 assert.equal((await(await handler(getReq(),context)).json()).enabled,false);
 assert.equal((await handler(post(start()),context)).status,503);
});
test('production context is always disabled',()=>{
 assert.equal(configuration(environment(),{deploy:{context:'production'}}),null);
});
test('live key and non-HTTPS origin are rejected',()=>{
 assert.equal(configuration(environment({CINETPAY_SANDBOX_KEY_CD:'sk_live_mock'}),context),null);
 assert.equal(configuration(environment({EASY_PAYMENT_TEST_ORIGIN:'http://example.org'}),context),null);
});
test('GET reports sandbox availability without transmitting secrets',async()=>{
 const body=await(await makeHandler(environment(),noNetwork)(getReq(),context)).json();
 assert.deepEqual(body,{mode:'sandbox',enabled:true,amounts:{CDF:1000}});
});
test('unauthorized requests, external origins, invalid currencies and price tampering fail before networking',async()=>{
 const handler=makeHandler(environment(),noNetwork);
 assert.equal((await handler(post({...start(),accessCode:'wrong'}),context)).status,401);
 assert.equal((await handler(post(start(),{origin:'https://other.example.org'}),context)).status,403);
 assert.equal((await handler(post(start('EUR')),context)).status,400);
 assert.equal((await handler(post(start('USD')),context)).status,400);
 assert.equal((await handler(post({...start(),amount:1}),context)).status,400);
 assert.equal((await handler(post({action:'status',accessCode:access,reference:'../../admin'}),context)).status,400);
});
for(const [currency,amount] of [['CDF',1000]]){
 test('sandbox checkout initializes a fixed '+currency+' test amount',async()=>{
  const {mock,calls}=provider();
  const handler=makeHandler(environment(),mock,()=>uuid);
  const res=await handler(post(start(currency)),context);
  assert.equal(res.status,200);const body=await res.json();
  assert.deepEqual(body,{mode:'sandbox',reference,amount,currency,checkoutUrl:'https://secure.cinetpay.net/payment/opaque'});
  assert.equal(calls.length,2);assert.equal(calls[0].url,'https://api.cinetpay.net/v1/oauth/login');
  assert.equal(calls[0].body.api_key,'sk_test_mock');
  const payment=calls[1];assert.equal(payment.headers.authorization,'Bearer mock-bearer');
  assert.equal(payment.body.amount,amount);assert.equal(payment.body.currency,currency);
  assert.equal(payment.body.direct_pay,false);assert.equal(payment.body.merchant_transaction_id,reference);
  assert.equal(reference.length,29);
  assert.equal(payment.body.client_email,'sandbox@example.com');
  assert.equal(payment.body.success_url,origin+'/boutique/payment/?retour=1');
  assert(!JSON.stringify(body).includes('mock-password'));
 });
}
test('invalid or oversized callback URLs disable integration',()=>{
 assert.equal(configuration(environment({EASY_PAYMENT_TEST_ORIGIN:'https://'+('a'.repeat(80))+'.example.org'}),context),null);
});
test('legacy oversized reference is rejected before networking',async()=>{
 const handler=makeHandler(environment(),noNetwork);
 assert.equal((await handler(post({action:'status',accessCode:access,reference:'ESG-TEST-12345678-1234-4321-abcd-1234567890ab'}),context)).status,400);
});
test('a production checkout URL is not passed to clients',async()=>{
 const {mock}=provider({url:'https://secure.cinetpay.co/payment/opaque'});
 assert.equal((await makeHandler(environment(),mock,()=>uuid)(post(start()),context)).status,502);
});
test('lookalike checkout host rejected',async()=>{
 const {mock}=provider({url:'https://secure.cinetpay.net.attacker.org/payment'});
 assert.equal((await makeHandler(environment(),mock,()=>uuid)(post(start()),context)).status,502);
});
for(const status of ['SUCCESS','FAILED','PENDING']){
 test('provider status '+status+' is read canonically',async()=>{
  const {mock,calls}=provider({status});
  const r=await makeHandler(environment(),mock)(post({action:'status',accessCode:access,reference}),context);
  assert.deepEqual(await r.json(),{mode:'sandbox',reference,status});
  assert.equal(calls[1].url,'https://api.cinetpay.net/v1/payment/'+reference);
 });
}
test('mismatched reference and failed authorization do not return success',async()=>{
 let {mock}=provider({statusReference:'different'});
 assert.equal((await makeHandler(environment(),mock)(post({action:'status',accessCode:access,reference}),context)).status,502);
 ({mock}=provider({authFailure:true}));
 assert.equal((await makeHandler(environment(),mock)(post(start()),context)).status,502);
});
test('test notification does not trust status or disclose data',async()=>{
 const r=await notify(post({status:'SUCCESS',amount:1234}));
 assert.equal(r.status,204);assert.equal(await r.text(),'');
 assert.equal((await notify(getReq())).status,405);
});
test('local checkout UI distinguishes local simulation and disabled online mode',async()=>{
 const elements=new Map();const listeners=new Map();const radios=[{value:'airtel',checked:true},{value:'card',checked:false}];
 function element(id){
  if(!elements.has(id))elements.set(id,{value:'',hidden:false,disabled:false,textContent:'',dataset:{},addEventListener(ev,fn){listeners.set(id+':'+ev,fn)}});
  return elements.get(id);
 }
 element('scenario').value='success';
 const dom={documentElement:{lang:'fr'},getElementById:element,querySelectorAll(q){return q.startsWith('input')?radios.map(r=>({...r,addEventListener(){}})):[]},querySelector(){return radios.find(r=>r.checked)}};
 const box={document:dom,location:{search:'',assign(){throw Error('should not navigate')}},URLSearchParams,URL,Intl,sessionStorage:{getItem(){return null}},fetch:async()=>Response.json({mode:'sandbox',enabled:false}),console};
 vm.createContext(box);vm.runInContext(fs.readFileSync('boutique/payment/payment.js','utf8'),box);
 await new Promise(resolve=>setImmediate(resolve));
 assert.equal(element('sandbox-start').disabled,true);
 vm.runInContext("enabled=true;allowedCurrencies=['CDF'];sync()",box);
 assert.equal(element('sandbox-start').disabled,false);
 listeners.get('simulate:click')();assert.match(element('simulation-result').textContent,/Simulation locale uniquement.*Accepté.*CDF.*Aucun débit réel/);
 radios[0].checked=false;radios[1].checked=true;element('scenario').value='failed';
 vm.runInContext('sync()',box);assert.equal(element('sandbox-start').disabled,true);
 listeners.get('simulate:click')();assert.match(element('simulation-result').textContent,/Refusé.*5 USD/);
 listeners.get('language:click')();assert.equal(dom.documentElement.lang,'en');
 listeners.get('simulate:click')();assert.match(element('simulation-result').textContent,/Local simulation only.*Declined.*5 USD/);
});
test('static build has no public credentials, no index, and test-only store integration',()=>{
 const html=fs.readFileSync('dist/boutique/payment/index.html','utf8');
 const js=fs.readFileSync('dist/boutique/payment/payment.js','utf8');
 assert.match(html,/noindex,nofollow/);assert.match(html,/Airtel Money/);assert.match(html,/Visa \/ Mastercard/);
 assert.match(html,/id="sandbox-start" type="button" disabled/);
 assert(!js.includes('CINETPAY_SANDBOX_PASSWORD_CD'));assert(!js.includes('sk_live_'));
 assert.match(fs.readFileSync('dist/boutique/store.js','utf8'),/Aperçu du paiement \(test uniquement\)/);
 assert(!fs.existsSync('dist/netlify/functions/cinetpay-sandbox.mjs'));
});
