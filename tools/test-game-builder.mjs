import assert from 'node:assert/strict';
import {questions} from '../game-builder/v2/questions.js';
import {availableQuestions,availableOptions,setAnswer,summary,answered} from '../game-builder/v2/engine.js';
const byId=Object.fromEntries(questions.map(q=>[q.id,q]));
const choices=(id,a)=>availableOptions(byId[id],a).map(o=>o.id);
const pick=(a,id,choice)=>{assert(choices(id,a).includes(choice));return setAnswer(a,id,{choice,text:'  Ideia  '})};
assert.equal(Object.keys(byId).length,questions.length);
for(const q of questions)assert.equal(new Set(q.options.map(o=>o.id)).size,q.options.length);
assert(!answered({choice:'other',text:' '}));
let count=0;
for(const mode of choices('mode',{})){
 const start=pick({},'mode',mode);
 const second=availableQuestions(start)[1].id;
 for(const rule of second==='genre'?[null]:choices(second,start)){
 const a=rule?pick(start,second,rule):start;
 for(const genre of choices('genre',a)){
 const b=pick(a,'genre',genre);
 const path=availableQuestions(b);
 assert([9,10].includes(path.length));
 const branches=path.filter(q=>q.stage==='Jogabilidade'&&q.id!=='perspective');
 assert.equal(branches.length,1);
 if(genre==='other')assert.equal(summary(b).at(-1).label,'Ideia');
 for(const [id,value] of [['style','pixel'],['perspective','depth'],['scope','long']])assert(choices(id,b).includes(value));
 for(const action of choices(branches[0].id,b)){
 let result=pick(b,branches[0].id,action);
 for(const q of path)if(!result[q.id])result=pick(result,q.id,choices(q.id,result)[0]);
 assert.equal(summary(result).length,path.length);
 count++;
 }
 }
 }
}
let a={};
for(const [id,v] of Object.entries({mode:'hybrid',interaction:'coop',genre:'action',secondary:'action',brawler:'wave',perspective:'depth',style:'pixel',setting:'real',tone:'humor',scope:'long'}))a=pick(a,id,v);
assert.equal(summary(a).length,10);
a=pick(a,'mode','multi');
assert(!a.brawler && a.interaction.choice==='coop' && a.style.choice==='pixel');
assert(!choices('brawler',a).includes('throw'));
a=pick(a,'brawler','combo');
assert.equal(summary(a).length,10);
a=pick(a,'genre','racing');
assert(!a.brawler);
a=pick(a,'mode','solo');
assert(!a.interaction);
console.log(count+' paths OK');
