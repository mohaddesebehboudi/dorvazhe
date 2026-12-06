import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import vm from 'node:vm';
const source=readFileSync('js/islands/knowledge-question-bank.js','utf8'),app=readFileSync('js/app.js','utf8'),html=readFileSync('index.html','utf8'),sw=readFileSync('sw.js','utf8');
const context={module:{exports:{}}};vm.runInNewContext(source,context);const bank=context.module.exports;
for(const key of ['knowledgeLetterQuestions','knowledgeLetterImages','knowledgeLetterEmojis','knowledgeGroups','knowledgeDiceWords','knowledgeDifferenceQuestions'])assert.ok(bank[key],key+' should exist');
assert.equal(bank.knowledgeLetterQuestions.length,20);assert.equal(bank.knowledgeDiceWords.length,17);assert.equal(bank.knowledgeDifferenceQuestions.length,8);
assert.match(app,/DaryaKnowledgeQuestionBank/);assert.match(app,/const \{knowledgeLetterQuestions,knowledgeLetterImages,knowledgeLetterEmojis,knowledgeGroups,knowledgeDiceWords,knowledgeDifferenceQuestions\}=knowledgeQuestionBank/);
assert.ok(html.indexOf('./js/islands/knowledge-question-bank.js')<html.indexOf('./js/app.js'));assert.ok(sw.includes('./js/islands/knowledge-question-bank.js'));
console.log('Knowledge question bank tests passed.');
