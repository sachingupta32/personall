'use strict';
const $=s=>document.querySelector(s), key='pgfit-v2', view=$('#view'), modal=$('#modal');
const paths={
today:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
workouts:'M3 8v8 M6 5v14 M18 5v14 M21 8v8 M6 12h12 M1 12h2 M21 12h2',
food:'M4 3v6q0 3 4 3t4-3V3 M8 3v18 M19 3q-4 4-4 11h4 M19 3v18',
progress:'M3 3v18h18 M7 15l4-5 4 2 6-8',
hair:'M12 2Q5 10 5 14a7 7 0 0 0 14 0Q19 10 12 2 M9 14q0 3 3 3',
settings:'M3 7h4m4 0h10M3 17h10m4 0h4 M11 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0 M17 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
plus:'M12 5v14M5 12h14',close:'M6 6l12 12M18 6L6 18',arrow:'M4 12h16m-6-6 6 6-6 6',sleep:'M21 14A9 9 0 0 1 10 3a9 9 0 1 0 11 11Z',weight:'M5 3h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2V5q0-2 2-2 M7 9q5-5 10 0 M12 11l2-3'};
const icon=(k,n=20)=>'<svg aria-hidden="true" width="'+n+'" height="'+n+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>';
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const labels={today:'Today',workouts:'Workouts',food:'Food',progress:'Progress',hair:'Hair care',settings:'Settings'};
const plan='Chair squats · 2–3 × 8–12\nIncline push-ups · 2–3 × 6–12\nBackpack rows · 2–3 × 8–12 per side\nBackpack hip hinges · 2–3 × 8–12\nPlank · 2–3 × 15–30 seconds';
const defaults=()=>({version:1,settings:{protein:80,goalWeight:55,sessions:3},checks:{},hairChecks:{},daily:{},workouts:[],measurements:[],photos:[],plan:'',foodNote:'',hairNote:''});
const date=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
const day=()=>date(new Date()), display=d=>new Date(d+'T12:00').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});
const record=x=>x&&typeof x==='object'&&!Array.isArray(x);
function validate(v){
 const okDate=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&date(new Date(s+'T12:00'))===s;
 const numeric=(x,max)=>typeof x==='number'&&x>0&&x<=max;
 const s=v.settings;
 if(v.version!==1||!s||!numeric(s.protein,500)||!numeric(s.goalWeight,400)||!numeric(s.sessions,7)||!Number.isInteger(s.sessions))throw Error();
 for(const k of ['plan','foodNote','hairNote'])if(typeof v[k]!=='string')throw Error();
 for(const k of ['checks','hairChecks','daily'])if(k!=='daily'||k in v){
 if(!record(v[k])||!Object.entries(v[k]).every(([d,r])=>okDate(d)&&record(r)&&Object.values(r).every(x=>k==='daily'?typeof x==='number'&&x>=0&&x<=10000:typeof x==='boolean')))throw Error()}
 for(const k of ['workouts','measurements','photos'])if(!Array.isArray(v[k])||!v[k].every(x=>record(x)&&okDate(x.date)&&(k==='photos'?typeof x.src==='string'&&/^data:image\/(jpeg|jpg|png|gif|webp|avif|bmp|heic);base64,/i.test(x.src):typeof x.note==='string'&&(k!=='measurements'||x.weight===''||numeric(+x.weight,400)))))throw Error();
 return {...defaults(),...v};
}
let data=defaults(),blocked=false,timer;
function tell(m){$('#notice').textContent=m;clearTimeout(timer);timer=setTimeout(()=>$('#notice').textContent='',3500)}
try{const raw=localStorage.getItem(key);if(raw)data=validate(JSON.parse(raw))}catch{blocked=true}
function update(fn,msg='Saved',restore=false){
 try{if(blocked&&!restore)throw Error();const draft=structuredClone(data);
 for(const k of ['foodNote','hairNote']){const f=$('[name="'+k+'"]');if(f)draft[k]=f.value}
 fn(draft);localStorage.setItem(key,JSON.stringify(draft));data=draft;blocked=false;modal.close();render();tell(msg)}
 catch{modal.close();render();tell('Could not save. Check browser storage or export a backup.')}
}
const art=()=>`<svg class="art" viewBox="0 0 360 320" aria-hidden="true">
<defs><linearGradient id="metal" x2="0" y2="1"><stop stop-color="#20231f"/><stop offset=".18" stop-color="#656c60"/><stop offset=".29" stop-color="#383d34"/><stop offset=".56" stop-color="#10130f"/><stop offset=".88" stop-color="#272b24"/><stop offset="1" stop-color="#070907"/></linearGradient><radialGradient id="cap" cx=".3" cy=".25" r=".8"><stop stop-color="#474c42"/><stop offset="1" stop-color="#10130e"/></radialGradient><pattern id="grip" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M0 0l5 5M5 0L0 5" stroke="#adb49f" stroke-opacity=".42"/></pattern></defs>
<g fill="none" stroke="#435225" opacity=".22">${Array.from({length:12},(_,i)=>'<ellipse cx="187" cy="160" rx="'+(110+i*10)+'" ry="'+(105+i*10)+'" transform="rotate(-34 187 160)"/>').join('')}</g>
<g transform="translate(180 161) rotate(-34)"><rect x="-100" y="-17" width="200" height="34" rx="6" fill="url(#metal)"/><rect x="-63" y="-16" width="126" height="32" fill="url(#grip)"/>
${[-128,-100,-72,73,101,129].map((x,i)=>{let r=[62,75,68,68,75,62][i];return '<g transform="translate('+x+' 0)"><path d="M-14 -'+r+'h28a25 '+r+' 0 0 1 0 '+2*r+'h-28a25 '+r+' 0 0 1 0 -'+2*r+'" fill="url(#metal)" stroke="#151912"/><ellipse cx="14" rx="25" ry="'+r+'" fill="url(#cap)" stroke="#626859"/><ellipse cx="15" rx="19" ry="'+(r-10)+'" fill="none" stroke="#0b0f08" stroke-width="3"/></g>'}).join('')}
<ellipse cx="146" rx="12" ry="27" fill="#11150f" stroke="#636957"/><ellipse cx="149" rx="7" ry="17" fill="#909781"/><ellipse cx="151" rx="5" ry="13" fill="#272c24"/></g></svg>`;
const route=()=>Object.hasOwn(labels,location.hash.slice(1))?location.hash.slice(1):'today';
document.querySelectorAll('.logo').forEach(el=>el.innerHTML='<svg width="35" height="30" viewBox="0 0 35 30" fill="currentColor"><path d="M0 26 10 4h7L7 26zm10 0L20 4h7L17 26zm10 0 7-15h7l-7 15z"/></svg>PG Fit');
const button=(a,t,c='btn')=>`<button class="${c}" data-do="${a}">${t}</button>`;
const card=(t,b,a='')=>`<article class="card"><div class="spread"><h2>${t}</h2>${a}</div>${b}</article>`;
const bar=(v,m)=>`<div class="track"><i style="width:${Math.min(100,100*v/m)}%"></i></div>`;
const check=(group,k,t)=>`<div class="item"><label class="check"><input type="checkbox" data-group="${group}" data-name="${k}" ${data[group][day()]?.[k]?'checked':''}><span>${t}</span></label></div>`;
const habits=['Workout or movement','Protein goal','Water','Sleep routine'];
const metricNames={protein:'Protein',water:'Water',sleep:'Sleep'};
const units={protein:'g',water:'ml',sleep:'h'};
const limits={protein:500,water:10000,sleep:24};
function metrics(){return '<div class="metrics">'+Object.keys(units).map((k,i)=>{
const val=data.daily[day()]?.[k],goal=k==='protein'?data.settings.protein:null;
return `<article class="card metric" style="--accent:${['#c5fa72','#85ceff','#c3acf9'][i]}"><div class="spread"><div class="row"><span class="tile">${icon(['food','hair','sleep'][i])}</span><b>${metricNames[k]}</b></div><button class="round" aria-label="Log ${k}" data-do="${k}">${icon('plus',17)}</button></div><div class="value">${val??'—'} <small>${goal?'/ '+goal:''} ${units[k]}</small></div></article>`}).join('')+'</div>'}
function week(){
let start=new Date();start.setHours(12,0,0,0);start.setDate(start.getDate()-(start.getDay()+6)%7);
let days=[],n=0;
for(let i=0;i<7;i++){let d=date(start),count=data.workouts.filter(x=>x.date===d).length;n+=count;days.push(`<div class="day ${d===day()?'current':''} ${count?'done':''}">${'MTWTFSS'[i]}<span>${count?'✓':start.getDate()}</span></div>`);start.setDate(start.getDate()+1)}
return card('This week','<div class="week">'+days.join('')+'</div><div class="spread"><b>'+n+' / '+data.settings.sessions+' sessions</b><small>Weekly goal</small></div>'+bar(n,data.settings.sessions));
}
function history(k){return data[k].map((x,i)=>({...x,i})).sort((a,b)=>b.date.localeCompare(a.date)).map(x=>`<div class="item"><div><b>${display(x.date)} ${x.weight?' · '+esc(x.weight)+' kg':''}</b><div class="sub note">${esc(x.note)}</div></div>${button('delete-'+k+'-'+x.i,'Delete','danger')}</div>`).join('')||'<p>No entries yet.</p>'}
function today(){
let n=habits.filter(k=>data.checks[day()]?.[k]).length,logged=data.workouts.some(x=>x.date===day());
return `<div class="grid"><article class="hero">${art()}<div><div class="eyebrow">${logged?'Session logged':'Your training plan'}</div><h2>${data.plan?'My workout':'Full body'}</h2><p>${(data.plan||plan).split('\n').filter(Boolean).length} movements</p>${button('start',logged?'View workout':'Start workout'+' '+icon('arrow',17))}</div></article>${week()}</div>${metrics()}<div class="grid">${card('Daily habits',habits.map(k=>check('checks',k,k)).join(''),'<div class="ring" style="--fraction:'+n*25+'%"><span>'+n+'/4</span></div>')}${card('Recent activity',data.workouts.concat(data.measurements).sort((a,b)=>b.date.localeCompare(a.date)).slice(0,3).map(x=>'<div class="item"><div><b>'+(x.weight?esc(x.weight)+' kg':x.weight===''?'Measurement':'Workout')+'</b><small class="sub">'+display(x.date)+'</small></div></div>').join('')||'<p class="space">Your workouts and weigh-ins will appear here.</p>'+button('weight','Log first weigh-in','action'))}</div>`;
}
const field=(label,k,value='',type='text',attrs='')=>`<label class="field">${label}<input name="${k}" type="${type}" value="${esc(value)}" ${attrs}></label>`;
const notes=(k,t)=>`<label class="field">${t}<textarea name="${k}">${esc(data[k])}</textarea></label>`;
function chart(){
const a=data.measurements.filter(x=>+x.weight).sort((x,y)=>x.date.localeCompare(y.date)).slice(-20);
if(!a.length)return '<p>Add your first weigh-in to start tracking.</p>';
let w=a.map(x=>+x.weight),lo=Math.min(...w),hi=Math.max(...w),pts=w.map((v,i)=>[8+i*384/Math.max(1,w.length-1),hi===lo?60:110-(v-lo)*100/(hi-lo)]);
return '<div class="value">'+w.at(-1)+' <small>kg / '+data.settings.goalWeight+' kg target</small></div>'+(a.length===1?'<p>Add one more weigh-in to see a trend.</p>':'<svg class="chart" viewBox="0 0 400 120" role="img" aria-label="Weight by entry in kilograms"><path d="M0 10h400M0 60h400M0 110h400" stroke="#414740"/><polyline points="'+pts.map(p=>p.join(',')).join(' ')+'" fill="none" stroke="#c5fa72" stroke-width="3"/>'+pts.map(([x,y],i)=>'<circle cx="'+x+'" cy="'+y+'" r="4" fill="#c5fa72"><title>'+a[i].date+' · '+w[i]+' kg</title></circle>').join('')+'</svg><div class="spread"><small>'+display(a[0].date)+'</small><small>'+display(a.at(-1).date)+'</small></div>');
}
const screens={today,
workouts:()=>'<div class="grid"><div class="stack">'+card('Training plan','<p>Warm up for five minutes with a walk, arm circles and easy squats.</p>'+(data.plan||plan).split('\n').filter(Boolean).map((s,i)=>'<div class="item"><div class="row"><span class="tile">'+(i+1)+'</span>'+esc(s)+'</div></div>').join('')+'<p class="space">Rest between sets. When the top of the rep range feels comfortable with good form, add a rep or a little weight.</p>'+button('session','Log session'),button('plan','Edit plan','action'))+'</div><div class="stack">'+week()+card('Session history',history('workouts'))+'</div></div>',
food:()=>metrics()+'<div class="grid">'+card('Meal journal',notes('foodNote','Meals, digestion and foods that worked for you')+button('foodNote','Save journal'))+card('PG meal ideas','<p>Start with rice or roti, add dal or eggs and a vegetable you enjoy. Adjust portions to your appetite and tolerance.</p><h3>Supplements</h3><p>Mix protein powder with water if that suits you. Check the labels on omega-3 and multivitamins for serving instructions.</p>')+'</div>'+card('Daily log',Object.keys(data.daily).sort().reverse().map(d=>'<div class="item"><b>'+display(d)+'</b><small>'+Object.keys(units).filter(k=>k in data.daily[d]).map(k=>metricNames[k]+' '+data.daily[d][k]+' '+units[k]).join(' · ')+'</small></div>').join('')||'<p>Use the + buttons to record today’s totals.</p>'),
progress:()=>'<div class="grid"><div class="stack">'+card('Weight trend',chart(),button('weight','Add entry','action'))+card('Measurements',history('measurements'))+'</div><div class="stack">'+card('Progress photos','<p>Photos are resized and saved in this browser. Backups include them.</p><label class="field">Add photo<input type="file" accept="image/*" id="photo"></label><div class="photos">'+data.photos.map((x,i)=>'<div><img src="'+esc(x.src)+'" alt="Progress on '+x.date+'"><div class="spread"><small>'+display(x.date)+'</small>'+button('delete-photos-'+i,'Delete','danger')+'</div></div>').join('')+'</div>')+'</div></div>',
hair:()=>'<div class="grid"><div class="stack">'+card('Today’s routine',check('hairChecks','shampoo','Shampoo')+check('hairChecks','conditioner','Conditioner')+notes('hairNote','Scalp notes, products and changes')+button('hairNote','Save notes'))+card('Wash history',Object.keys(data.hairChecks).sort().reverse().filter(d=>Object.values(data.hairChecks[d]).some(Boolean)).map(d=>'<div class="item">'+display(d)+'<small>'+['shampoo','conditioner'].filter(k=>data.hairChecks[d][k]).join(' · ')+'</small></div>').join('')||'<p>Check off a wash to record it here.</p>')+'</div>'+card('Hair & scalp care','<p>Try shampooing two or three times a week to start. Adjust for sweat, oiliness and comfort.</p><h3>On wash days</h3><p>Massage gentle shampoo into the scalp with your fingertips. Rinse with lukewarm water, condition the lengths and ends, then rinse and pat dry.</p><h3>Between washes</h3><p>Bathe as usual. If you suspect hard water, try a softer final rinse when practical. Persistent itching, redness, pain or hair loss deserves a dermatologist’s advice.</p>')+'</div>',
settings:()=>'<div class="grid">'+card('Personal targets','<form id="targets">'+field('Daily protein (g)','protein',data.settings.protein,'number','min="1" max="500" required')+field('Target weight (kg)','goalWeight',data.settings.goalWeight,'number','min="1" max="400" step=".1" required')+field('Sessions per week','sessions',data.settings.sessions,'number','min="1" max="7" required')+'<button class="btn">Save targets</button></form>')+card('Data & privacy','<p>Logs stay in this browser. Download a backup before changing devices, switching versions or clearing browser data.</p>'+button('export','Download backup','mini')+'<label class="field space">Restore from a JSON backup<input type="file" id="restore" accept=".json,application/json"></label><small>Restoring replaces your current entries after confirmation. Keep backups private.</small>')+'</div>'};
function render(){
const r=route();
$('nav').innerHTML=Object.entries(labels).map(([k,v])=>'<a href="#'+k+'" '+(r===k?'aria-current="page"':'')+'>'+icon(k)+v+'</a>').join('');
view.innerHTML=(blocked?'<p class="danger">Saved data is unavailable. Check storage permissions or restore a valid backup in Settings. Existing data has been left untouched.</p>':'')+'<header><div><div class="eyebrow">'+new Date().toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'})+'</div><h1>'+(r==='today'?'Daily overview':labels[r])+'</h1></div>'+button('quick',icon('plus',17)+' Quick log')+'</header>'+screens[r]();
}
function popup(t,body,submit){
 modal.innerHTML='<form><div class="spread"><h2>'+t+'</h2><button type="button" aria-label="Close" class="round" data-do="close">'+icon('close')+'</button></div>'+body+(submit?'<button class="btn space">Save</button>':'')+'</form>';
 modal.querySelector('form').onsubmit=e=>{e.preventDefault();if(submit)submit(Object.fromEntries(new FormData(e.target)))};
 if(!modal.open)modal.showModal()
}
const when=()=>field('Date','date',day(),'date','required max="'+day()+'"');
document.addEventListener('click',e=>{
const b=e.target.closest('[data-do]');if(!b)return;e.preventDefault();const a=b.dataset.do;
if(a==='close')return modal.close();
if(a==='start'){location.hash='workouts';return}
if(a==='quick')return popup('Quick log','<div class="stack space">'+['session','weight','protein','water','sleep'].map((k,i)=>button(k,['Workout','Weight & measurements','Protein','Water','Sleep'][i],'mini')).join('')+'</div>');
if(Object.hasOwn(units,a))return popup(metricNames[a],field('Today’s total ('+units[a]+')',a,data.daily[day()]?.[a]??'','number','required min="0" step=".1" max="'+limits[a]+'"'),v=>update(d=>{(d.daily[day()]??={})[a]=+v[a];if(a==='protein')(d.checks[day()]??={})['Protein goal']=+v[a]>=d.settings.protein}));
if(a==='plan')return popup('Edit plan','<label class="field">One movement per line<textarea name="plan" style="height:220px">'+esc(data.plan||plan)+'</textarea></label><small>Clear to restore the default plan.</small>',v=>update(d=>d.plan=v.plan.trim()));
if(a==='session')return popup('Log workout',when()+'<label class="field">Exercises, sets and reps<textarea name="note" required style="height:170px">'+esc(data.plan||plan)+'</textarea></label>',v=>{if(!v.note.trim())return;update(d=>{d.workouts.unshift(v);(d.checks[v.date]??={})[habits[0]]=true},'Workout logged')});
if(a==='weight')return popup('New measurement',when()+field('Weight (kg)','weight','','number','min="1" max="400" step=".1"')+'<label class="field">Measurements or notes<textarea name="note"></textarea></label>',v=>{if(!v.weight&&!v.note.trim())return alert('Enter a weight or note.');update(d=>d.measurements.unshift(v))});
if(a==='foodNote'||a==='hairNote')return update(d=>d[a]=$('[name="'+a+'"]').value);
if(a.startsWith('delete-')){const [,k,i]=a.split('-');if(confirm('Remove this entry?'))update(d=>d[k].splice(+i,1),'Entry removed')}
if(a==='export'){let l=document.createElement('a');l.href=URL.createObjectURL(new Blob([blocked?localStorage.getItem(key):JSON.stringify(data)],{type:'application/json'}));l.download='PG-Fit-'+day()+'.json';l.click();setTimeout(()=>URL.revokeObjectURL(l.href),2000)}
});
document.addEventListener('submit',e=>{if(e.target.id!=='targets')return;e.preventDefault();let v=new FormData(e.target);update(d=>{for(let k of ['protein','goalWeight','sessions'])d.settings[k]=+v.get(k)})});
document.addEventListener('change',async e=>{
let el=e.target;
if(el.dataset.group){const note=$('[name="hairNote"]')?.value;update(d=>{(d[el.dataset.group][day()]??={})[el.dataset.name]=el.checked;if(note!==undefined)d.hairNote=note});return}
const f=el.files?.[0];if(!f)return;
try{
 if(el.id==='restore'){let v=validate(JSON.parse(await f.text()));if(confirm('Replace all current data with this backup?'))update(d=>Object.assign(d,v),'Backup restored',true)}
 if(el.id==='photo'){let img=await createImageBitmap(f),c=document.createElement('canvas'),s=Math.min(1,1000/Math.max(img.width,img.height));c.width=Math.max(1,Math.round(img.width*s));c.height=Math.max(1,Math.round(img.height*s));c.getContext('2d').drawImage(img,0,0,c.width,c.height);img.close();const src=c.toDataURL('image/jpeg',.8);update(d=>d.photos.unshift({date:day(),src}),'Photo saved')}
}catch{tell(el.id==='restore'?'Invalid backup. Current data unchanged.':'Could not read this photo. Try JPEG or PNG.')}el.value='';
});
document.addEventListener('focusout',e=>{if(['foodNote','hairNote'].includes(e.target.name)&&!blocked){const k=e.target.name;try{const d={...data,[k]:e.target.value};localStorage.setItem(key,JSON.stringify(d));data=d}catch{tell('Could not save notes. Check available storage.')}}});
window.addEventListener('hashchange',()=>{modal.close();render();scrollTo(0,0)});
let shown=day();setInterval(()=>{if(shown!==day()&&!modal.open&&!document.activeElement.matches('input,textarea')){shown=day();render()}},30000);
render();
if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol))navigator.serviceWorker.register('./sw.js').catch(()=>tell('Offline mode unavailable.'));
