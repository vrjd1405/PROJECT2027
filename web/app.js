'use strict';
const KEY='project2027-personal-v1';
const subjects=['Probability & Statistics','OOPS C/C++','Computation Structures','Applied Chemistry','Spanish','Other'];
const defaults=[
 ['Protect sleep','Daily','Well-being'],['Review class notes','Daily','Academics'],['Phone-free study block','Daily','Discipline'],['Drink water regularly','Daily','Hydration'],['Regular meals & nourishing snacks','Daily','Nutrition'],['Enjoy movement or recovery','Daily','Activity'],['Morning & evening personal care','Daily','Personal care'],['Record expenses','Daily','Finance'],['Read for 10 minutes','Daily','Reading'],['Plan tomorrow’s top 3','Daily','Discipline'],['Review subjects and self-test','Weekly','Academics'],['Practise coding','Weekly','Career'],['Practise public speaking','Weekly','Communication'],['Connect with family or friends','Weekly','Relationships'],['Review and reset the week','Weekly','Discipline']
];
const roadmap=[['January','Foundation','Sleep, regular hydration, screen time'],['February','Academic consistency','Focused study and weekly self-testing'],['March','Strength & stamina','Enjoy movement, recovery and technique'],['April','Exam readiness','Practice papers and active recall'],['May','Technical growth','Coding fundamentals and certification'],['June','Project development','Improve one flagship project'],['July','Communication','English and public speaking'],['August','Career development','Portfolio and internship preparation'],['September','Academic improvement','Work on challenging topics'],['October','Financial habits','Track spending and plan savings'],['November','Exam preparation','Revision and mock assessments'],['December','Annual reflection','Review learning and plan 2028']];
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const dateKey=(d=new Date())=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
const dateObj=s=>new Date(s+'T12:00:00');
const addDays=(s,n)=>{let d=dateObj(s);d.setDate(d.getDate()+n);return dateKey(d)};
const weekStart=s=>addDays(s,-((dateObj(s).getDay()+6)%7));
const weekDates=s=>Array.from({length:7},(_,i)=>addDays(weekStart(s),i));
const fmtDate=s=>dateObj(s).toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
const fresh=()=>({habits:defaults.map((h,i)=>({id:'h'+i,name:h[0],frequency:h[1],category:h[2]})),days:{},weeks:{},goals:[{id:'a2',name:'Prepare upcoming weekday classes',kind:'Academic',done:false,note:'Weekend revision and self-tests.'},{id:'c1',name:'Complete one quality certification each quarter',kind:'Career',done:false,note:'Choose relevant student-friendly learning.'},{id:'c2',name:'Improve a portfolio project',kind:'Career',done:false,note:'One meaningful project at a time.'},{id:'c3',name:'Record a short public speaking practice',kind:'Growth',done:false,note:'Explain one concept clearly.'}],roadmap:roadmap.map(m=>({name:m[1],note:m[2],done:false})),studyGoal:120,screenGoal:120,timer:null});
function load(){try{const raw=localStorage.getItem(KEY);return raw?{...fresh(),...JSON.parse(raw)}:fresh()}catch{return fresh()}}
let state=load(),selected=dateKey(),page='Overview',timerDraft=25,subjectDraft=subjects[0],storageOK=true;
const $=s=>document.querySelector(s),esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function day(d=selected){return state.days[d]||{checks:{},water:[],study:[],sleep:[],screen:[],meals:[],activity:[],expenses:[],growth:[],notes:''}}
function mutDay(d=selected){return state.days[d]??=(day(d))}
function week(d=selected){return state.weeks[weekStart(d)]||{checks:{},reflection:''}}
function mutWeek(d=selected){return state.weeks[weekStart(d)]??=week(d)}
function save(){try{localStorage.setItem(KEY,JSON.stringify(state));storageOK=true;queueCloud();$('#save').textContent='● Saved locally'}catch{storageOK=false;$('#save').textContent='Not saved — storage unavailable'}}
function sum(arr,key){return (arr||[]).reduce((n,x)=>n+(Number(x[key])||0),0)}
const total=(type,key,d=selected)=>sum(day(d)[type],key);
const hours=n=>n===0?'0 min':n<60?n+' min':Math.floor(n/60)+'h'+(n%60?' '+n%60+'m':'');
const liters=n=>(n/1000).toFixed(2)+' L';
const money=n=>'₹'+n.toLocaleString('en-IN',{maximumFractionDigits:2});
const head=(title,sub='')=>'<div class="pageheading"><h1>'+title+'</h1><p>'+sub+'</p></div>';
const section=(title,sub='',action='')=>'<div class="sectiontitle"><div><h2>'+title+'</h2>'+(sub?'<p>'+sub+'</p>':'')+'</div>'+action+'</div>';
const button=(label,action,cls='secondary')=>'<button class="'+cls+'" data-action="'+esc(action)+'">'+esc(label)+'</button>';
const card=(title,content,cls='',action='')=>'<section class="card '+cls+'"><div class="cardhead"><h2>'+title+'</h2>'+action+'</div>'+content+'</section>';
const grid=html=>'<div class="grid">'+html+'</div>';
const empty=msg=>'<div class="empty">'+msg+'</div>';
const note=text=>'<div class="notice">'+text+'</div>';
const pct=(v,m)=>Math.min(100,Math.round(v/Math.max(1,m)*100));
const bar=p=>'<div class="progress"><i style="width:'+p+'%"></i></div>';
function checkCount(f,d=selected){let list=state.habits.filter(h=>h.frequency===f),checks=f==='Weekly'?week(d).checks:day(d).checks;return [list.filter(h=>checks[h.id]).length,list.length]}
function habitList(f,limit=100){let checks=f==='Daily'?day().checks:week().checks;return state.habits.filter(h=>h.frequency===f).slice(0,limit).map(h=>'<div class="habitrow '+(checks[h.id]?'checked':'')+'"><input type="checkbox" id="check-'+h.id+'" data-check="'+h.id+'" '+(checks[h.id]?'checked':'')+'><label for="check-'+h.id+'">'+esc(h.name)+'<small>'+esc(h.category)+'</small></label><button class="iconbtn" data-action="editHabit:'+h.id+'" aria-label="Edit '+esc(h.name)+'">✎</button></div>').join('')||empty('Add a habit that fits your routine.')}
function records(type,desc){let arr=day()[type]||[];return arr.length?arr.map(r=>'<div class="logrow"><div>'+desc(r)+'</div><button class="iconbtn" data-action="editLog:'+type+':'+r.id+'" aria-label="Edit record">✎</button><button class="iconbtn" data-action="deleteLog:'+type+':'+r.id+'" aria-label="Delete record">×</button></div>').join(''):empty('No entries for this date yet.')}
const descs={water:r=>'<strong>'+esc(r.amount)+' ml</strong><small>'+esc(r.note||'Water')+'</small>',study:r=>'<strong>'+esc(r.subject)+' · '+hours(r.minutes)+'</strong><small>'+esc(r.note==='Focus timer'?'Study':r.note||'Study')+'</small>',sleep:r=>'<strong>'+esc(r.amount)+' hours</strong><small>'+esc(r.note||'Sleep')+'</small>',screen:r=>'<strong>'+esc(r.category)+' · '+hours(r.minutes)+'</strong><small>'+esc(r.note||'Recreational use')+'</small>',meals:r=>'<strong>'+esc(r.category)+' · '+esc(r.name)+'</strong><small>'+esc(r.note||'')+'</small>',activity:r=>'<strong>'+esc(r.category)+(r.minutes?' · '+hours(r.minutes):'')+'</strong><small>'+esc(r.note||'')+'</small>',expenses:r=>'<strong>'+esc(r.name)+' · '+money(+r.amount)+'</strong><small>'+esc(r.category)+'</small>',growth:r=>'<strong>'+esc(r.category)+' · '+hours(r.minutes)+'</strong><small>'+esc(r.note||'')+'</small>'};
function logs(type,title,cls=''){return card(title,records(type,descs[type]),cls,button('+ Add','log:'+type,'primary'))}
function ring(n,m,label='Daily progress'){let percent=m?pct(n,m):0;return '<div class="ring-wrap"><div class="ring '+(m&&n===m?'complete':'')+'" style="--progress:'+percent+'%" role="img" aria-label="'+esc(label)+': '+percent+' percent"><div><strong>'+percent+'<span>%</span></strong><small>'+esc(label)+'</small></div></div><div class="ring-caption">'+n+' of '+m+' habits complete</div></div>'}
function habits(){let [a,b]=checkCount('Daily'),[c,d]=checkCount('Weekly');return head('Habit planner','Edit your daily and weekly routines as your schedule changes.')+grid(card('Daily · '+a+'/'+b,ring(a,b)+habitList('Daily'),'wide',button('+ Add habit','addHabit','primary'))+card('Weekly · '+c+'/'+d,ring(c,d,'This week')+habitList('Weekly'),'third'))+section('Week at a glance','Tap a cell to update that day’s habits.')+card('Daily habit history','<div class="tablewrap"><table class="weektable"><thead><tr><th>Habit</th>'+weekDates(selected).map(d=>'<th>'+dateObj(d).toLocaleDateString('en-IN',{weekday:'short'})+'<br>'+d.slice(8)+'</th>').join('')+'</tr></thead><tbody>'+state.habits.filter(h=>h.frequency==='Daily').map(h=>'<tr><td>'+esc(h.name)+'</td>'+weekDates(selected).map(d=>'<td><button class="'+(day(d).checks[h.id]?'yes':'')+'" data-action="cell:'+d+':'+h.id+'" aria-label="'+esc(h.name)+' '+d+'">'+(day(d).checks[h.id]?'✓':'·')+'</button></td>').join('')+'</tr>').join('')+'</tbody></table></div>','full')}
function goalList(kind){let goals=state.goals.filter(g=>kind.includes(g.kind));return goals.map(g=>'<div class="habitrow"><input type="checkbox" id="goal-'+g.id+'" data-goal="'+g.id+'" '+(g.done?'checked':'')+'><label for="goal-'+g.id+'">'+esc(g.name)+'<small>'+esc(g.note)+'</small></label><button class="iconbtn" data-action="editGoal:'+g.id+'" aria-label="Edit goal">Edit</button></div>').join('')||empty('Add a goal.')}
const snacks=['Banana or apple','Roasted chana & peanuts','Boiled eggs','Curd with fruit','Mixed nuts','Sundal','Peanut butter sandwich','Buttermilk','Chips or biscuits'];
function meals(){return head('Meals & snacks','Regular meals and a variety of enjoyable, nourishing foods.')+grid(card('Plan or log meals',records('meals',descs.meals),'wide',button('+ Meal','log:meals','primary'))+card('Hostel-friendly options','<p class="sub">Pick a snack you enjoy, whenever hungry.</p><div class="snacks">'+snacks.map(s=>button(s,'snack:'+s)).join('')+'</div>','third'))+note('Keep breakfast, lunch and dinner regular. Choose a variety of foods; favourite snacks are welcome. Water, milk and buttermilk are drink options.')}
function planDays(){return ['Any day',...weekDates(selected).map(d=>dateObj(d).toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short'}))]}
function planDialog(id){
 const list=mutWeek().plan??=[],item=list.find(x=>x.id===id),days=planDays()
 dialog(item?'Edit activity':'Plan an activity',[field('name','Activity or recovery',item?.name||''),select('when','When',days[item?.index||0],days),noteField(item?.note)],data=>{
 const entry={name:data.name,index:days.indexOf(data.when),note:data.note}
 if(item)Object.assign(item,entry);else list.push({...entry,id:uid()})
 },item?()=>list.splice(list.indexOf(item),1):null)
}
function activity(){
 const days=planDays(),list=week().plan||[],ds=weekDates(selected)
 const plan=list.slice().sort((a,b)=>a.index-b.index).map(x=>'<div class="logrow"><div><small>'+days[x.index]+'</small><strong>'+esc(x.name)+'</strong><small>'+esc(x.note)+'</small></div>'+button('Edit','plan:'+esc(x.id))+'</div>').join('')
 const goals=state.goals.filter(g=>g.kind==='Fitness')
 return head('Activity & recovery','Plan a week or log an activity whenever you feel like it.')+'<div class="weekbar">'+button('Previous week','week:-7')+'<b>'+days[1]+' – '+days[7]+', '+ds[6].slice(0,4)+'</b>'+button('Next week','week:7')+'</div>'+grid(card('Weekly plan',plan||empty('Nothing planned. You can leave this week open.'),'',button('+ Activity','plan','primary'))+card('Fitness goals',goals.length?goalList(['Fitness']):empty('Add a goal when you’re ready. Goals stay here across weeks.'),'',button('+ Goal','addGoal:Fitness','primary'))+logs('activity','Activity log · '+fmtDate(selected),'full'))+'<p class="sub">Use Edit to change or delete an item. Planning an activity leaves your actual log unchanged.</p>'
}
function expenses(){let n=val(selected,'expenses','amount')||0;return head('Expenses','Know where your money goes and make intentional choices.')+grid(card('Spent on selected date','<div class="bigvalue">'+money(n)+'</div><div class="sub">Week total: '+money(weekDates(selected).reduce((v,d)=>v+(val(d,'expenses','amount')||0),0))+'</div>','third')+logs('expenses','Transactions','wide'))}
function career(){return head('Career & personal growth','Develop technical skills, communicate clearly, and make space for people and interests.')+grid(card('Project & certification goals',goalList(['Career']),'',button('+ Goal','addGoal:Career','primary'))+card('Personal growth goals',goalList(['Growth']),'',button('+ Goal','addGoal:Growth','primary'))+logs('growth','Coding, reading & speaking log','full'))+note('Aim for a few coding sessions weekly, one quality certification each quarter, short public-speaking practice and reading for enjoyment. During exams, academics and rest take priority.')}
function road(){return head('2027 roadmap','A new focus each month, with flexibility to carry habits forward.')+'<div class="roadmap">'+state.roadmap.map((m,i)=>'<section class="month '+(dateObj(selected).getMonth()===i?'current':'')+'"><span class="eyebrow">'+roadmap[i][0]+'</span><h3>'+esc(m.name)+'</h3><p>'+esc(m.note)+'</p><div class="actions"><button class="secondary" data-action="monthDone:'+i+'">'+(m.done?'✓ Reflected':'Mark reflected')+'</button>'+button('Edit','editMonth:'+i)+'</div></section>').join('')+'</div>'}
function oldSettings(){return head('Settings & data','Your logs are stored in this browser. Export a backup to keep them safe.')+grid(card('Personal plans','<div class="schedule"><div><b>Study</b>'+hours(state.studyGoal)+' '+button('Edit','studyGoal')+'</div><div><b>Screen</b>'+hours(state.screenGoal)+' '+button('Edit','screenGoal')+'</div></div>','')+card('Local backup','<p class="sub">Download a JSON copy or restore a previously exported Project 2027 backup. Import replaces current records.</p><div class="actions">'+button('Export backup','export','primary')+button('Import backup','import')+'</div><input type="file" id="importFile" accept=".json,application/json" hidden>',''))}
const pages={'Overview':overview,'Habits':habits,'Calendar':calendar,'Meals & snacks':meals,'Activity':activity,'Expenses':expenses,'Career & growth':career,'Roadmap':road,'Weekly review':review,Settings:settings};
function go(p){if(!pages[p])return;page=p;if(p==='Overview')selected=dateKey();render();window.scrollTo(0,0)}
function toast(msg){const e=$('#toast');e.textContent=msg;e.style.display='block';clearTimeout(toast.t);toast.t=setTimeout(()=>e.style.display='none',2200)}
const field=(name,label,value='',type='text',opts={})=>({name,label,value,type,...opts});
function dialog(title,fields,fn,deleteFn){$('#dialogtitle').textContent=title;$('#fields').innerHTML=fields.map(f=>'<div class="field"><label for="f-'+f.name+'">'+esc(f.label)+'</label>'+(f.type==='select'?'<select id="f-'+f.name+'" name="'+f.name+'">'+f.options.map(o=>'<option '+(o===f.value?'selected':'')+'>'+esc(o)+'</option>').join('')+'</select>':f.type==='textarea'?'<textarea id="f-'+f.name+'" name="'+f.name+'" rows="3">'+esc(f.value)+'</textarea>':'<input id="f-'+f.name+'" name="'+f.name+'" type="'+f.type+'" value="'+esc(f.value)+'" '+(f.required===false?'':'required')+' '+(f.min!==undefined?'min="'+f.min+'"':'')+' '+(f.max!==undefined?'max="'+f.max+'"':'')+' '+(f.step?'step="'+f.step+'"':'')+' >')+'</div>').join('')+(deleteFn?'<button type="button" class="secondary" id="deleteItem">Delete item</button>':'');if(deleteFn)$('#deleteItem').onclick=()=>{if(confirm('Delete this item?')){$('#dialog').close();deleteFn();save();render()}};$('#dialogform').onsubmit=e=>{e.preventDefault();const data=Object.fromEntries(new FormData(e.target));fn(data);$('#dialog').close();save();render();toast(storageOK?'Saved':'Could not save locally')};$('#dialog').showModal()}
const noteField=v=>field('note','Notes (optional)',v||'','textarea',{required:false});
const select=(name,label,v,opts)=>field(name,label,v||opts[0],'select',{options:opts});
const number=(name,label,v,min,max,step=1)=>field(name,label,v,'number',{min,max,step});
function logFields(type,r={}){switch(type){case'water':return [number('amount','Water (ml)',r.amount??250,1,2000),noteField(r.note)];case'study':return [select('subject','Subject',r.subject||subjectDraft,subjects),number('minutes','Minutes',r.minutes??25,0,1440),noteField(r.note)];case'sleep':return [number('amount','Hours slept',r.amount??8,0.25,24,.25),noteField(r.note)];case'screen':return [select('category','Activity',r.category,['Instagram / Reels','YouTube','Gaming','Browsing','Other recreation']),number('minutes','Minutes',r.minutes??30,0,1440),noteField(r.note)];case'meals':return [select('category','Meal type',r.category,['Breakfast','Lunch','Dinner','Snack','Drink']),field('name','Food or drink',r.name||''),noteField(r.note)];case'activity':return [field('category','Activity or recovery',r.category||''),field('minutes','Minutes (optional)',r.minutes??'','number',{min:0,max:1440,required:false}),noteField(r.note)];case'expenses':return [field('name','Description',r.name||'Daily spending'),number('amount','Amount (₹)',r.amount??0,0,10000000,.01),select('category','Category',r.category,['Food','Transport','Academic','Personal','Other'])];case'growth':return [select('category','Category',r.category,['Coding','Certification','Public speaking','Reading','Family / friends','Other']),number('minutes','Minutes',r.minutes??10,1,1440),noteField(r.note)]}}
function logDialog(type,r={}){dialog((r.id?'Edit ':'Add ')+({water:'water',study:'study time',sleep:'sleep',screen:'screen time',meals:'meal or snack',activity:'activity or rest',expenses:'expense',growth:'growth session'}[type]),logFields(type,r),data=>{for(let k of ['amount','minutes'])if(k in data)data[k]=Number(data[k]);let arr=mutDay()[type];if(r.id){let i=arr.findIndex(x=>x.id===r.id);arr[i]={...data,id:r.id}}else arr.push({...data,id:uid()})})}
function habitDialog(h={}){dialog(h.id?'Edit habit':'Add habit',[field('name','Habit',h.name||''),select('frequency','Frequency',h.frequency,['Daily','Weekly']),field('category','Category',h.category||'Personal')],data=>{if(h.id)Object.assign(h,data);else state.habits.push({...data,id:uid()})},h.id?()=>state.habits=state.habits.filter(x=>x.id!==h.id):null)}
function goalDialog(g={},kind='Academic'){dialog(g.id?'Edit goal':'Add goal',[field('name','Goal',g.name||''),...((g.kind||kind)==='Fitness'?[]:[select('kind','Category',g.kind||kind,['Academic','Career','Growth'])]),noteField(g.note)],data=>{data.kind??=g.kind||kind;if(g.id)Object.assign(g,data);else state.goals.push({...data,id:uid(),done:false})},g.id?()=>state.goals=state.goals.filter(x=>x.id!==g.id):null)}
function validBackup(x){return x&&[...(Array.isArray(x.habits)?x.habits:[]),...(Array.isArray(x.goals)?x.goals:[])].every(i=>/^[a-zA-Z0-9_-]+$/.test(i.id))&&Array.isArray(x.habits)&&Array.isArray(x.goals)&&Array.isArray(x.roadmap)&&x.roadmap.length===12&&x.days&&typeof x.days==='object'&&x.weeks&&typeof x.weeks==='object'&&Object.values(x.days).every(d=>d.checks&&['water','study','sleep','screen','meals','activity','expenses','growth'].every(k=>Array.isArray(d[k])))}
async function importFile(e){const f=e.target.files[0];if(!f)return;try{const x=JSON.parse(await f.text());if(!validBackup(x))throw Error('Invalid backup');if(confirm('Replace all current Project 2027 data with this backup?')){state={...fresh(),...x,timer:null};clean();save();render();toast('Backup restored')}}catch{toast('Invalid Project 2027 backup')}}
document.addEventListener('click',e=>{let b=e.target.closest('[data-page],[data-action]');if(!b)return;if(b.dataset.page){go(b.dataset.page);return}let [a,p,q]=b.dataset.action.split(':');switch(a){case'plan':return planDialog(p);case'restoreCloud':return pullCopy();case'cloud':toggleSync();return;case'remind':setReminder();return;case'openDay':selected=p;page='Overview';break;case'period':period=p;break;case'move':selected=shift(selected,+p,page==='Calendar'?'Month':period);break;case'theme':state.dark=!state.dark;break;case'print':return window.print();case'link':return linkFile();case'sync':return syncFile();case'chart':lines=!lines;break;case'now':selected=dateKey();break;case'week':selected=addDays(selected,+p);break;case'goto':return go(p);case'addHabit':return habitDialog();case'editHabit':return habitDialog(state.habits.find(h=>h.id===p));case'cell':{let c=mutDay(p).checks;c[q]=!c[q];break}case'log':return logDialog(p);case'editLog':return logDialog(p,day()[p].find(r=>r.id===q));case'deleteLog':if(confirm('Delete this entry?'))mutDay()[p]=day()[p].filter(r=>r.id!==q);else return;break;case'water':mutDay().water.push({id:uid(),amount:Number(p),note:'Water'});break;case'snack':return logDialog('meals',{category:'Snack',name:p});case'addGoal':return goalDialog({},p);case'editGoal':return goalDialog(state.goals.find(g=>g.id===p));case'editMonth':{let m=state.roadmap[+p];return dialog('Edit '+roadmap[+p][0],[field('name','Focus',m.name),noteField(m.note)],data=>Object.assign(m,data))}case'monthDone':state.roadmap[+p].done=!state.roadmap[+p].done;break;case'studyGoal':case'screenGoal':return dialog('Edit personal plan',[number('minutes','Minutes per day',state[a],15,720,15)],data=>state[a]=+data.minutes);case'reflect':mutWeek().reflection=$('#reflection').value;break;case'export':{let url=URL.createObjectURL(new Blob([JSON.stringify(state,null,2)],{type:'application/json'}));let a=document.createElement('a');a.href=url;a.download='Project-2027-backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);return}case'import':return $('#importFile').click();default:return}save();render()});
document.addEventListener('change',e=>{let t=e.target;if(t.dataset.check){let h=state.habits.find(h=>h.id===t.dataset.check);(h.frequency==='Daily'?mutDay():mutWeek()).checks[h.id]=t.checked;save();render()}else if(t.dataset.goal){state.goals.find(g=>g.id===t.dataset.goal).done=t.checked;save();render()}else if(t.id==='date'&&t.value){selected=t.value;render()}});
$('#close').onclick=$('#cancel').onclick=()=>$('#dialog').close();
function clean(){state.goals=state.goals.filter(g=>g.id!=='a1'||!g.name.includes('9.5'));state.timer=null;for(let h of state.habits)if(h.id==='h1'&&h.name==='Complete planned focused study')h.name='Review class notes'}
const metrics=[
 ['sleep','Sleep','amount','☾'],['study','Study time','minutes','▤'],['water','Water','amount','◉'],['expenses','Expenses','amount','₹'],['screen','Total screen time','minutes','▯'],['distraction','Distracting time','minutes','']
]
function pretty(k,v){if(v===null)return '—';if(k==='expenses')return money(v);if(k==='water')return Math.round(v)+' ml';return hours(Math.round(k==='sleep'?60*v:v))}
function stats(k,key,d=selected){
 const dates=weekDates(d),values=dates.map(t=>day(t)[k].length?total(k,key,t):null),all=values.filter(x=>x!==null),count=all.length,sum=all.reduce((a,b)=>a+b,0)
 return {dates,values,count,sum:count?sum:null,avg:count?sum/count:null}
}
let lines=false,period='Week',linked,baseline
const tabs={Overview:'Today','Weekly review':'Analytics',Habits:'Habits',Calendar:'Calendar',Settings:'Settings'}
const paths=['M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11Z','M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14','M12 2C9 7 5 11 5 15a7 7 0 0 0 14 0c0-4-4-8-7-13Z','M4 5h15v4H4a2 2 0 0 1 0-4ZM2 7v12h19V9h-2m2 4h-6v3h6','M6 2h12v20H6Zm5 17h2','M12 2a10 10 0 1 0 .01 0M12 7v6l4 2']
const icon=i=>'<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="'+paths[i]+'"/></svg>'
function val(d,k,key){let r=day(d);if(r.daily&&k in r.daily)return r.daily[k];if(k==='screen'||k==='distraction')return null;return r[k]?.length?total(k,key,d):null}
function num(k,v,unit,max,step=1){v=v==null?null:Number(v);return '<label class="num"><input aria-label="'+k+'" name="'+k+'" type="number" min="0" max="'+max+'" step="'+step+'" placeholder="—" value="'+(v??'')+'">'+unit+'</label>'}
function row([k,title,key],i){let v=val(selected,k,key),mins=k==='sleep'?Math.round(v*60):v
return '<div class="entry"><span class="tile">'+icon(i)+'</span><div class="entryname">'+title+(k==='distraction'?'<small>Optional · included above</small>':'')+'</div>'+(k==='water'?num(k,v,'ml',99999):k==='expenses'?num(k,v,'₹',1e8,.01):num(k+'Hours',v==null?null:Math.floor(mins/60),'h',24)+num(k+'Minutes',v==null?null:mins%60,'m',59))+'</div>'}
function choice(k,label,opts){return '<label>'+label+'<select name="'+k+'"><option value="">Choose</option>'+opts.map(o=>'<option '+(day()[k]===o?'selected':'')+'>'+o+'</option>').join('')+'</select></label>'}
function overview(){let r=day(),[n,m]=checkCount('Daily')
return '<section class="banner"><div><div class="kicker">'+fmtDate(selected)+'</div><h1>'+(selected===dateKey()?'Today':'Daily log')+'<em>.</em></h1><p>Welcome back, Jaggu.</p>'+'<div class="actions">'+button('View analytics','goto:Weekly review','primary')+button('Activity & recovery','goto:Activity')+'</div>'+'</div><div class="waves"></div>'+ring(n,m)+'</section><div class="home">'+card('Daily totals','<form id="daily">'+metrics.map(row).join('')+(r.screen.length?'<small>Earlier recreational log · '+hours(sum(r.screen,'minutes'))+' (separate from total)</small>':'')+'<p id="validation" role="status"></p><div class="choices">'+choice('mood','Mood',['Great','Good','Okay','Low','Difficult'])+choice('energy','Energy',['High','Medium','Low'])+choice('movement','Activity',['Walk','Strength','Sports','Mobility','Rest','Other'])+'</div><label class="field">Journal<textarea name="notes" rows="2" placeholder="How was your day?">'+esc(r.notes)+'</textarea></label><button class="primary">Save daily report</button></form>')+'<div>'+card('Daily habits',habitList('Daily'),'checklist',button('+ Habit','addHabit'))+card('Additional logs','<div class="extras">'+['Meals & snacks','Expenses','Career & growth','Roadmap'].map(k=>button(k,'goto:'+k)).join('')+'</div><p class="sub">An entered expense total overrides itemised spending for this day. Clear it to use the itemised sum.</p>')+'</div></div>'}
function commit(f){
let data=Object.fromEntries(new FormData(f)),next={}
for(let [k] of metrics){let h=data[k+'Hours'],m=data[k+'Minutes'];if(k in data){if(data[k]!=='')next[k]=+data[k]}else if(h||m){let v=Number(h)*60+Number(m);if(v>1440)return 'Time must be within 24 hours.';next[k]=k==='sleep'?v/60:v}}
if(next.distraction!=null&&(next.screen==null||next.distraction>next.screen))return 'Include distracting time in your total screen time.'
let r=mutDay();if(!r.daily?.expenses&&r.daily?.expenses!==0&&r.expenses.length&&next.expenses===sum(r.expenses,'amount'))delete next.expenses;r.daily=next;for(let k of ['notes','energy','mood','movement'])r[k]=data[k];save();return storageOK?'':'Unable to save locally.'
}
function bindForm(){let f=$('#daily');if(!f?.elements)return
let write=()=>{let error=f.checkValidity()?commit(f):'Check the highlighted values.';$('#validation').textContent=error;return !error}
f.oninput=write;f.onsubmit=e=>{e.preventDefault();if(write()){render();toast('Daily report saved')}}}
function shift(d,n,p){let t=dateObj(d);if(p==='Day'||p==='Week')return addDays(d,n*(p==='Week'?7:1));t.setDate(1);t.setMonth(t.getMonth()+n*(p==='Year'?12:1));return dateKey(t)}
function dates(d,p){if(p==='Day')return [d];if(p==='Week')return weekDates(d);let a=d.slice(0,7)+'-01';if(p==='Year')a=d.slice(0,4)+'-01-01';let end=shift(a,1,p),arr=[];for(;a<end;a=addDays(a,1))arr.push(a);return arr}
function summary(ds,k,key){let values=ds.map(d=>val(d,k,key)),a=values.filter(v=>v!=null),sum=a.length?a.reduce((x,y)=>x+y,0):null;return {values,sum,count:a.length,avg:a.length?sum/a.length:null}}
function trend([k,title,key],ds,prev){
let s=summary(ds,k,key),b=summary(prev,k,key),diff=s.avg-b.avg,annual=period==='Year',points=annual?Array.from({length:12},(_,i)=>summary(ds.filter(d=>dateObj(d).getMonth()===i),k,key).avg):s.values,max=Math.max(1,...points)
let bars=points.map((v,i)=>{let label=annual?new Date(2027,i,1).toLocaleString('en',{month:'short'}):ds[i];return '<button class="column" data-action="openDay:'+(annual?selected.slice(0,4)+'-'+String(i+1).padStart(2,'0')+'-01':ds[i])+'" aria-label="'+label+' '+pretty(k,v)+'" title="'+label+' · '+pretty(k,v)+'"><span>'+ (points.length<=7?pretty(k,v):'')+'</span><i style="height:'+(v==null?0:Math.max(2,74*v/max))+'px"></i><small>'+(annual?label:points.length<=7?dateObj(label).toLocaleDateString('en',{weekday:'short'}):i%5===0?i+1:'')+'</small></button>'}).join('')
if(lines){
let plot=points.map((v,i)=>{if(v==null)return '';let x=(i+.5)*700/points.length,y=79-v*74/max
return (i&&points[i-1]!=null?'<line x1="'+((i-.5)*700/points.length)+'" y1="'+(79-points[i-1]*74/max)+'" x2="'+x+'" y2="'+y+'" stroke="#f8761c" stroke-width="3"/>':'')+'<circle cx="'+x+'" cy="'+y+'" r="4" fill="#ed6511"/>'}).join('')
bars='<svg class="graph" viewBox="0 0 700 85" preserveAspectRatio="none">'+plot+'</svg>'+bars}
let high=s.values.indexOf(Math.max(...s.values)),tip=s.count?'Highest on '+ds[high]+' · '+pretty(k,s.values[high]):'No entries in this period.'
return card(title,'<div class="summary"><div>Daily average<b>'+pretty(k,s.avg)+'</b></div><div>Total<b>'+pretty(k,s.sum)+'</b></div><div>Days logged<b>'+s.count+'/'+ds.length+'</b></div></div><div class="trend">'+bars+'</div><p>'+tip+'</p><div class="sub">Previous average '+pretty(k,b.avg)+(s.count&&b.count?' · '+(diff===0?'Unchanged':(diff>0?'+':'−')+pretty(k,Math.abs(diff))):'')+'</div>')}
function review(){
let ds=dates(selected,period),prev=dates(shift(selected,-1,period),period),cats=new Map()
for(let d of ds){let r=day(d);if(r.daily?.expenses!=null)cats.set('Daily totals',(cats.get('Daily totals')||0)+r.daily.expenses);else for(let e of r.expenses)cats.set(e.category,(cats.get(e.category)||0)+Number(e.amount))}
let sum=[...cats.values()].reduce((a,b)=>a+b,0),offset=0,stops=[],legend=[...cats].map(([name,v],i)=>{let c=['#ff7719','#6383da','#22a679','#b876cf','#edbd48','#7b878f'][i%6],start=offset;offset+=100*v/(sum||1);stops.push(c+' '+start+'% '+offset+'%');return '<p><i style="background:'+c+'"></i>'+esc(name)+' · '+money(v)+'</p>'}).join('')
return head('Analytics','Only logged days count towards each average. Zero counts as an entry.')+'<div class="actions filters">'+['Day','Week','Month','Year'].map(p=>button(p,'period:'+p,period===p?'primary':'secondary')).join('')+button(lines?'Show bars':'Show lines','chart')+button('Print / Save PDF','print')+'</div><div class="weekbar">'+button('Previous','move:-1')+'<b>'+ds[0]+' – '+ds.at(-1)+'</b>'+button('Next','move:1')+'</div>'+(period==='Year'?'<p>Each month shows its daily average.</p>':'')+insights(ds,prev)+grid(metrics.map(m=>trend(m,ds,prev)).join('')+card('Expense breakdown',sum?'<div class="pie" style="background:conic-gradient('+stops.join(',')+')"></div><div class="legend">'+legend+'</div>':'No spending recorded.')+card('Weekly reflection','<textarea id="reflection" rows="4">'+esc(week().reflection)+'</textarea>'+button('Save reflection','reflect')))}
function calendar(){let ds=dates(selected,'Month');return '<div class="weekbar">'+button('Previous','move:-1')+'<b>'+dateObj(selected).toLocaleDateString('en-IN',{month:'long',year:'numeric'})+'</b>'+button('Next','move:1')+'</div>'+card('Calendar','<p>Choose a date to edit its report. Green shows habit completion.</p><div class="cal">'+['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(x=>'<b>'+x+'</b>').join('')+ds.map((d,i)=>{let [n,m]=checkCount('Daily',d);return '<button data-action="openDay:'+d+'" style="'+(!i?'grid-column:'+((dateObj(d).getDay()+6)%7+1)+';':'')+'--p:'+pct(n,m)+'%">'+Number(d.slice(-2))+'<small>'+(state.days[d]?n+'/'+m:'—')+'</small></button>'}).join('')+'</div>','full')}
function settings(){return preferences()+oldSettings()+grid(card('Appearance',button(state.dark?'Switch to light':'Switch to AMOLED','theme')+'<p>To install, use your browser’s Install app or Add to Home Screen menu when available.</p>')+card('Sync via a shared file','<p>Choose a dedicated JSON backup in your own synced folder. Reconnect after reload. Use Sync before switching devices. Avoid simultaneous edits.</p>'+('showOpenFilePicker' in window?button('Connect file','link')+(linked?button('Sync now','sync'):''):'Use Export and Import in this browser.')))}
async function linkFile(){try{let [file]=await window.showOpenFilePicker({types:[{description:'Project 2027 backup',accept:{'application/json':['.json']}}]});let raw=await(await file.getFile()).text(),data=JSON.parse(raw);if(!validBackup(data))throw Error();if(!confirm('Load this file and replace local records? Cancel to keep your local records.'))return;linked=file;state={...fresh(),...data};clean();save();baseline=[raw,JSON.stringify(state)];render();toast('Connected')}catch(e){if(e.name!=='AbortError')toast('Choose a valid exported backup.')}}
async function syncFile(){try{let raw=await(await linked.getFile()).text(),here=JSON.stringify(state);if(raw!==baseline[0]){if(here!==baseline[1])return toast('Both copies changed. Export a backup before reconnecting.');let x=JSON.parse(raw);if(!validBackup(x))throw Error();state={...fresh(),...x};clean();save();baseline=[raw,JSON.stringify(state)];render()}else if(here!==baseline[1]){let out=await linked.createWritable();await out.write(here);await out.close();baseline=[here,here]}toast('Shared file up to date')}catch{toast('Sync failed. Check the file and access permissions.')}}
function render(){
if(document.documentElement)document.documentElement.className=state.dark?'dark':''
$('#nav').innerHTML=Object.entries(tabs).map(([k,v])=>'<button data-page="'+k+'" class="'+(page===k?'active':'')+'">'+v+'</button>').join('')
$('#date').value=selected;$('#crumb').textContent=page==='Overview'?'Daily dashboard':tabs[page]||page
$('#content').innerHTML=pages[page]();if(typeof document!=='undefined'&&document.activeElement)showStatus();if(page==='Settings')$('#importFile').addEventListener('change',importFile);if(page==='Overview')bindForm()
}
if(typeof navigator!=='undefined'&&'serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{})
const syncKey=KEY+'-sync',alarmKey=KEY+'-alarm'
let config=JSON.parse(localStorage.getItem(syncKey)||'null'),busy=false,syncDelay,syncMessage='',reminder=localStorage.getItem(alarmKey)||''
function showStatus(){
 let msg=!storageOK?'Storage unavailable':syncMessage||(config?(config.pending?'Changes pending':'Sync enabled'):'Saved locally')
 $('#save').textContent=msg
 if($('#syncstate'))$('#syncstate').textContent=msg
}
function remember(){localStorage.setItem(syncKey,JSON.stringify(config));showStatus()}
function queueCloud(){if(!config)return;config.pending=true;remember();clearTimeout(syncDelay);syncDelay=setTimeout(sync,1500)}
function toggleSync(){
 if(busy)return
 if(config){config=null;syncMessage='';remember();render();return}
 if(!confirm('Sync your full dashboard, including journal entries, to your private Project 2027 account? Enable this on each device you use.'))return
 config={first:true,pending:!!localStorage.getItem(KEY),revision:null};remember();render();sync()
}
async function sync(){
 if(!config||busy||typeof fetch==='undefined')return
 busy=true
 try{
 const res=await fetch('/api/backup',{cache:'no-store'})
 if(!res.ok)throw Error()
 const remote=await res.json()
 if(remote.data&&!validBackup(remote.data))throw Error()
 if(remote.revision!==config.revision){
 if(document.activeElement?.closest('form,textarea')||$('#dialog').open){syncMessage='Sync waiting';return}
 if(config.pending&&JSON.stringify(remote.data)!==JSON.stringify(state)){
 config=null;syncMessage='Sync paused · different copies';remember();render();alert('Both copies have edits. Your local data is safe. Export a backup in Settings before choosing the cloud copy.');return}
 if(!remote.data)throw Error()
 state={...fresh(),...remote.data};clean();localStorage.setItem(KEY,JSON.stringify(state));config.pending=false;config.revision=remote.revision;render()
 }
 if(config.pending||!remote.revision){
 const body=JSON.stringify({revision:config.revision,data:state}),snapshot=JSON.stringify(state)
 const put=await fetch('/api/backup',{method:'PUT',headers:{'Content-Type':'application/json'},body})
 if(!put.ok)throw Error()
 config.revision=(await put.json()).revision;config.pending=snapshot!==JSON.stringify(state)
 }
 config.first=false;syncMessage=config.pending?'Changes pending':'Synced';remember()
 }catch{syncMessage='Sync pending · retrying'}finally{busy=false;showStatus()}
}
async function pullCopy(){
 if(busy||!confirm('Replace local records with your cloud copy? Export your local backup first.'))return
 try{const r=await fetch('/api/backup',{cache:'no-store'}),x=await r.json()
 if(!r.ok||!validBackup(x.data))throw Error()
 localStorage.setItem(KEY+'-before-restore',JSON.stringify(state));state={...fresh(),...x.data};clean();localStorage.setItem(KEY,JSON.stringify(state));config={revision:x.revision,pending:false};syncMessage='Synced';remember();render()
 }catch{toast('No cloud copy available. Local records unchanged.')}}
function preferences(){return grid(card('Private cloud sync','<p id="syncstate" role="status"></p><p class="sub">Enable on each device. Offline changes upload on reconnect. Turning sync off leaves your private backup in place.</p><div class="actions">'+button(config?'Turn off sync':'Enable sync','cloud','primary')+button('Restore cloud copy','restoreCloud')+'</div>')+card('Daily check-in','<label>Local reminder time<input id="alarm" type="time" value="'+esc(reminder)+'"></label><p class="sub">While the dashboard is open, get a reminder here and a browser notification if permitted. Clear the time to turn it off.</p>'+button('Save reminder','remind')))}
async function setReminder(){
 reminder=$('#alarm').value;localStorage.setItem(alarmKey,reminder)
 if(reminder&&'Notification' in window&&Notification.permission==='default')try{await Notification.requestPermission()}catch{}
 toast(reminder?'Reminder saved for '+reminder:'Reminder off')
}
async function checkReminder(){
 const now=new Date(),today=dateKey(),at=now.toTimeString().slice(0,5)
 if(!reminder||at<reminder||localStorage.getItem(alarmKey+'sent')===today)return
 localStorage.setItem(alarmKey+'sent',today);toast('Time for your daily check-in')
 if(window.Notification?.permission==='granted')try{const reg=await navigator.serviceWorker.ready;await reg.showNotification('Project 2027',{body:'Time for your daily check-in.',tag:'daily'})}catch{}
}
function insights(ds,prev){
 let notes=[]
 for(let [k,title,key] of metrics){
 let a=summary(ds,k,key),b=summary(prev,k,key)
 if(a.count&&b.count&&a.avg!==b.avg)notes.push(title+' averaged '+pretty(k,Math.abs(a.avg-b.avg))+(a.avg>b.avg?' more':' less')+' per logged day than the previous '+period.toLowerCase()+' ('+a.count+' vs '+b.count+' days logged).')
 }
 let shared=ds.filter(d=>val(d,'screen','minutes')!=null&&val(d,'distraction','minutes')!=null),screen=summary(shared,'screen','minutes').sum
 if(screen)notes.unshift(Math.round(100*summary(shared,'distraction','minutes').sum/screen)+'% of screen time was marked distracting across '+shared.length+(shared.length===1?' day':' days')+' with both values.')
 let act=ds.filter(d=>day(d).movement||day(d).activity.length).length
 if(act)notes.push('Movement or recovery was logged on '+act+(act===1?' day.':' days.'))
 let full=ds.filter(d=>checkCount('Daily',d)[0]>0).length
 if(full)notes.push('You checked off habits on '+full+(full===1?' day.':' days.'))
 return '<section class="insights"><h2>Highlights</h2>'+(notes.length?'<ul>'+notes.map(n=>'<li>'+n+'</li>').join('')+'</ul>':'<p>Log both screen times or add entries in two periods to see comparisons here.</p>')+'</section>'
}
clean();render()
if(typeof window.addEventListener==='function'){
 window.addEventListener('online',sync);window.addEventListener('focus',sync)
 setInterval(()=>{if(!document.hidden)sync();checkReminder()},30000);sync();checkReminder()
}
