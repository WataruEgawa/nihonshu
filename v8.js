
"use strict";
const V8_BOTTLES=[
["桜花",0,2,0,0],["墨月",2,2,0,1],["白金の雪",2,2,0,2],["醸し日和",0,2,0,3],
["琥珀の稲穂",1,2,1,0],["翡翠の風",2,1,1,1],["瑠璃の波",0,1,1,2],["春霞",0,0,1,3],
["黄金の雫",1,1,2,0],["白波",2,0,2,1],["蔵の朝",1,0,2,2],["土の誉",1,2,3,0]
].map(([n,theme,tier,strip,cell],id)=>({n,theme,tier,strip,cell,id}));
const V8_STRIPS=[4,4,3,1],V8_RANK=["蔵人賞","銀賞","金賞"];
function v8tier(score){return score>=90?2:score>=70?1:0}
function v8pool(theme,score){return V8_BOTTLES.filter(x=>x.theme===theme&&x.tier===v8tier(score))}
function v8choose(theme,score,history=v4.collection){const pool=v8pool(theme,score),owned=new Set(history.map(c=>c.bottleId));return (pool.find(x=>!owned.has(x.id))||pool[history.filter(c=>pool.some(x=>x.id===c.bottleId)).length%pool.length]).id}
function v8art(id,large=false){const x=V8_BOTTLES[id];if(!x)return "";const n=V8_STRIPS[x.strip];return '<span class="v8-art '+(large?"v8-art-large":"")+'" role="img" aria-label="'+x.n+'の瓶イラスト" style="--v8-src:url(assets/sake-strip-'+x.strip+'.webp);--v8-size:'+(n*100)+'%;--v8-pos:'+(n===1?0:x.cell*100/(n-1))+'%"></span>'}
function v8migrate(){let changed=false,history=[];for(let c of v4.collection.slice().reverse()){if(!Number.isInteger(c.bottleId)||!V8_BOTTLES[c.bottleId]){c.bottleId=v8choose(Number.isInteger(c.theme)&&c.theme>=0&&c.theme<3?c.theme:2,Number(c.score)||0,history);changed=true}history.push(c)}if(changed)v4save()}
v8migrate();
function v8reward(b){const id=v8choose(b.theme,v4score(b)),x=V8_BOTTLES[id],isNew=!v4.collection.some(c=>c.bottleId===id);return '<div class="v8-reward"><div class="v8-rays"></div><div class="v8-reward-copy"><span class="v8-rank">'+V8_RANK[x.tier]+'</span><span class="v8-reward-name">'+x.n+'</span><span class="v8-new">'+(isNew?"新しい瓶を獲得！":"完成酒を獲得！")+'</span></div>'+v8art(id,true)+'</div>'}
const v8oldBrew=v4brew;
v4brew=function(){let h=v8oldBrew(),b=v4.batch;if(!b||b.step<v4stages.length)return h;return h.replace('<div class="v4game">','<div class="v4game">'+v8reward(b))};
const v8oldCollection=v4collection;
v4collection=function(){const owned=new Set(v4.collection.map(c=>c.bottleId));return v8oldCollection()+heading("完成酒の瓶図鑑","BOTTLE COLLECTION")+'<p class="v4notice">獲得 '+owned.size+' / '+V8_BOTTLES.length+' 種類。仕込みのテーマとゲーム内評価によって瓶が変わります。瓶の意匠は架空で、ラベルの文字は実際の製造区分を保証するものではありません。</p><div class="meter"><i style="width:'+owned.size/V8_BOTTLES.length*100+'%"></i></div><div class="v8-catalog">'+V8_BOTTLES.map((x,i)=>'<article class="v8-card '+(owned.has(i)?"":"v8-locked")+'"><span class="v8-card-tier">'+V8_RANK[x.tier]+'</span>'+v8art(i)+'<b>'+x.n+'</b><small>'+v4themes[x.theme][0]+'・'+(owned.has(i)?"獲得済み":"未獲得")+'</small></article>').join("")+'</div><button class="btn primary v8-retry" data-go="brew">次の仕込みに挑戦 ›</button>'};
const v8oldTitle=v5title;v5title=function(){return v8oldTitle().replace("Ver. 0.7","Ver. 0.8")};
const v8oldSettings=v5settings;v5settings=function(){return v8oldSettings().replace("Ver.0.7","Ver.0.8")};
page="title";render();
