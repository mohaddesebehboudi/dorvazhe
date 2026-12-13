const test=require('node:test');
const assert=require('node:assert/strict');
global.window=global;
require('../js/utils.js');

test('mistake keys normalize numeric and legacy double-prefixed word keys',()=>{
 const merged=DPUtils.mergeMistakeMaps(
  {'4':{count:2,reviewCorrect:1,last:10},word_word_7:{count:1,last:20}},
  {word_4:{count:5,reviewCorrect:0,last:30},'9':{count:3,last:40}}
 );
 assert.deepEqual(merged,{
  word_4:{count:5,reviewCorrect:1,last:30},
  word_7:{count:1,reviewCorrect:0,last:20},
  word_9:{count:3,reviewCorrect:0,last:40}
 });
});

test('boolean maps preserve truthy completion from either source',()=>{
 assert.deepEqual(DPUtils.mergeBooleanMap({1:false,2:true},{1:true,3:true}),{1:true,2:true,3:true});
});

test('backup validation accepts supported envelopes and rejects invalid payloads',()=>{
 assert.equal(DPUtils.isValidBackup({app:'DaryayeParsi',schema:2,data:{stats:{attempts:1}}}),true);
 assert.equal(DPUtils.isValidBackup({app:'other',schema:2,data:{stats:{attempts:1}}}),false);
 assert.equal(DPUtils.isValidBackup({app:'DaryayeParsi',schema:99,data:{stats:{attempts:1}}}),false);
 assert.equal(DPUtils.isValidBackup({app:'DaryayeParsi',schema:2,data:{}}),false);
});

test('word normalization preserves Persian canonical letters and removes diacritics and spacing',()=>{
 assert.equal(DPUtils.normalizeWord(' كِتاب  ي '),'کتاب ی');
 assert.equal(DPUtils.normalizeWord('می‌خواهم'),'میخواهم');
});
