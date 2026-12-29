'use strict';
document.documentElement.classList.add('js');
const menu=document.getElementById('menu'),nav=document.getElementById('nav');
menu.addEventListener('click',()=>{const show=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(show))});
nav.addEventListener('click',e=>{if(e.target.matches('a')) {nav.classList.remove('open');menu.setAttribute('aria-expanded','false')}});
const slides=[...document.querySelectorAll('.slide')], dots=[...document.querySelectorAll('[data-slide]')]; let index=0;
function activate(i){index=(i+slides.length)%slides.length;slides.forEach((s,n)=>{s.classList.toggle('current',n===index);s.setAttribute('aria-hidden',String(n!==index))});dots.forEach((d,n)=>{d.classList.toggle('active',n===index);d.setAttribute('aria-current',String(n===index))})}
document.getElementById('prev').addEventListener('click',()=>activate(index-1));document.getElementById('next').addEventListener('click',()=>activate(index+1));dots.forEach(d=>d.addEventListener('click',()=>activate(Number(d.dataset.slide))));activate(0);
const buttons=[...document.querySelectorAll('[data-filter]')];buttons.forEach(b=>b.addEventListener('click',()=>{buttons.forEach(x=>{x.classList.toggle('active',x===b);x.setAttribute('aria-pressed',String(x===b))});document.querySelectorAll('[data-card]').forEach(c=>c.hidden=!(b.dataset.filter==='all'||b.dataset.filter===c.dataset.card))}));
const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('shown');observer.unobserve(e.target)}}),{threshold:.08});document.querySelectorAll('.reveal').forEach(s=>observer.observe(s));
