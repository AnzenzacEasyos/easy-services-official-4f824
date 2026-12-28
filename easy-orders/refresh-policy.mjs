// Passive dashboard refresh: no recurring work while hidden or signed out.
// Push-equipped clients receive immediate events and retain a slow recovery check.
export function createRefreshPolicy({load,visible,authenticated,now=()=>Date.now(),schedule=setTimeout,cancel=clearTimeout,normalDelay=60000,pushDelay=300000,minGap=5000}){
 let timer=null,last=-Infinity,running=null,push=false,stopped=false;
 const allowed=()=>!stopped&&visible()&&authenticated();
 function clear(){if(timer!==null){cancel(timer);timer=null}}
 function arm(delay=push?pushDelay:normalDelay){
  clear();
  if(allowed())timer=schedule(()=>{timer=null;void refresh('timer')},delay);
 }
 async function refresh(reason='manual'){
  if(!allowed()){clear();return false}
  if(running)return running;
  if(reason!=='manual'&&now()-last<minGap){arm(minGap-(now()-last));return false}
  clear();last=now();
  running=Promise.resolve().then(load).catch(()=>false).finally(()=>{running=null;arm()});
  return running;
 }
 return {refresh,visibilityChanged(){if(!allowed()){clear();return false}return refresh('focus')},setPush(active){push=Boolean(active);arm()},start(){stopped=false;arm()},stop(){stopped=true;clear()}};
}
