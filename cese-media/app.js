'use strict';const $=q=>document.querySelector(q),$$=q=>[...document.querySelectorAll(q)];const types={video:['Culte vidéo','Enregistrement complet ou extrait'],text:['Prédication écrite','Article et enseignement'],story:['Témoignage','Texte ou vidéo avec accord'],doc:['Document PDF','Support de lecture et documents'],book:['Livre / dossier','Ressources et ouvrages'],verse:['Verset biblique','Référence et passage'],album:['Album photos','Photos de la galerie, catégorie et commentaire']};const typeIcons={"video": "<svg class=\"lucide-icon\" aria-hidden=\"true\" focusable=\"false\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"m16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.87a.5.5 0 0 0-.752-.432L16 10.5\" /> <rect x=\"2\" y=\"6\" width=\"14\" height=\"12\" rx=\"2\" /> </svg>", "text": "<svg class=\"lucide-icon\" aria-hidden=\"true\" focusable=\"false\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M12 7v14\" /> <path d=\"M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z\" /> </svg>", "story": "<svg class=\"lucide-icon\" aria-hidden=\"true\" focusable=\"false\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z\" /> </svg>", "doc": "<svg class=\"lucide-icon\" aria-hidden=\"true\" focusable=\"false\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z\" /> <path d=\"M14 2v4a2 2 0 0 0 2 2h4\" /> <path d=\"M10 9H8\" /> <path d=\"M16 13H8\" /> <path d=\"M16 17H8\" /> </svg>", "book": "<svg class=\"lucide-icon\" aria-hidden=\"true\" focusable=\"false\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"m16 6 4 14\" /> <path d=\"M12 6v14\" /> <path d=\"M8 8v12\" /> <path d=\"M4 4v16\" /> </svg>", "verse": "<svg class=\"lucide-icon\" aria-hidden=\"true\" focusable=\"false\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M12 7v14\" /> <path d=\"M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z\" /> </svg>", "album": "<svg class=\"lucide-icon\" aria-hidden=\"true\" focusable=\"false\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M18 22H4a2 2 0 0 1-2-2V6\" /> <path d=\"m22 13-1.296-1.296a2.41 2.41 0 0 0-3.408 0L11 18\" /> <circle cx=\"12\" cy=\"8\" r=\"2\" /> <rect width=\"16\" height=\"16\" x=\"6\" y=\"2\" rx=\"2\" /> </svg>"};
const VERSION='1.0.0', DB_NAME='cese-media-v1-local', STORE='drafts';
const MB=1024*1024, LIMITS={image:12*MB,video:180*MB,pdf:32*MB,total:200*MB,photos:20};
const imageAccept='image/jpeg,image/png,image/webp', videoAccept='video/mp4,video/webm,video/quicktime';
const destinations={
 web:{name:'Site officiel CESE',detail:'Attente du déploiement et d’une API authentifiée',url:'https://easybusinessos.com/cese/'},
 facebook:{name:'Facebook',detail:'Page en attente de validation Meta'},
 tiktok:{name:'TikTok · @ce..saintet.leter',detail:'Compte officiel public · API non reliée',url:'https://www.tiktok.com/@ce..saintet.leter'},
 youtube:{name:'YouTube · @cesekinshasa',detail:'Chaîne officielle · API non reliée',url:'https://www.youtube.com/@cesekinshasa'}
};
let db, drafts=[], record, stage=0, tab='draft', busy=false, dirty=false, previewUrls=[];
const uid=()=>globalThis.crypto?.randomUUID?.() || ('ce-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2));
const fresh=(type='video')=>({id:uid(),type,title:'',body:'',reference:'',featured:false,albumCategory:'worship',
 consent:false,files:[],thumb:null,destinations:['web'],scheduledAt:'',timeZone:Intl.DateTimeFormat().resolvedOptions().timeZone||'locale',
 status:'draft',links:{},createdAt:new Date().toISOString(),updatedAt:new Date().toISOString(),exportedAt:null});
function element(tag,cls,text){let e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e}
function globalMessage(msg){const p=$('#globalStatus');p.textContent=msg;p.hidden=!msg}
function msg(id,message){$(id).textContent=message||''}
function dbOpen(){return new Promise((resolve,reject)=>{
 const req=indexedDB.open(DB_NAME,1);
 req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains(STORE))req.result.createObjectStore(STORE,{keyPath:'id'})};
 req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);
 req.onblocked=()=>reject(new Error('Fermez les autres fenêtres du studio puis réessayez.'));
})}
function all(){return new Promise((res,rej)=>{const q=db.transaction(STORE,'readonly').objectStore(STORE).getAll();q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error)})}
function transaction(action){return new Promise((res,rej)=>{
 const t=db.transaction(STORE,'readwrite');t.oncomplete=()=>res();t.onerror=()=>rej(t.error);t.onabort=()=>rej(t.error||new Error('Écriture annulée.'));
 try{action(t.objectStore(STORE))}catch(e){t.abort();rej(e)}
})}
async function refresh(){drafts=(await all()).sort((a,b)=>b.updatedAt.localeCompare(a.updatedAt));counts()}
function counts(){$('#draftCount').textContent=drafts.filter(d=>d.status==='draft').length;$('#readyCount').textContent=drafts.filter(d=>d.status==='ready').length}
function releasePreview(){previewUrls.forEach(url=>URL.revokeObjectURL(url));previewUrls=[]}
function previewUrl(blob){const u=URL.createObjectURL(blob);previewUrls.push(u);return u}
function go(id){if(id!=='compose')releasePreview();$$('.page').forEach(p=>p.hidden=p.id!==id);$$('nav button').forEach(b=>b.classList.toggle('active',b.dataset.go===id));counts();if(id==='manage')render();if(id==='settings'){renderAccounts();storageInfo()}window.scrollTo(0,0)}
function leaveAllowed(){return !(dirty&&!$('#compose').hidden)||confirm('Quitter la rédaction sans enregistrer les dernières modifications ?')}
function start(type='video'){if(busy||!leaveAllowed())return;record=fresh(type);dirty=false;populate();setStage(0);go('compose')}
$$('[data-go]').forEach(b=>b.onclick=()=>{if(busy)return;if(b.dataset.go==='compose')start();else if(leaveAllowed()){dirty=false;go(b.dataset.go)}});
$$('[data-type]').forEach(b=>b.onclick=()=>start(b.dataset.type));
function populate(){
 $('#title').value=record.title;$('#body').value=record.body;$('#reference').value=record.reference;$('#featured').checked=!!record.featured;
 $('#consent').checked=!!record.consent;$('#albumSelect').value=record.albumCategory||'worship';$('#scheduledAt').value=record.scheduledAt||'';
 $('#file').value='';$('#thumb').value='';msg('#formStatus','');msg('#dispatchStatus','');
}
function readForm(){
 if(!record)return;record.title=$('#title').value.trim();record.body=$('#body').value.trim();record.reference=$('#reference').value.trim();
 record.featured=$('#featured').checked;record.albumCategory=$('#albumSelect').value;record.consent=$('#consent').checked;
 record.scheduledAt=$('#scheduledAt').value;record.timeZone=Intl.DateTimeFormat().resolvedOptions().timeZone||'locale';
}
['title','body','reference','featured','albumSelect','consent','scheduledAt'].forEach(id=>$('#'+id).addEventListener('input',()=>{if(record){dirty=true;readForm();if(id==='albumSelect')context()}}));
function choose(){const box=$('#choices');box.replaceChildren();Object.entries(types).forEach(([key,[title,desc]])=>{
 const b=element('button');b.classList.toggle('active',key===record.type);b.setAttribute('aria-pressed',String(key===record.type));b.dataset.choice=key;b.innerHTML=typeIcons[key];
 const span=element('span');span.append(element('b','',title),element('small','',desc));b.append(span);
 b.onclick=()=>{if(record.type===key)return;if((record.files.length||record.thumb)&&!confirm('Changer de format et retirer les fichiers joints ?'))return;
 record.type=key;record.files=[];record.thumb=null;record.destinations=['web'];record.consent=false;record.links={};
 $('#file').value='';$('#thumb').value='';$('#consent').checked=false;dirty=true;choose()};box.append(b)
})}
function allowedKinds(type){return type==='album'?['image']:['doc','book'].includes(type)?['pdf']:type==='story'?['image','video']:type==='video'?['video']:[]}
function needsConsent(){return record.type==='story'||record.type==='album'}
function context(){
 const t=record.type,kinds=allowedKinds(t);$('#ref').hidden=t!=='verse';$('#albumCategory').hidden=t!=='album';$('#consentRow').hidden=!needsConsent();
 $('#file').multiple=t==='album';$('#fileLabel').hidden=!kinds.length;
 $('#file').accept=kinds.map(k=>k==='image'?imageAccept:k==='video'?videoAccept:'application/pdf').join(',');
 $('#fileLabel span').lastChild.textContent=' '+(t==='album'?'Photos originales':kinds.includes('pdf')?'Document original PDF':t==='story'?'Vidéo ou photo (facultatif si texte)':'Vidéo originale');
 $('#fileHint').textContent=t==='album'?'JPEG, PNG, WebP · 20 photos maximum · 12 Mo chacune':t==='story'?'MP4, MOV, WebM, JPEG, PNG ou WebP':kinds.includes('pdf')?'Document PDF · 32 Mo maximum':'MP4, MOV, WebM · 180 Mo maximum';
 renderFileList();
}
function bytesText(bytes){return bytes===0?'0 Ko':bytes>=MB?(bytes/MB).toFixed(1)+' Mo':Math.max(1,Math.round(bytes/1024))+' Ko'}
function renderFileList(){
 function list(target,attachments,remove){const box=$(target);box.replaceChildren();
  attachments.forEach((f,i)=>{const row=element('div','file-item');row.append(element('span','',f.name+' · '+bytesText(f.size)));
   const b=element('button','','Retirer');b.onclick=()=>{remove(i);dirty=true;renderFileList();msg('#formStatus','Fichier retiré de ce brouillon.')};row.append(b);box.append(row)})}
 list('#fileList',record.files,i=>record.files.splice(i,1));list('#thumbList',record.thumb?[record.thumb]:[],()=>record.thumb=null)
}
async function sniff(file){
 const a=new Uint8Array(await file.slice(0,64).arrayBuffer()), str=(start,end)=>String.fromCharCode(...a.slice(start,end));
 if(a.length>=8&&[137,80,78,71,13,10,26,10].every((b,i)=>a[i]===b))return ['image','image/png',/\.png$/i];
 if(a[0]===255&&a[1]===216&&a[2]===255)return ['image','image/jpeg',/\.jpe?g$/i];
 if(str(0,4)==='RIFF'&&str(8,12)==='WEBP')return ['image','image/webp',/\.webp$/i];
 if(str(0,5)==='%PDF-')return ['pdf','application/pdf',/\.pdf$/i];
 if(a.length>=12&&str(4,8)==='ftyp')return ['video',/\.mov$/i.test(file.name)?'video/quicktime':'video/mp4',/\.(mp4|mov)$/i];
 if(a.length>=4&&[26,69,223,163].every((b,i)=>a[i]===b))return ['video','video/webm',/\.webm$/i];
 throw new Error('Format non reconnu : '+file.name+'. Choisissez un fichier pris en charge.')
}
async function attachment(file,kinds){
 const [kind,mime,ext]=await sniff(file);
 if(!kinds.includes(kind)||!ext.test(file.name)||file.size<=0||file.size>LIMITS[kind])throw new Error('Fichier non accepté (format ou taille) : '+file.name);
 if(file.type&&file.type!=='application/octet-stream'&&file.type!==mime&&!(mime==='video/quicktime'&&file.type==='video/mp4'))throw new Error('Type de fichier incohérent : '+file.name);
 return {id:uid(),name:file.name,type:mime,kind,size:file.size,blob:file.slice(0,file.size,mime)}
}
const totalBytes=(files,thumb)=>files.reduce((n,f)=>n+f.size,0)+(thumb?.size||0);
async function pick(input,isThumb){
 const selected=[...input.files];if(!selected.length)return;input.disabled=true;busy=true;
 try{
  const items=await Promise.all(selected.map(f=>attachment(f,isThumb?['image']:allowedKinds(record.type))));
  let files=isThumb?record.files:record.type==='album'?[...record.files,...items]:items, thumb=isThumb?items[0]:record.thumb;
  if(files.length>LIMITS.photos)throw new Error('Limite : 20 photos par album.');
  if(totalBytes(files,thumb)>LIMITS.total)throw new Error('Le dossier ne doit pas dépasser 200 Mo.');
  record.files=files;record.thumb=thumb;dirty=true;renderFileList();msg('#formStatus','Fichier(s) accepté(s). Enregistrez le brouillon pour conserver les originaux.')
 }catch(e){msg('#formStatus',e.message||'Fichier non accepté.')}finally{input.value='';input.disabled=false;busy=false}
}
$('#file').onchange=e=>pick(e.target,false);$('#thumb').onchange=e=>pick(e.target,true);
function validate(){
 readForm();const d=record;
 if(!d.title)return 'Ajoutez un titre.';
 if(d.type==='video'&&!d.files.some(f=>f.kind==='video'))return 'Ajoutez la vidéo originale.';
 if(['doc','book'].includes(d.type)&&!d.files.some(f=>f.kind==='pdf'))return 'Ajoutez un fichier PDF.';
 if(d.type==='album'&&!d.files.length)return 'Ajoutez au moins une photo.';
 if(d.type==='verse'&&(!d.reference||!d.body))return 'Ajoutez la référence et le texte du verset.';
 if(d.type==='text'&&!d.body)return 'Ajoutez le texte de la prédication.';
 if(d.type==='story'&&!d.body&&!d.files.length)return 'Ajoutez un témoignage écrit ou un fichier.';
 if(needsConsent()&&!d.consent)return 'Confirmez l’autorisation des personnes concernées avant de préparer la diffusion.';
 return ''
}
function compatible(channel,d){
 if(channel==='youtube')return d.files.some(f=>f.kind==='video');
 if(channel==='tiktok')return d.files.some(f=>f.kind==='video'||f.kind==='image')||!!d.thumb;
 if(channel==='facebook')return !['doc','book'].includes(d.type)||!!d.body||!!d.thumb;
 return true
}
function renderChannels(){
 const box=$('#channelChoices');box.replaceChildren();
 Object.entries(destinations).forEach(([key,c])=>{const ok=compatible(key,record),label=element('label');label.classList.toggle('disabled',!ok);
 const input=document.createElement('input');input.type='checkbox';input.dataset.channel=key;input.disabled=!ok;input.checked=ok&&record.destinations.includes(key);
 input.onchange=()=>{record.destinations=$$('[data-channel]:checked').map(x=>x.dataset.channel);dirty=true};
 const span=element('span');span.append(element('b','',c.name),element('small','',ok?c.detail:'Format à adapter avant cette diffusion'),element('small','channel-status','NON RELIÉ · dossier local'));
 label.append(input,span);box.append(label)
 });record.destinations=record.destinations.filter(key=>compatible(key,record))
}
function updatePreview(){
 releasePreview();readForm();const d=record, visual=$('#previewVisual'), extra=$('#previewExtra');
 $('#previewTitle').textContent=d.title||types[d.type][0];$('#previewBody').textContent=[d.reference,d.body].filter(Boolean).join(' · ');
 $('#previewFile').textContent=[(d.type==='album'?$('#albumSelect').selectedOptions[0].textContent+' · ':'')+(d.files.length?d.files.length+' fichier(s) · '+bytesText(totalBytes(d.files,d.thumb)):'Contenu textuel'),d.featured?'Proposé à la une':''].filter(Boolean).join(' · ');
 visual.replaceChildren();extra.replaceChildren();const first=d.thumb||d.files[0];
 if(first?.kind==='image'){const im=element('img');im.alt='Aperçu du visuel';im.src=previewUrl(first.blob);visual.append(im)}
 else if(first?.kind==='video'){const v=element('video');v.controls=true;v.playsInline=true;v.preload='metadata';v.src=previewUrl(first.blob);visual.append(v)}
 else {visual.innerHTML=typeIcons[d.type]}
 d.files.forEach(f=>{if(f!==first&&f.kind==='image'){const im=element('img');im.alt=f.name;im.src=previewUrl(f.blob);extra.append(im)}
 else if(f.kind==='pdf'||(f!==first&&f.kind==='video')){const a=element('a','',f.name+' · ouvrir le fichier');a.href=previewUrl(f.blob);a.download=f.name;extra.append(a)}})
}
function setStage(i){
 stage=i;$$('.wizard').forEach(w=>w.hidden=Number(w.dataset.stage)!==i);$$('.step').forEach((s,n)=>{s.classList.toggle('active',n===i);s.toggleAttribute('aria-current',n===i)});
 $('#back').hidden=i===0;$('#next').textContent=i===3?'Préparer le dossier':'Continuer';$('#savePartial').hidden=i===0;
 if(i===0)choose();if(i===1)context();if(i===2)updatePreview();if(i===3)renderChannels();if(i!==2)releasePreview();window.scrollTo(0,0)
}
$('#back').onclick=()=>{if(!busy){readForm();setStage(Math.max(0,stage-1))}};
$('#next').onclick=async()=>{if(busy)return;if(stage===0){setStage(1);return}
 if(stage===1){let e=validate();if(e){msg('#formStatus',e);return}msg('#formStatus','');setStage(2);return}
 if(stage===2){setStage(3);return}
 if(!record.destinations.length){msg('#dispatchStatus','Sélectionnez au moins une destination souhaitée.');return}
 let e=validate();if(e){setStage(1);msg('#formStatus',e);return}
 await save('ready')
};
$('#savePartial').onclick=()=>save('draft');
async function save(status){
 if(busy)return;readForm();if(!record.title){if(stage!==1)setStage(1);msg('#formStatus','Ajoutez un titre pour retrouver votre brouillon.');return}
 busy=true;$('#next').disabled=true;$('#savePartial').disabled=true;
 try{
  if(!db)throw new Error('Stockage local indisponible. Rechargez la page.');
  record.status=status;record.updatedAt=new Date().toISOString();
  await transaction(s=>s.put(record));await refresh();dirty=false;tab='draft';selectTab();go('manage');
  msg('#manageStatus',status==='ready'?'Dossier prêt, enregistré sur cet appareil. Aucun envoi effectué.':'Brouillon et fichiers enregistrés sur cet appareil.')
 }catch(e){msg(stage===3?'#dispatchStatus':'#formStatus','Enregistrement impossible : '+(e.name==='QuotaExceededError'?'espace de stockage insuffisant.':e.message))}
 finally{busy=false;$('#next').disabled=false;$('#savePartial').disabled=false}
}
function selectTab(){$$('[data-tab]').forEach(b=>b.classList.toggle('selected',b.dataset.tab===tab))}
$$('[data-tab]').forEach(b=>b.onclick=()=>{tab=b.dataset.tab;selectTab();render()});
$('#filter').oninput=render;
function makeLink(url,caption){const a=element('a','',caption);a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a}
function render(){
 let box=$('#library');box.replaceChildren();const search=$('#filter').value.trim().toLowerCase();
 if(tab==='support'){
 const list=element('div','asset-list');[['reveillon.jpg','Réveillon 2027'],['decembre.webp','Thème de décembre']].filter(x=>x[1].toLowerCase().includes(search)).forEach(([src,title])=>{
 const art=element('article');const im=element('img');im.src=src;im.alt=title;const d=element('div');d.append(element('strong','',title),element('small','','Support local existant'));const a=element('a','tag','Télécharger');a.href=src;a.download=src;art.append(im,d,a);list.append(art)});
 if(!list.children.length)list.append(element('div','empty','Aucun support trouvé.'));box.append(list);return
 }
 const matching=drafts.filter(d=>tab==='published'?(d.exportedAt||Object.keys(d.links||{}).length):true)
  .filter(d=>[d.title,types[d.type]?.[0]||'',d.body].join(' ').toLowerCase().includes(search));
 if(!matching.length){box.append(element('div','empty',tab==='published'?'Aucun export ou lien manuel enregistré. Aucun envoi automatique effectué.':'Aucun dossier local pour le moment.'));return}
 matching.forEach(d=>{
 const e=element('article','draft');e.append(element('b','',d.title),element('small','',''+(types[d.type]?.[0]||d.type)+' · '+d.files.length+' fichier(s) · '+bytesText(totalBytes(d.files,d.thumb))),
  element('span','status-chip',d.status==='ready'?'PRÊT · NON PUBLIÉ AUTOMATIQUEMENT':'BROUILLON LOCAL'));
 if(d.scheduledAt)e.append(element('small','','Planning local : '+d.scheduledAt.replace('T',' ')+' ('+d.timeZone+') · non programmé en ligne'));
 if(d.exportedAt)e.append(element('small','','Dernier export téléchargé : '+new Date(d.exportedAt).toLocaleString('fr-FR')));
 if(d.destinations.length)e.append(element('small','','Destinations souhaitées : '+d.destinations.map(i=>destinations[i]?.name).filter(Boolean).join(', ')));
 const mod=element('button','','Modifier');mod.onclick=()=>{if(busy)return;record=structuredClone(d);dirty=false;populate();setStage(1);go('compose')};
 const exp=element('button','','Exporter le dossier ZIP');exp.onclick=()=>exportDraft(d);
 const log=element('button','','Noter un lien manuel');log.disabled=d.status!=='ready';log.onclick=()=>addManualLink(d);
 const del=element('button','','Supprimer');del.onclick=async()=>{if(busy||!confirm('Supprimer ce dossier et ses fichiers uniquement de cet appareil ?'))return;try{await transaction(s=>s.delete(d.id));await refresh();render();msg('#manageStatus','Dossier local supprimé.')}catch(e){msg('#manageStatus','Suppression impossible : '+e.message)}};
 e.append(mod,exp,log,del);
 const links=element('div','contact-links');Object.entries(d.links||{}).forEach(([channel,data])=>{links.append(makeLink(data.url,(destinations[channel]?.name||channel)+' · lien saisi manuellement, non vérifié'))});if(links.childElementCount)e.append(links);
 box.append(e)
 })
}
function addManualLink(d){
 const valid=d.destinations.filter(key=>compatible(key,d));let key=prompt('Destination de la publication déjà faite manuellement : '+valid.join(', '),valid[0]||'web');
 if(key===null)return;key=key.trim().toLowerCase();if(!valid.includes(key)){msg('#manageStatus','Destination invalide.');return}
 const value=prompt('Collez le lien HTTPS de la publication réelle. Ce lien sera enregistré comme saisi, non vérifié.');if(!value)return;
 try{
 const url=new URL(value.trim());if(url.protocol!=='https:'||url.username||url.password)throw new Error();
 const host=url.hostname.toLowerCase();const ok=key==='web'?host==='easybusinessos.com'&&url.pathname.startsWith('/cese/'):key==='facebook'?['facebook.com','www.facebook.com','m.facebook.com','fb.watch'].includes(host):key==='youtube'?['www.youtube.com','youtube.com','youtu.be'].includes(host):['www.tiktok.com','tiktok.com','vm.tiktok.com'].includes(host);
 if(!ok)throw new Error(); if(key==='tiktok'&&host!=='vm.tiktok.com'&&!url.pathname.startsWith('/@ce..saintet.leter/'))throw new Error();
 const updated={...d,links:{...d.links,[key]:{url:url.href,enteredAt:new Date().toISOString(),verification:'manual-unverified'}},updatedAt:new Date().toISOString()};
 transaction(s=>s.put(updated)).then(refresh).then(()=>{render();msg('#manageStatus','Lien enregistré. La publication n’a pas été vérifiée par CESE Média.')}).catch(e=>msg('#manageStatus',e.message))
 }catch{msg('#manageStatus','Lien HTTPS non valide pour cette destination.')}
}
const CRC_TABLE=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=(c&1)?0xedb88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
async function crc(blob){let c=0xffffffff;for(let i=0;i<blob.size;i+=MB*4){const a=new Uint8Array(await blob.slice(i,i+MB*4).arrayBuffer());for(let j=0;j<a.length;j++)c=CRC_TABLE[(c^a[j])&255]^(c>>>8)}return (c^0xffffffff)>>>0}
const strBytes=s=>new TextEncoder().encode(s);
function safeName(s){return s.replace(/[^\p{L}\p{N}._ -]/gu,'_').replace(/^\.+/,'').slice(-120)||'fichier'}
function header(size){const a=new Uint8Array(size),d=new DataView(a.buffer);return {a,w16:(i,v)=>d.setUint16(i,v,true),w32:(i,v)=>d.setUint32(i,v,true)}}
async function makeZip(entries){
 const local=[],central=[];let offset=0,centralSize=0;
 for(const {name,blob} of entries){
 const filename=strBytes(name),checksum=await crc(blob),n=blob.size,l=header(30),c=header(46);
 l.w32(0,0x04034b50);l.w16(4,20);l.w16(6,0x800);l.w16(8,0);l.w32(14,checksum);l.w32(18,n);l.w32(22,n);l.w16(26,filename.length);
 c.w32(0,0x02014b50);c.w16(4,20);c.w16(6,20);c.w16(8,0x800);c.w16(10,0);c.w32(16,checksum);c.w32(20,n);c.w32(24,n);c.w16(28,filename.length);c.w32(42,offset);
 local.push(l.a,filename,blob);central.push(c.a,filename);offset+=l.a.length+filename.length+n;centralSize+=c.a.length+filename.length;
 }
 const end=header(22);end.w32(0,0x06054b50);end.w16(8,entries.length);end.w16(10,entries.length);end.w32(12,centralSize);end.w32(16,offset);
 return new Blob([...local,...central,end.a],{type:'application/zip'})
}
async function exportDraft(d){
 if(busy)return;busy=true;msg('#manageStatus','Préparation de la sauvegarde ZIP…');
 try{
 const files=d.files.map((f,i)=>({name:'originaux/'+String(i+1).padStart(2,'0')+'-'+safeName(f.name),blob:f.blob}));
 if(d.thumb)files.push({name:'miniature-'+safeName(d.thumb.name),blob:d.thumb.blob});
 const metadata={schema:'cese-media-export-v1',appVersion:VERSION,id:d.id,type:d.type,title:d.title,body:d.body,reference:d.reference,
 albumCategory:d.type==='album'?d.albumCategory:null,featured:d.featured,consentConfirmed:!!d.consent,intendedDestinations:d.destinations,plannedAtLocal:d.scheduledAt||null,timeZone:d.timeZone,
 localStatus:d.status,automaticallyPublished:false,manualLinks:d.links||{},files:files.map(f=>({path:f.name,bytes:f.blob.size,mime:f.blob.type})),createdAt:d.createdAt,exportedAt:new Date().toISOString()};
 const metadataBlob=new Blob([JSON.stringify(metadata,null,2)],{type:'application/json'});
 const note=new Blob(['CESE Média Studio · sauvegarde locale\nLe dossier contient des originaux et peut comporter des données personnelles : ne partagez qu’avec l’équipe autorisée.\nAucun contenu n’a été envoyé automatiquement. Vérifiez les permissions avant toute publication.\n'],{type:'text/plain;charset=utf-8'});
 const zip=await makeZip([{name:'publication.json',blob:metadataBlob},{name:'LISEZ-MOI.txt',blob:note},...files]);
 const a=element('a');a.download='CESE-'+safeName(d.title).slice(0,50)+'-'+d.id.slice(-8)+'.zip';const u=URL.createObjectURL(zip);a.href=u;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000);
 const updated={...d,exportedAt:new Date().toISOString(),updatedAt:new Date().toISOString()};await transaction(s=>s.put(updated));await refresh();render();msg('#manageStatus','Dossier ZIP téléchargé. Aucun envoi en ligne effectué.')
 }catch(e){msg('#manageStatus','Export impossible : '+e.message)}finally{busy=false}
}
function renderAccounts(){const cards=$('#accountCards');cards.replaceChildren();Object.values(destinations).forEach(c=>{const art=element('div','link-card');art.append(element('strong','',c.name),element('small','',c.detail));if(c.url)art.append(makeLink(c.url,c===destinations.web?'Adresse prévue (déploiement à venir)':'Ouvrir le profil officiel'));cards.append(art)})}
async function storageInfo(){try{const e=await navigator.storage?.estimate?.();const persisted=await navigator.storage?.persisted?.();$('#storageInfo').textContent=(e?.usage!==undefined?bytesText(e.usage)+' utilisés sur cet appareil. ':'')+(persisted?'Stockage persistant accordé.':'Stockage local : pensez à exporter vos dossiers.')}catch{$('#storageInfo').textContent='Estimation non disponible sur cet appareil.'}}
$('#persist').onclick=async()=>{try{let ok=await navigator.storage?.persist?.();globalMessage(ok?'Stockage persistant accordé par le navigateur.':'Le navigateur n’a pas accordé le stockage persistant. Exportez les dossiers.');storageInfo()}catch{globalMessage('Stockage persistant non disponible.')}};
window.addEventListener('beforeunload',e=>{if(dirty&&!$('#compose').hidden){e.preventDefault();e.returnValue=''}});
async function init(){
 go('home');try{
 db=await dbOpen();let existing=await all();
 // Les anciennes maquettes ne conservaient que les champs textuels. Import ponctuel, sans promettre des fichiers absents.
 let legacy=[];try{legacy=JSON.parse(localStorage.getItem('cese-media-v2')||'[]')}catch{}
 if(Array.isArray(legacy)&&legacy.length){
  const ids=new Set(existing.map(d=>d.id)), migrated=legacy.slice(0,200).filter(x=>x&&types[x.type]&&typeof x.title==='string'&&x.title.trim()).map((x,i)=>({...fresh(x.type),id:'legacy-'+i+'-'+x.title.slice(0,40),title:x.title.slice(0,180),body:typeof x.body==='string'?x.body.slice(0,50000):'',reference:typeof x.reference==='string'?x.reference.slice(0,180):'',featured:!!x.featured,albumCategory:x.albumCategory||'other'})).filter(x=>!ids.has(x.id));
  if(migrated.length)await transaction(s=>migrated.forEach(d=>s.put(d)));
  localStorage.removeItem('cese-media-v2')
 }
 await refresh();if(!$('#manage').hidden)render()
 }catch(e){globalMessage('Stockage local indisponible : '+e.message+'. Cette session ne peut pas enregistrer de fichiers.')}
 if(location.protocol!=='file:'&&'serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});
}
init();
