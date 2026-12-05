import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const KEY='daryayeParsi_progress';
const store=new Map();
const localStorage={
 getItem(key){return store.has(key)?store.get(key):null;},
 setItem(key,value){store.set(key,String(value));},
 removeItem(key){store.delete(key);}
};
const context={window:{localStorage}};
runInNewContext(readFileSync('js/systems/storage.js','utf8'),context);
const storage=context.window.DaryaStorage;
const fresh=()=>({
 version:1,name:'',avatar:'',pearls:0,completed:{},sentenceCompleted:{},
 combinationCompleted:{},knowledgeCompleted:{},knowledgeAwarded:{},
 spellingCompleted:{},spellingAwarded:{},sentenceAwarded:{},pearlFailed:{},
 knowledgeScore:0,awarded:{},combinationAwarded:{},combinationScore:0,
 mistakes:{},stats:{attempts:0,correct:0,wrong:0},streak:0,lastStage:0,
 session:null,maxStreak:0
});

let data=storage.load(fresh);
assert.equal(data.name,'');
assert.deepEqual({...data.stats},{attempts:0,correct:0,wrong:0});

const legacy={
 name:'بازیکن',avatar:'🐴',pearls:-3,completed:{0:true},
 sentenceCompleted:{2:true},sentenceAwarded:{},mistakes:{
  '12':{count:2,reviewCorrect:1,last:10},
  'word_word_7':{count:1,reviewCorrect:0,last:5}
 },
 stats:{attempts:-4,correct:'6',wrong:2},streak:3,maxStreak:1,
 session:{temporary:true},gold:90,goldEarned:30
};
store.set(KEY,JSON.stringify(legacy));
data=storage.load(fresh);
assert.equal(data.name,'بازیکن');
assert.equal(data.avatar,'');
assert.equal(data.pearls,0);
assert.equal(data.stats.attempts,0);
assert.equal(data.stats.correct,6);
assert.equal(data.stats.wrong,2);
assert.equal(data.session,null);
assert.equal(data.gold,undefined);
assert.equal(data.goldEarned,undefined);
assert.equal(data.mistakes.word_12.count,2);
assert.equal(data.mistakes.word_7.count,1);
assert.equal(data.pearlFailed.word_12,true);
assert.equal(data.pearlFailed.word_7,true);
assert.equal(data.sentenceAwarded[2],true);
assert.equal(data.maxStreak,3);

data.streak=8;
storage.save(data);
const saved=JSON.parse(store.get(KEY));
assert.equal(saved.maxStreak,8);
assert.equal(saved.streak,8);

store.set(KEY,'{invalid json');
data=storage.load(fresh);
assert.equal(data.name,'');
storage.clear();
assert.equal(store.has(KEY),false);

const throwingStorage={getItem(){throw new Error('blocked')},setItem(){throw new Error('quota')},removeItem(){throw new Error('blocked')}};
const throwingContext={window:{localStorage:throwingStorage}};
runInNewContext(readFileSync('js/systems/storage.js','utf8'),throwingContext);
assert.equal(throwingContext.window.DaryaStorage.load(fresh).name,'');
assert.throws(()=>throwingContext.window.DaryaStorage.save(fresh()),/quota/);
console.log('PASS storage service migration, normalization, save and clear');
