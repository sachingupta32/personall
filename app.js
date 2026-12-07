'use strict';
const $=id=>document.getElementById(id), key='pgfit-v2';
const defaults=()=>({version:1,settings:{protein:80,goalWeight:55,sessions:3},checks:{},hairChecks:{},workouts:[],measurements:[],photos:[],plan:'',foodNote:'',hairNote:''});
let data; try{data=Object.assign(defaults(),JSON.parse(localStorage.getItem(key)||'{}'));}catch{data=defaults();}
const date=()=>{let d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
function save(){try{localStorage.setItem(key,JSON.stringify(data));$('status').textContent='Saved on this device.';return true}catch(e){$('status').textContent='Could not save: browser storage may be full or unavailable.';return false}}
const sections={today:'Today',workouts:'Workouts',food:'Food',progress:'Progress',hair:'Hair care',settings:'Settings'};
for(const [id,label] of Object.entries(sections)){let b=document.createElement('button');b.textContent=label;b.onclick=()=>show(id);b.dataset.tab=id;$('nav').appendChild(b)}
function show(id){document.querySelectorAll('section').forEach(x=>x.classList.toggle('active',x.id===id));document.querySelectorAll('[data-tab]').forEach(x=>x.classList.toggle('active',x.dataset.tab===id));location.hash=id}
function render(){
 $('targets').textContent='Protein: '+data.settings.protein+' g/day · Target: '+data.settings.goalWeight+' kg · '+data.settings.sessions+' workouts/week';
 $('checks').replaceChildren();for(const name of ['Workout or movement','Protein goal','Water','Sleep routine']){let l=document.createElement('label'),c=document.createElement('input');c.type='checkbox';c.checked=!!data.checks[date()]?.[name];c.onchange=()=>{data.checks[date()]??={};data.checks[date()][name]=c.checked;save()};l.append(c,document.createTextNode(' '+name));$('checks').append(l)}
 for(const id of ['plan','foodNote','hairNote'])$(id).value=data[id]||'';
 for(const id of ['protein','goalWeight','sessions'])$(id).value=data.settings[id];
 document.querySelectorAll('[data-hair]').forEach(c=>{c.checked=!!data.hairChecks[date()]?.[c.dataset.hair];c.onchange=()=>{data.hairChecks[date()]??={};data.hairChecks[date()][c.dataset.hair]=c.checked;save()}});
 list('workHistory',data.workouts,x=>x.date+' — '+x.note,()=>save());
 list('measureHistory',data.measurements,x=>x.date+' — '+(x.weight?x.weight+' kg · ':'')+x.note,()=>save());
 $('photos').replaceChildren();data.photos.forEach((p,i)=>{let box=document.createElement('div'),im=document.createElement('img'),del=document.createElement('button');im.src=p.src;im.alt='Progress photo from '+p.date;del.textContent='Delete photo';del.onclick=()=>{if(confirm('Delete this photo?')){data.photos.splice(i,1);save();render()}};box.append(im,document.createTextNode(' '+p.date+' '),del);$('photos').append(box)})
}
function list(id,arr,format){$(id).replaceChildren();arr.forEach((item,i)=>{let div=document.createElement('div'),span=document.createElement('span'),del=document.createElement('button');div.className='entry';span.textContent=format(item)+' ';del.textContent='Delete';del.onclick=()=>{if(confirm('Delete this entry?')){arr.splice(i,1);save();render()}};div.append(span,del);$(id).append(div)})}
for(const [button,id] of [['savePlan','plan'],['saveFood','foodNote'],['saveHair','hairNote']])$(button).onclick=()=>{data[id]=$(id).value;save()};
$('saveSettings').onclick=()=>{let p=+$('protein').value,w=+$('goalWeight').value,s=+$('sessions').value;if(!(p>0&&p<=500&&w>0&&w<=400&&Number.isInteger(s)&&s>=1&&s<=7)){alert('Please enter valid targets.');return}data.settings={protein:p,goalWeight:w,sessions:s};save();render()};
$('addWorkout').onclick=()=>{let note=$('workNote').value.trim(),d=$('workDate').value;if(!note||!d){alert('Enter a date and session details.');return}data.workouts.unshift({date:d,note});$('workNote').value='';save();render()};
$('addMeasure').onclick=()=>{let w=$('weight').value,note=$('measureNote').value.trim(),d=$('measureDate').value;if(!d||(!w&&!note)||(w&&(+w<=0||+w>400))){alert('Enter a date and a valid weight or note.');return}data.measurements.unshift({date:d,weight:w,note});$('weight').value='';$('measureNote').value='';save();render()};
$('addPhoto').onclick=()=>{let f=$('photo').files[0];if(!f||!f.type.startsWith('image/')){alert('Choose an image.');return}if(f.size>1500000){alert('Choose an image smaller than 1.5 MB.');return}let r=new FileReader();r.onload=()=>{data.photos.unshift({date:date(),src:r.result});if(!save())data.photos.shift();render()};r.readAsDataURL(f)};
$('exportData').onclick=()=>{let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));a.download='pg-fit-backup-'+date()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)};
$('importData').onclick=async()=>{let f=$('importFile').files[0];if(!f){alert('Choose a backup file.');return}try{let v=JSON.parse(await f.text());if(v.version!==1||!v.settings||!Array.isArray(v.workouts)||!Array.isArray(v.measurements)||!Array.isArray(v.photos)||!v.checks||!v.hairChecks)throw Error('Invalid backup');if(!confirm('Replace all current data with this backup?'))return;let old=data;data=Object.assign(defaults(),v);if(!save())data=old;render()}catch{alert('This is not a valid PG Fit backup.')}};
$('workDate').value=$('measureDate').value=date();render();show(sections[location.hash.slice(1)]?location.hash.slice(1):'today');
if('serviceWorker'in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js').catch(()=>{});
