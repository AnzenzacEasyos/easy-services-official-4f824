'use strict';
const copy={
fr:{back:'Retour au catalogue',badge:'ENVIRONNEMENT DE TEST',title:'Paiement sécurisé',intro:'Aperçu du futur paiement par Airtel Money et carte bancaire via CinetPay. Aucun argent réel n’est encaissé.',methods:'Moyen de paiement',choose:'Choisir pour la démonstration',rdc:'Mobile Money · RDC',cards:'Cartes internationales',scenario:'Scénario de simulation locale',success:'Accepté',pending:'En attente',failed:'Refusé',simulate:'Simuler le paiement',noDetails:'Aucune donnée bancaire, aucun numéro de téléphone et aucun code OTP ne sont demandés.',summary:'Récapitulatif de démonstration',notOrder:'Ce montant est fictif ; aucune licence n’est commandée.',sample:'Montant d’essai',gateway:'Passerelle prévue',currencyNote:'Les devises et les opérateurs seront confirmés sur le compte marchand.',provider:'Test CinetPay connecté (privé)',checking:'Vérification de la configuration…',access:'Code d’accès interne à l’essai',start:'Ouvrir le guichet sandbox',status:'Vérifier le statut de test',private:'Les clés restent sur le serveur. Le guichet choisit les moyens réellement activés. La vérification ne déclenche aucune livraison.',unconfigured:'Sandbox CinetPay non configurée. La simulation locale reste disponible.',configured:'Sandbox CDF configurée ; accès réservé au test interne. Le test USD reste suspendu jusqu’à confirmation des unités et du minimum par CinetPay.',local:'Simulation locale uniquement :',noDebit:'Aucun débit réel.',providerStatus:'Statut remonté par CinetPay (test) :',error:'Le test connecté n’a pas abouti. Vérifiez la configuration et le code interne.',needCode:'Saisissez le code d’accès interne.',reference:'Référence de test',waiting:'Requête de test en cours…'},
en:{back:'Back to catalog',badge:'TEST ENVIRONMENT',title:'Secure payment',intro:'Preview of future Airtel Money and card checkout via CinetPay. No real money is collected.',methods:'Payment method',choose:'Choose for the demo',rdc:'Mobile Money · DRC',cards:'International cards',scenario:'Local simulation scenario',success:'Accepted',pending:'Pending',failed:'Declined',simulate:'Simulate payment',noDetails:'No banking details, phone number or OTP are requested.',summary:'Demo summary',notOrder:'Sample amount only; no license is ordered.',sample:'Test amount',gateway:'Planned gateway',currencyNote:'Currencies and operators will be confirmed on the merchant account.',provider:'Connected CinetPay test (private)',checking:'Checking configuration…',access:'Internal test access code',start:'Open sandbox checkout',status:'Check test status',private:'Keys remain on the server. Checkout shows activated methods. Status checks do not trigger delivery.',unconfigured:'CinetPay sandbox is not configured. Local simulation remains available.',configured:'CDF sandbox configured; internal test access only. USD connected testing is paused until CinetPay confirms units and minimum amount.',local:'Local simulation only:',noDebit:'No real charge.',providerStatus:'Status returned by CinetPay (test):',error:'Connected test did not complete. Check configuration and access code.',needCode:'Enter the internal test access code.',reference:'Test reference',waiting:'Test request in progress…'}
};
const byId=id=>document.getElementById(id);
let language=new URLSearchParams(location.search).get('lang')==='en'?'en':'fr',enabled=false,allowedCurrencies=[],busy=false,loaded=false,reference='';
try{reference=sessionStorage.getItem('easy-sandbox-reference')||''}catch{}
const tr=k=>copy[language][k];
const method=()=>document.querySelector('input[name=method]:checked').value;
const currency=()=>method()==='airtel'?'CDF':'USD';
const displayAmount=()=>currency()==='CDF'?new Intl.NumberFormat(language).format(1000)+' CDF':'5 USD';
function text(id,msg){const el=byId(id);el.textContent=msg;el.hidden=false}
function sync(){
 document.documentElement.lang=language;byId('language').textContent=language==='fr'?'EN':'FR';
 for(const el of document.querySelectorAll('[data-i]'))el.textContent=tr(el.dataset.i);
 byId('amount').textContent=displayAmount();
 byId('provider-state').textContent=tr(loaded?(enabled?'configured':'unconfigured'):'checking');
 byId('sandbox-start').disabled=!enabled||busy||!allowedCurrencies.includes(currency());
 byId('sandbox-status').disabled=!enabled||busy||!/^ESG-TEST-[a-f0-9]{20}$/i.test(reference);
}
byId('language').addEventListener('click',()=>{language=language==='fr'?'en':'fr';byId('simulation-result').hidden=true;byId('sandbox-result').hidden=true;sync()});
document.querySelectorAll('input[name=method]').forEach(el=>el.addEventListener('change',()=>{byId('simulation-result').hidden=true;sync()}));
byId('simulate').addEventListener('click',()=>text('simulation-result',tr('local')+' '+tr(byId('scenario').value)+' · '+displayAmount()+'. '+tr('noDebit')));
const endpoint='/.netlify/functions/cinetpay-sandbox';
async function check(){try{const r=await fetch(endpoint,{cache:'no-store'});const j=await r.json();enabled=r.ok&&j.mode==='sandbox'&&j.enabled===true;allowedCurrencies=enabled?Object.keys(j.amounts||{}):[]}catch{}loaded=true;sync()}
async function sandbox(action){
 if(!enabled||busy||(action==='start'&&!allowedCurrencies.includes(currency())))return;
 const access=byId('access').value;
 if(!access){text('sandbox-result',tr('needCode'));return}
 busy=true;sync();text('sandbox-result',tr('waiting'));
 try{
  const r=await fetch(endpoint,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({action,accessCode:access,currency:currency(),reference,lang:language})});
  const j=await r.json();
  if(!r.ok||j.mode!=='sandbox')throw Error();
  if(action==='start'){
   const url=new URL(j.checkoutUrl);
   if(url.protocol!=='https:'||url.hostname!=='secure.cinetpay.net'||url.port||url.username||url.password)throw Error();
   reference=j.reference;try{sessionStorage.setItem('easy-sandbox-reference',reference)}catch{}
   byId('access').value='';location.assign(url.href);
  }else text('sandbox-result',tr('providerStatus')+' '+j.status+' · '+tr('reference')+' '+j.reference+'. '+tr('noDebit'));
 }catch{text('sandbox-result',tr('error'))}finally{busy=false;sync()}
}
byId('sandbox-start').addEventListener('click',()=>sandbox('start'));byId('sandbox-status').addEventListener('click',()=>sandbox('status'));
sync();check();
