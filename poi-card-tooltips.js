// Reuse the After review Tooltip component (review.js) and .tp-review-tooltip styling.
(() => {
 if(document.getElementById('poi-name-tooltip'))return;
 const $$ = selector => [...document.querySelectorAll(selector)];
 const nameSelector='.tp-services-lot__name,.tp-services-row__name,.parking-poi-title';

 const tip=document.createElement('div');
 tip.id='poi-name-tooltip';tip.className='tp-review-tooltip';tip.setAttribute('role','tooltip');tip.hidden=true;
 document.body.append(tip);
 let owner=null,focusTimer=null;
 const canvas=document.createElement('canvas');
 function hideTip(){
   if(!owner)return;
   const ids=(owner.getAttribute('aria-describedby')||'').split(/\s+/).filter(id=>id && id!==tip.id);
   if(ids.length)owner.setAttribute('aria-describedby',ids.join(' '));else owner.removeAttribute('aria-describedby');
   owner=null;tip.hidden=true;
 }
 function clippedText(el){
   const css=getComputedStyle(el);
   if(!el.clientWidth || (css.textOverflow!=='ellipsis' && !(parseInt(css.webkitLineClamp)>0)))return '';
   if(el instanceof HTMLSelectElement){
     const label=el.selectedOptions[0]?.textContent || '';
     const ctx=canvas.getContext('2d');
     ctx.font=css.fontSize+' '+css.fontFamily;
     return ctx.measureText(label).width>el.clientWidth-parseFloat(css.paddingLeft)-parseFloat(css.paddingRight) ? label : '';
   }
   return el.scrollWidth>el.clientWidth || el.scrollHeight>el.clientHeight ? el.textContent.trim() : '';
 }
 function showTip(event){
   if (!(event.target instanceof Element) || !event.target.closest(nameSelector)) {hideTip();return;}
   for(let el=event.target;el && el!==document.body;el=el.parentElement){
     if(!(el instanceof HTMLElement))continue;
     const text=clippedText(el);
     if(!text)continue;
     if(el===owner && tip.textContent===text)return;
     hideTip();owner=el;tip.textContent=text;
     (el.closest('dialog[open]') || document.body).append(tip);
     tip.hidden=false;
     el.setAttribute('aria-describedby',[el.getAttribute('aria-describedby'),tip.id].filter(Boolean).join(' '));
     const r=el.getBoundingClientRect(),b=tip.getBoundingClientRect();
     tip.style.left=Math.max(12,Math.min(r.left,innerWidth-b.width-12))+'px';
     tip.style.top=Math.max(8,r.bottom+b.height+10<innerHeight?r.bottom+8:r.top-b.height-8)+'px';
     return;
   }
   hideTip();
 }
 $$(nameSelector).forEach(el=>el.removeAttribute('title'));
 document.addEventListener('mouseover',showTip);
 document.addEventListener('focusin',event=>{
   clearTimeout(focusTimer);
   showTip(event);
   focusTimer=setTimeout(()=>{
     if(document.activeElement===event.target)showTip(event);
   },50);
 });
 for(const name of ['mouseout','focusout'])document.addEventListener(name,event=>{
   if(name==='focusout')clearTimeout(focusTimer);
   if(owner && !owner.contains(event.relatedTarget))hideTip();
 });
 document.addEventListener('scroll',hideTip,true);
 document.addEventListener('keydown',event=>{if(event.key==='Escape'){clearTimeout(focusTimer);hideTip()}});
 window.addEventListener('resize',hideTip);
})();
