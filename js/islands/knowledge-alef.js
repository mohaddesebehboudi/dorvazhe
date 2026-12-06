(function(root){'use strict';
function shuffle(items,random=Math.random){const result=items.slice();for(let i=result.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[result[i],result[j]]=[result[j],result[i]];}return result;}
const AI=[['آدم','🧑'],['آدم برفی','⛄'],['آش','🍲'],['آتش','🔥'],['آب','💧'],['آینه','🪞'],['آهو','🦌'],['آلو','🍑'],['آبی','🔵'],['آرد','🌾'],['آجیل','🥜'],['آزاده','👧'],['آسمان','🌤️'],['آفتاب','☀️'],['آبشار','🏞️']];
const AP=AI.slice(0,11);
const AN1=[['بابا','👨'],['کتاب','📚'],['نان','🍞'],['ماه','🌙'],['ماشین','🚗'],['گاو','🐄'],['ماهی','🐟'],['باران','🌧️'],['مادر','👩'],['پا','🦶'],['باد','💨'],['بادبادک','🪁'],['بازی','🎮'],['خانه','🏠'],['ساعت','⏰'],['جارو','🧹'],['ستاره','⭐']];
const AN2=AN1.slice(0,16);
const NO1=[['سیب','🍎'],['گل','🌸'],['موز','🍌'],['چشم','👁️'],['خرس','🐻'],['فیل','🐘'],['برف','❄️'],['دست','✋'],['توپ','⚽'],['گربه','🐱'],['خورشید','🌞'],['شیر','🦁'],['کفش','👟']];
const NO2=[['سیب','🍎'],['گل','🌸'],['موز','🍌'],['چشم','👁️'],['ستاره','⭐'],['خرس','🐻'],['فیل','🐘'],['برف','❄️'],['دست','✋'],['توپ','⚽'],['گربه','🐱'],['خورشید','🌞'],['شیر','🦁'],['کفش','👟']];
function build(random,notFirst,noWords){const first=shuffle(AI,random),later=shuffle(notFirst,random),questions=[];for(let i=0;i<30;i++){const type=i%2===0?'first':'notfirst';const right=type==='first'?first[i>>1]:later[i>>1];const wrong=shuffle((type==='first'?notFirst:noWords).concat(type==='first'?noWords:[]),random).slice(0,3);questions.push({type,right,options:shuffle([right,...wrong],random)});}return questions;}
const api={shuffle,buildSingleQuestions(random=Math.random){return build(random,AN1,NO1);},buildQuizQuestions(random=Math.random){return build(random,AN2,NO2);}};
root.DaryaKnowledgeAlef=api;if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
