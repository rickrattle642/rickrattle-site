import assert from 'node:assert/strict';
import { questions } from '../game-builder/questions.js';
import { answered, matches, availableQuestions, availableOptions, setAnswer, summary } from '../game-builder/engine.js';
const ids = a => availableQuestions(a).map(q => q.id);
const choose = (a,id,choice,text) => setAnswer(a,id,{choice,...(text === undefined ? {} : {text})});
const byId = Object.fromEntries(questions.map(q => [q.id,q]));

assert.equal(new Set(questions.map(q => q.id)).size, questions.length);
for (const item of questions) assert.equal(new Set(item.options.map(o => o.id)).size, item.options.length);
let a = choose({},'mode','solo');
assert.ok(ids(a).includes('solo'));
assert.ok(!ids(a).includes('players'));
a = choose(a,'genre','racing');
assert.ok(ids(a).includes('racingSolo'));
assert.ok(!ids(a).includes('racingMulti'));
a = choose(a,'racingSolo','records');
a = choose(a,'racing','tracks');
a = choose(a,'mode','multi');
assert.ok(ids(a).includes('racingMulti'));
assert.ok(!ids(a).includes('racingSolo'));
assert.equal(a.racingSolo,undefined);
assert.equal(a.racing.choice,'tracks');
assert.ok(ids(a).includes('players'));
a = choose(a,'connection','chat');
assert.ok(ids(a).includes('chatTiming'));
a = choose(a,'chatTiming','async');
a = choose(a,'connection','online');
assert.ok(!ids(a).includes('chatTiming'));
assert.equal(a.chatTiming,undefined);
a = choose(a,'secondary','rpg');
assert.ok(ids(a).includes('rpg'));
assert.ok(ids(a).includes('racing'));
assert.ok(!availableOptions(byId.secondary,a).some(o=>o.id==='racing'));
a = choose(a,'rpg','quests');
a = choose(a,'genre','rpg');
assert.equal(a.secondary,undefined);
assert.equal(a.racing,undefined);
assert.equal(a.rpg.choice,'quests');
a = choose(a,'narrative','main');
assert.ok(ids(a).includes('story'));
a = choose(a,'story','branching');
a = choose(a,'narrative','none');
assert.ok(!ids(a).includes('story'));
assert.equal(a.story,undefined);
a = choose(a,'prototype','multi');
a = choose(a,'mode','solo');
assert.equal(a.prototype,undefined);
assert.ok(!availableOptions(byId.prototype,a).some(o=>o.id==='multi'));
a = choose(a,'genre','other','  Conceito novo  ');
assert.equal(summary(a).find(row=>row.id==='genre').label, 'Conceito novo');
assert.equal(answered({choice:'other',text:'  '}),false);

for (const mode of ['solo','multi','hybrid','other','later']) {
  for (const genre of byId.genre.options.map(o=>o.id)) {
    let a = choose({},'mode',mode,'Modo personalizado');
    a = choose(a,'genre',genre,'Género personalizado');
    // Complete every applicable path with a valid option.
    for (const q of availableQuestions(a)) {
      if (!answered(a[q.id])) a = choose(a,q.id,availableOptions(q,a)[0].id,'Ideia original');
    }
    // Connection/narrative decisions may unlock more questions.
    for (const q of availableQuestions(a)) {
      if (!answered(a[q.id])) a = choose(a,q.id,availableOptions(q,a)[0].id,'Ideia original');
    }
    assert.ok(availableQuestions(a).every(q=>answered(a[q.id])),mode+' / '+genre);
    for(const id of Object.keys(a)) assert.ok(ids(a).includes(id));
  }
}
assert.equal(matches({ all: [{ question:'mode', equals:'multi' }, {not:{question:'genre',equals:'racing'}}] }, {mode:{choice:'multi'}}),true);
console.log('Decision engine: all 70 mode/genre paths and dependency checks passed.');
