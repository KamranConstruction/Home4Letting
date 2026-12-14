const el=id=>document.getElementById(id), src=id=>'assets/'+id+'.webp';
function closeMenu(){
 el('nav').classList.remove('open');el('menu').setAttribute('aria-expanded','false')
}
el('menu').onclick=()=>el('menu').setAttribute('aria-expanded',el('nav').classList.toggle('open'));
document.addEventListener('click',e=>{if(!e.target.closest('#menu'))closeMenu()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu()});
function tabs(id,fn){
 const buttons=[...el(id).children];
 buttons.forEach((button,i)=>button.onclick=()=>{
   buttons.forEach(b=>b.setAttribute('aria-pressed',b===button));
   fn(i)
 });
 buttons[0].click()
}
const services=[
 ['Finding tenants','We advertise your property, handle enquiries, conduct viewings and check references.','You create the advert, reply to applicants, arrange viewings and check references.'],
 ['Tenancy and rent','We prepare tenancy documents, collect rent, arrange payments to you and manage renewals.','You prepare the paperwork, track incoming rent, follow up on late payments and handle renewals.'],
 ['Inspections and communication','We answer tenant questions, arrange routine inspections and flag issues for your attention.','You take tenant calls, agree inspection dates and record any issues you find.'],
 ['Repairs and maintenance','We assess reports, source quotes and coordinate access and repairs. You approve costs as agreed.','You find contractors, compare quotes, arrange access with tenants and check the work.']
];
tabs('service',i=>el('duties').innerHTML=services.map(s=>'<p><strong>'+s[0]+'</strong>'+s[i+1]+'</p>').join(''));
const rent=el('rent'),rate=el('rate'),slider=el('slider'),numbers=el('numbers');
let year=0;
const money=p=>(p/100).toLocaleString('en-GB',{style:'currency',currency:'GBP',minimumFractionDigits:p%100?2:0});
function calc(){
 if(!rent.value||!rent.validity.valid){numbers.textContent='Enter a monthly rent from £1 to £1,000,000, using up to two decimal places.';return}
 const months=year?12:1,monthly=Math.round(rent.value*100),gross=monthly*months,fee=Math.round(monthly*.08)*months,setup=year?20000:0;
 const diff=Math.round(monthly*Math.round(rate.value*100)/10000)*months-fee;
 const comparison=!rate.value||!rate.validity.valid?'Enter a rate from 0 to 100% with up to two decimal places.':diff===0?'Both management fees are the same.':'Our management fee is <strong>'+money(Math.abs(diff))+(diff>0?' lower':' higher')+'</strong> '+(year?'over 12 months':'per month')+' compared with '+Number(rate.value)+'%.';
 const line=(name,value)=>'<div class="row"><span>'+name+'</span><b>'+money(value)+'</b></div>';
 numbers.innerHTML='<small>Rent after '+(year?'first-year fees':'monthly management')+'</small><h2>'+money(gross-fee-setup)+'</h2>'+line('Rent received',gross)+line('Management (8%)',fee)+(year?line('Setup fee',setup):'')+'<p>'+comparison+'</p><small>'+(year?'Includes one £200 setup fee and assumes 12 full rent payments.':'The £200 setup fee is separate. Select First year to include it.')+' Before repairs, tax and other expenses.</small>';
}
tabs('period',i=>{year=i;calc()});
rent.oninput=()=>{slider.value=rent.value;calc()};rate.oninput=calc;slider.oninput=()=>{rent.value=slider.value;calc()};
const modal=document.querySelector('dialog');
function show(id,title){
 const img=modal.querySelector('img');img.src=src(id);img.alt=modal.querySelector('p').textContent=title;
 modal.showModal()
}
modal.querySelector('button').onclick=()=>modal.close();
modal.onclick=e=>{if(e.target===modal)modal.close()};
function tile(id,name,label=''){
 const b=document.createElement('button'),img=new Image();
 img.src=src(id);img.alt=name;img.loading='lazy';b.append(img);
 if(label){const span=document.createElement('span');span.textContent=label;b.append(span)}
 b.onclick=()=>show(id,name);return b
}
const projects=[
 ['bay','001','Large family home','The original brick house gained a wider frontage, dark window frames and a rendered finish.','After'],
 ['loft','003','Bungalow','The original bungalow with a loft room became a two-storey home with twin gables.','During finishing'],
 ['build','036','New build','From the timber roof frame to a completed pair of red-brick homes.','Completed']
];
tabs('projects',i=>{
 const [id,after,name,text,label]=projects[i],first=i===2?'Under construction':'Before';
 el('pair').replaceChildren(tile(id,name+' · '+first,first),tile(after,name+' · '+label,label));
 el('description').textContent=text;
 el('air').onclick=()=>show(id+'-air',name+' · Completed property viewed from above')
});
for(const [id,label] of [['004','Timber staircase with glass panels'],['017','Kitchen with island'],['024','Blue vanity and tiled bathroom'],['028','Walk-in shower'],['040','Covered front entrances'],['042','Detached home with a pitched porch']])el('gallery').append(tile(id,label));

const towns=[...document.querySelectorAll('.town')],area=el('area'),mapBox=area.parentElement;
let selected;
function hideArea(restore=false){
 if(!selected)return;
 selected.setAttribute('aria-expanded','false');
 area.hidden=true;
 if(restore)selected.focus();
 selected=null
}
function showArea(btn,i){
 if(selected===btn)return;
 hideArea();
 selected=btn;
 const town=btn.textContent.trim();
 btn.setAttribute('aria-expanded','true');
 el('townName').textContent=town+', '+(i===0||i===3?'Surrey':'Hampshire');
 el('localEnquiry').href='https://wa.me/447549458116?text='+encodeURIComponent('Hello Home4Letting, I have a property in '+town+' and would like to discuss your management service.');
 area.classList.toggle('upper',i>1);
 area.hidden=false
}
towns.forEach((btn,i)=>{
 let timer;btn.onpointerenter=e=>{if(e.pointerType==='mouse'&&!mapBox.contains(document.activeElement))timer=setTimeout(()=>showArea(btn,i),180)};btn.onpointerleave=()=>clearTimeout(timer);
 btn.onclick=()=>{showArea(btn,i);if(btn.matches(':focus-visible'))el('localEnquiry').focus()}
});
el('dismiss').onclick=()=>hideArea(true);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&selected)hideArea(mapBox.contains(document.activeElement))});
document.addEventListener('click',e=>{if(!e.target.closest('.town,#area'))hideArea()});
document.addEventListener('focusin',e=>{if(!mapBox.contains(e.target))hideArea()});
mapBox.onpointerleave=e=>{if(e.pointerType==='mouse'&&!mapBox.contains(document.activeElement))hideArea()};
