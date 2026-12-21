import assert from 'node:assert/strict';
import { questions } from '../game-builder/v2/questions.js';
import { answered, matches, availableQuestions, availableOptions, setAnswer, summary } from '../game-builder/v2/engine.js';
const ids = a => availableQuestions(a).map(q => q.id);
const choose = (a,id,choice,text) => setAnswer(a,id,{choice,...(text === undefined ? {} : {text})});
const byId = Object.fromEntries(questions.map(q => [q.id,q]));
const genreQuestions = ['racing','rpg','puzzle','strategy','sandbox','party','loop'];

assert.equal(new Set(questions.map(q => q.id)).size, questions.length);
for (const item of questions) assert.equal(new Set(item.options.map(o => o.id)).size, item.options.length);

let a = choose({},'mode','solo');
assert.ok(ids(a).includes('solo'));
assert.ok(!ids(a).includes('interaction'));
assert.ok(!ids(a).includes('connection'));
a = choose(a,'solo','challenge');
a = choose(a,'genre','racing');
assert.ok(ids(a).includes('racing'));
assert.ok(!ids(a).includes('loop'));
a = choose(a,'racing','competition');
a = choose(a,'mode','multi');
assert.ok(ids(a).includes('interaction'));
assert.ok(ids(a).includes('connection'));
assert.ok(!ids(a).includes('solo'));
assert.equal(a.solo,undefined);
assert.equal(a.racing.choice,'competition');
a = choose(a,'secondary','rpg');
assert.ok(!ids(a).includes('rpg'),'secondary genre must not add another question');
assert.ok(!availableOptions(byId.secondary,a).some(o=>o.id==='racing'));
a = choose(a,'genre','rpg');
assert.equal(a.secondary,undefined);
assert.equal(a.racing,undefined);
assert.ok(ids(a).includes('rpg'));
a = choose(a,'genre','other','  Conceito novo  ');
assert.equal(summary(a).find(row=>row.id==='genre').label, 'Conceito novo');
assert.ok(ids(a).includes('loop'));
assert.equal(answered({choice:'other',text:'  '}),false);

let checked=0;
for (const mode of ['solo','multi','hybrid','other','later']) {
  for (const genre of byId.genre.options.map(o=>o.id)) {
    for (const secondary of byId.secondary.options.map(o=>o.id)) {
      if(secondary===genre&&![ 'other','later' ].includes(secondary))continue;
      let a = choose({},'mode',mode,'Modo personalizado');
      a = choose(a,'genre',genre,'Género personalizado');
      a = choose(a,'secondary',secondary,'Combinação personalizada');
      const path=availableQuestions(a);
      assert.equal(path.filter(q=>genreQuestions.includes(q.id)).length,1);
      const expected=mode==='solo'?9:['multi','hybrid'].includes(mode)?10:8;
      assert.equal(path.length,expected,mode+' / '+genre+' / '+secondary);
      for (const q of path) {
        if (!answered(a[q.id])) a = choose(a,q.id,availableOptions(q,a)[0].id,'Ideia original');
      }
      assert.ok(availableQuestions(a).every(q=>answered(a[q.id])));
      for(const id of Object.keys(a)) assert.ok(ids(a).includes(id));
      checked++;
    }
  }
}
assert.equal(matches({ all: [{ question:'mode', equals:'multi' }, {not:{question:'genre',equals:'racing'}}] }, {mode:{choice:'multi'}}),true);
console.log(checked+' mode/genre/secondary combinations passed. Every path has exactly 8–10 questions.');
