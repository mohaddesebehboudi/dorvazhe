// داده‌ها و توابع خالص جزیرهٔ جمله‌سازی؛ بدون وابستگی به DOM یا وضعیت برنامه.
(function (root) {
  'use strict';

const sentences = [
'بابا آب داد .',
'بابا آمَد .',
'بابا بادام داد .',
'داماد با ما آمَد .',
'بابا با اَسب آمَد .',
'سَبا آدامس داد .',
'سَما با سَبَد آمَد .',
'او با سام بود .',
'دود بَدبو بود .',
'آب مَسموم بود .',
'بابا تاب بَست .',
'دوستَم با سوت آمَد .',
'او با اَسَد دوست اَست .',
'او با ما دَست داد .',
'اَبر آمَد .',
'مادَر آرام آمَد .',
'سارا بَرادَر دارَد .',
'مادَر با سارا آمَد .',
'رود آب دارَد .',
'سارا توت دارَد .',
'اَسب رام بود .',
'داراب روستا اَست .',
'روستا آباد اَست .',
'مار سَم دارَد .',
'راسو بَدبو اَست .',
'سارا دَر رودسَر اَست .',
'رودبار دور اَست .',
'اَرَس رود اَست .',
'مَن اَنار دارَم .',
'اَبر دَر آسمان اَست .',
'آدَم دَندان دارَد .',
'مَن اَنار دَر دَست دارَم .',
'باران نَم‌نَم آمَد .',
'مَن دَرس دارَم .',
'مادَر دَر دَست نان دارَد .',
'آن مَرد نان دارَد .',
'دَر سَبَد اَنار اَست .',
'مادَرَم تا اَبَد دوستَت دارَم .',
'ایران آباد باد .',
'ما ایران را دوست داریم .',
'مینو سیب دَر دَست دارَد .',
'آتوسا بیمار بود .',
'میترا بَستَنی دوست دارَد .',
'ایمان تَمرین دارَد .',
'مامان سیما را بوسید .',
'آسمان آبی اَست .',
'بی‌بی روسَری دارَد .'
];

// پاسخ‌های جایگزینِ درست برای جمله‌هایی که بیش از یک ترتیب طبیعی دارند
const acceptedSentenceAnswers = {
  7: ['سام با او بود .'],
  12: ['اَسَد با او دوست اَست .'],
  17: ['سارا با مادَر آمَد .'],
  29: ['دَر آسمان اَبر اَست .'],
  31: ['مَن دَر دَست اَنار دارَم .'],
  34: ['مادَر نان دَر دَست دارَد .'],
  36: ['اَنار دَر سَبَد اَست .'],
  40: ['مینو دَر دَست سیب دارَد .'],
  44: ['سیما مامان را بوسید .']
};

let sentenceIndex = 0;
let sentenceTokens = [];
let sentencePlaced = [];
let sentenceDone = false;
let sentenceReviewMode = false;
let sentenceAttempts = 0;


// جدا کردن کلمه‌ها و نقطه
function sentenceParts(i) {
  return sentences[i].trim().split(/\s+/);
}


// مخلوط کردن تصادفی کلمه‌ها
function shuffleSentence(array, random = Math.random) {
  let result = [...array];

  for (let i = result.length - 1; i > 0; i--) {
    let j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }

  // اگر تصادفاً ترتیب اولیه باقی ماند، جابه‌جایی انجام بده
  if (result.every((v, i) => v.v === array[i].v) && result.length > 1) {
    [result[0], result[1]] = [result[1], result[0]];
  }

  return result;
}

  function createStageOrder() {
    return Array.from({length: sentences.length}, (_, index) => index);
  }

  function getDisplayIndex(stageId, stageOrder) {
    return stageOrder.indexOf(stageId);
  }

  function isCorrectAnswer(stageId, answer) {
    return [sentences[stageId], ...(acceptedSentenceAnswers[stageId] || [])].includes(answer);
  }

  const api = Object.freeze({
    sentences: Object.freeze(sentences),
    acceptedSentenceAnswers: Object.freeze(acceptedSentenceAnswers),
    getParts: sentenceParts,
    shuffleTokens: shuffleSentence,
    createStageOrder,
    getDisplayIndex,
    isCorrectAnswer
  });

  if (typeof window !== 'undefined') window.DaryaSentenceBuilding = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
