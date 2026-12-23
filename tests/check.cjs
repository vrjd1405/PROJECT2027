const fs=require('fs'),vm=require('vm'),assert=require('assert');
const nodes=new Map(),stored=new Map(),events={};
function node(id){if(!nodes.has(id))nodes.set(id,{innerHTML:'',textContent:'',value:'',style:{},classList:{remove(){},toggle(){}},addEventListener(){},showModal(){},close(){},click(){}});return nodes.get(id)}
const context=vm.createContext({console,Date,Math,JSON,localStorage:{getItem:k=>stored.get(k),setItem:(k,v)=>stored.set(k,v)},document:{querySelector:node,getElementById:id=>node('#'+id),addEventListener:(k,f)=>events[k]=f,createElement:()=>node('generated')},window:{scrollTo(){}},confirm:()=>true,setInterval(){},setTimeout(){},clearTimeout(){},URL,Blob});
vm.runInContext(fs.readFileSync('web/app.js','utf8'),context);
const run=s=>vm.runInContext(s,context);
assert(node('#content').innerHTML.includes('there'));
for(const p of run('Object.keys(pages)')){run('go('+JSON.stringify(p)+')');assert(node('#content').innerHTML.length>200,p)}
run("selected='2027-01-04'; mutDay().water.push({id:'w',amount:500}); mutDay().study.push({id:'s',minutes:45,subject:'Spanish'}); mutDay().checks.h0=true; mutWeek().checks.h10=true; save()");
assert.equal(run("total('water','amount')"),500);assert.equal(run("checkCount('Daily')[0]"),1);assert.equal(run("checkCount('Weekly')[0]"),1);
assert.equal(run("total('water','amount','2027-01-05')"),0);
assert.equal(run("weekStart('2027-01-10')"),'2027-01-04');
assert.equal(run("weekDates(selected)[6]"),'2027-01-10');
assert(run("validBackup(JSON.parse(localStorage.getItem(KEY)))"));assert.equal(run("load().days['2027-01-04'].water[0].amount"),500);
function click(action){events.click({target:{closest:()=>({dataset:{action}})}})}
click('water:250');assert.equal(run("total('water','amount')"),750);
click('cell:2027-01-05:h0');assert(run("day('2027-01-05').checks.h0"));
run("mutDay('2027-01-05').study.push({minutes:75});mutDay().expenses.push({amount:0});mutDay('2027-01-05').expenses.push({amount:100})")
assert.equal(run("stats('study','minutes').avg"),60)
assert.equal(run("stats('expenses','amount').avg"),50)
assert.equal(run("stats('water','amount').avg"),750)
assert.equal(run("stats('screen','minutes').avg"),null)
run("go('Weekly review')")
assert(node('#content').innerHTML.includes('Daily average'))
run("go('Overview')");assert.equal(run('selected'),run('dateKey()'))
run("selected='2027-01-04';mutDay().daily={study:90,screen:180,distraction:40};save()")
assert.equal(run("summary(weekDates(selected),'study','minutes').avg"),82.5)
assert.equal(run("summary(weekDates(selected),'screen','minutes').sum"),180)
assert.equal(run("dates('2028-01-31','Year').length"),366)
assert.equal(run("dates('2027-02-28','Month').length"),28)
assert(!run("overview().includes('OOPS')"))
console.log('PASS')
run("go('Activity')")
assert(run("activity().includes('Nothing planned') && !activity().includes('supervised strength')"))
run("mutWeek().plan=[{id:'test',index:0,name:'Test plan'}];save()")
assert(run("activity().includes('Test plan') && activity().includes('Any day')"))
click('week:7');assert(!run("activity().includes('Test plan')"))
click('week:-7');assert(run("activity().includes('Test plan')"))
assert(run("day().activity.length===0"))
console.log('Weekly plan isolation and empty logs passed')
context.FormData=class{constructor(){return Object.entries(context.payload)}}
function submit(data){context.payload=data;node('#dialogform').onsubmit({preventDefault(){}})}
click('plan');submit({name:'Sample',when:'Any day',note:''})
let id=run('week().plan.at(-1).id')
click('plan:'+id);submit({name:'Changed',when:run('planDays()[2]'),note:''})
assert(run("week().plan.at(-1).index===2"));node('#deleteItem').onclick()
assert.equal(run("week().plan.length"),1)
click('addGoal:Fitness');submit({name:'Test goal',note:''});let gid=run('state.goals.at(-1).id')
assert(run("activity().includes('Test goal')"))
click('editGoal:'+gid);submit({name:'Edited',note:''})
assert(run("activity().includes('Edited')"))
click('editGoal:'+gid);node('#deleteItem').onclick()
assert(!run("activity().includes('Edited')"))
console.log('Create, update and delete passed')
