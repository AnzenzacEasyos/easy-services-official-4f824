import {api,message,notice} from '/orders-shared/client.mjs';import {initForm} from '/orders-shared/order-form.mjs';
const form=document.querySelector('#orderForm'),p=new URLSearchParams(location.search);form.querySelector('button').disabled=true;
try{const config=await api('config');await initForm(form,{branch:p.get('branch'),product:p.get('product'),config});form.querySelector('button').disabled=false}catch(e){notice('formNotice',message(e),'error')}
