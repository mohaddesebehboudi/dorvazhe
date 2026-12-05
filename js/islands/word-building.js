// داده‌ها و توابع خالص جزیرهٔ واژه‌سازی؛ بدون وابستگی به DOM یا وضعیت برنامه.
'use strict';

const stages = [
 {tiles:['آ','ب'],answers:['آب']},
 {tiles:['بـ','ا','بـ','ا'],answers:['بابا']},
 {tiles:['بـ','ا','د'],answers:['باد']},
 {tiles:['د','ا','د'],answers:['داد']},
 {tiles:['بـ','ا','م'],answers:['بام']},
 {tiles:['د','ا','م'],answers:['دام']},
 {tiles:['بـ','ا','د','ا','م'],answers:['بادام']},
 {tiles:['آ','دَ','م'],answers:['آدَم']},
 {tiles:['آ','مَـ','د'],answers:['آمَد']},
 {tiles:['اَ','سـ','ب'],answers:['اَسب']},
 {tiles:['سَـ','بَـ','د'],answers:['سَبَد']},
 {tiles:['سـ','ا','م'],answers:['سام']},
 {tiles:['سـ','و','د'],answers:['سود']},
 {tiles:['د','و','د'],answers:['دود']},
 {tiles:['بـ','و','دَ','م'],answers:['بودَم']},
 {tiles:['تـ','ا','ب'],answers:['تاب']},
 {tiles:['تـ','و','ت'],answers:['توت']},
 {tiles:['دَ','سـ','ت'],answers:['دَست']},
 {tiles:['د','و','سـ','ت'],answers:['دوست']},
 {tiles:['مـ','ا','سـ','ت'],answers:['ماست']},
 {tiles:['اَ','سـ','ت'],answers:['اَست']},
 {tiles:['بَـ','سـ','ت'],answers:['بَست']},
 {tiles:['آ','ر','ا','م'],answers:['آرام']},
 {tiles:['اَ','بـ','ر'],answers:['اَبر']},
 {tiles:['اَ','بـ','ر','و'],answers:['اَبرو']},
 {tiles:['بَـ','ر','ا','دَ','ر'],answers:['بَرادَر']},
 {tiles:['دَ','ر','س'],answers:['دَرس']},
 {tiles:['ر','و','د'],answers:['رود','دور']},
 {tiles:['سـ','ا','ر','ا'],answers:['سارا']},
 {tiles:['سَـ','ر','د'],answers:['سَرد']},
 {tiles:['سَـ','ر','مـ','ا'],answers:['سَرما']},
 {tiles:['مـ','ا','دَ','ر'],answers:['مادَر']},
 {tiles:['د','ا','رَ','د'],answers:['دارَد']},
 {tiles:['نـ','ا','ن'],answers:['نان']},
 {tiles:['نَـ','م','نَـ','م'],answers:['نَم نَم']},
 {tiles:['بـ','ا','ر','ا','ن'],answers:['باران']},
 {tiles:['آ','سـ','مـ','ا','ن'],answers:['آسمان']},
 {tiles:['آ','بـ','ا','د','ا','ن'],answers:['آبادان']},
 {tiles:['دَ','نـ','د','ا','ن'],answers:['دَندان']},
 {tiles:['اَ','نـ','ا','ر'],answers:['اَنار']},
 {tiles:['آ','بـ','ا','ن'],answers:['آبان']},
 {tiles:['مَـ','ن'],answers:['مَن']},
 {tiles:['آ','ن'],answers:['آن']},
 {tiles:['سـ','یـ','ب'],answers:['سیب']},
 {tiles:['بـ','یـ','د','ا','ر'],answers:['بیدار']},
 {tiles:['ایـ','ر','ا','ن'],answers:['ایران']},
 {tiles:['آ','بـ','ی'],answers:['آبی']},
 {tiles:['سـ','یـ','نـ','ی'],answers:['سینی']},
 {tiles:['اَ','مـ','یـ','ر'],answers:['اَمیر']},
 {tiles:['ایـ','سـ','تـ','ا','د'],answers:['ایستاد']},
 {tiles:['بـ','یـ','مـ','ا','ر'],answers:['بیمار']},
 {tiles:['سـ','یـ','ر'],answers:['سیر']}
];;

function createStageOrder() {
  return Array.from({ length: stages.length }, (_, index) => index);
}

function getDisplayIndex(stageId, stageOrder = createStageOrder()) {
  return stageOrder.indexOf(stageId);
}

function getTargetAnswer(stageId) {
  return stages[stageId]?.answers?.[0] ?? '';
}

function getUnits(stageId) {
  return stages[stageId] ? [...stages[stageId].tiles] : [];
}

function getTileValue(tiles, id) {
  return tiles.find(tile => tile.id === id)?.v ?? '';
}

function createTiles(stageId, random = Math.random) {
  const shuffled = stages[stageId].tiles.map((value, id) => ({ id, v: value }));
  for (let index = shuffled.length - 1; index > 0; index--) {
    const swapIndex = Math.floor(random() * (index + 1));
    [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
  }
  if (shuffled.length > 1 && shuffled.every((tile, index) => tile.id === index)) {
    [shuffled[0], shuffled[1]] = [shuffled[1], shuffled[0]];
  }
  return shuffled;
}

function placeTile(tiles, placed, id, position) {
  if (!tiles.some(tile => tile.id === id) || placed.includes(id)) return placed;
  let next = [...placed];
  while (next.length <= position) next.push(undefined);
  if (next[position] !== undefined) {
    let empty = next.findIndex(value => value === undefined);
    if (empty < 0) empty = next.length;
    position = empty;
    while (next.length <= position) next.push(undefined);
  }
  next[position] = id;
  return next;
}

function pickTile(tiles, placed, id) {
  if (placed.includes(id)) return placed;
  let position = placed.findIndex(value => value === undefined);
  if (position < 0) position = placed.length;
  return placeTile(tiles, placed, id, position);
}

function undoPlacement(placed) {
  const next = [...placed];
  for (let index = next.length - 1; index >= 0; index--) {
    if (next[index] !== undefined) {
      next[index] = undefined;
      break;
    }
  }
  return next;
}

function buildWord(tiles, placed, stageId) {
  const values = placed.filter(value => value !== undefined).map(id => getTileValue(tiles, id));
  return stageId === 34
    ? values.slice(0, 2).join('') + ' ' + values.slice(2).join('')
    : values.join('');
}

function normalizeWord(value) {
  return String(value)
    .normalize('NFC')
    .replace(/\u0640/g, '')
    .replace(/[\u064B-\u065F\u0670]/g, '')
    .replace(/[\u200C\u200D]/g, '')
    .replace(/\s+/g, '')
    .replace(/[يى]/g, 'ی')
    .replace(/ك/g, 'ک');
}

function isComplete(placed, expectedLength) {
  return placed.filter(value => value !== undefined).length === expectedLength;
}

function isCorrectAnswer(stageId, value) {
  return stages[stageId].answers.some(answer => normalizeWord(answer) === normalizeWord(value));
}

const api = Object.freeze({
  stages: Object.freeze(stages.map(stage => Object.freeze({
    tiles: Object.freeze([...stage.tiles]),
    answers: Object.freeze([...stage.answers])
  }))),
  createStageOrder,
  getDisplayIndex,
  getTargetAnswer,
  getUnits,
  getTileValue,
  createTiles,
  placeTile,
  pickTile,
  undoPlacement,
  buildWord,
  normalizeWord,
  isComplete,
  isCorrectAnswer
});

if (typeof window !== 'undefined') window.DaryaWordBuilding = api;
if (typeof module !== 'undefined' && module.exports) module.exports = api;
