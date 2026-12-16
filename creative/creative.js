'use strict';
const form=document.getElementById('request-form');
const sector=document.getElementById('sector');
function selectSector(value){
  if(Array.from(sector.options).some(option=>option.value===value)) sector.value=value;
}
selectSector(new URLSearchParams(window.location.search).get('secteur')||'');
document.querySelectorAll('[data-sector]').forEach(link=>link.addEventListener('click',()=>selectSector(link.dataset.sector)));
form.addEventListener('submit',event=>{
  event.preventDefault();
  if(!form.reportValidity()) return;
  const name=document.getElementById('name').value.trim();
  const format=document.getElementById('format').value;
  const details=document.getElementById('details').value.trim();
  const message=['Bonjour Easy Services, je souhaite un devis pour une vidéo publicitaire.',name?'Nom / entreprise : '+name:'','Secteur : '+sector.options[sector.selectedIndex].text,'Format : '+format,'Projet : '+details].filter(Boolean).join('\n');
  window.location.href='https://wa.me/243818403779?text='+encodeURIComponent(message);
});
