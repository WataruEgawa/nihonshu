
"use strict";
const V12_URLS={"yellow":"https://v3b.fal.media/files/b/0ab57548/M89jCv6_Xx5FW2Q85SIY4_a_clean_transparent_background_checkerboard_trans.png","white":"https://v3b.fal.media/files/b/0ab57549/zZ0ZkdoC1Pde2CEGS4buI_a_cute_chibi_koji_spirit_sake_koji_fairy_illus.png","gohyakumangoku":"https://v3b.fal.media/files/b/0ab5754a/5xxB1uqNbU4HriM96J70o_a_clean_high_detail_chibi_super_deformed_anime.png","yamadanishiki":"https://v3b.fal.media/files/b/0ab5754a/Bvp-e2wyPFhN9KSErbjf0_a_clean_standalone_png_style_illustration_no_bac.png","sheet":"https://v3b.fal.media/files/b/0ab5754b/w4fC9p8iTnmeZ_-QFpJpW_a_clean_transparent_png_style_chibi_illustration_s.png"};
const V12_EXT={};
const V12_SPIRITS=[
{id:"yamadanishiki",n:"にしき",kind:"rice",label:"山田錦",region:"兵庫県など",desc:"兵庫県で育成された酒造好適米。大粒で心白が現れやすい品種。",person:"気品のある稲穂の王子。仲間思い。",axis:0,value:4,line:"僕は山田錦のにしき！ いろいろな蔵で酒米として使われているよ。"},
{id:"gohyakumangoku",n:"ごひゃく",kind:"rice",label:"五百万石",region:"新潟県など",desc:"新潟県で育成された酒造好適米。北陸をはじめ多くの産地で栽培される。",person:"涼しげで几帳面な研究好き。",axis:4,value:2,line:"五百万石のごひゃくだ。名前は新潟県の米の生産量が五百万石を突破したことにちなんでいる。"},
{id:"omachi",n:"おまち",kind:"rice",label:"雄町",region:"岡山県など",desc:"岡山県に由来する歴史ある酒米。背丈が高い品種としても知られる。",person:"大らかで豪快な兄貴分。",axis:2,value:5,line:"おれは雄町のおまち！ 岡山にゆかりがある、昔からの酒米だぞ！"},
{id:"yellow",n:"きい",kind:"koji",label:"黄麹菌",region:"日本酒など",desc:"日本酒の米麹に広く使われる麹菌。酵素で米のデンプンなどの分解を助ける。",person:"陽気で元気いっぱいの花の妖精。",axis:2,value:3,line:"きいだよ！ 米麹の酵素は、米のデンプンを糖に変える働きをしているんだよ！"},
{id:"white",n:"しろ",kind:"koji",label:"白麹菌",region:"主に焼酎",desc:"クエン酸を生成する麹菌。焼酎に広く利用され、日本酒にも使用例がある。",person:"ふわふわで穏やかな雪の妖精。",axis:3,value:4,line:"しろといいます。白麹菌は焼酎でよく使われるの。日本酒でも使われることがあるよ。"},
{id:"black",n:"くろ",kind:"koji",label:"黒麹菌",region:"泡盛・焼酎など",desc:"泡盛や焼酎に用いられる麹菌。クエン酸を生成し、酸性の環境をつくる。",person:"物静かで頼れる夜の妖精。",axis:3,value:5,line:"くろよ。黒麹菌は泡盛や焼酎の文化と深い関わりがあるの。日本酒以外の世界も知ってね。"}
];
const V12_BY=Object.fromEntries(V12_SPIRITS.map(x=>[x.id,x]));
function v12read(){try{let x=JSON.parse(localStorage.getItem("kamoshi-v12")||"null");if(x&&Array.isArray(x.owned))return {owned:[...new Set(x.owned.filter(id=>V12_BY[id]))]}}catch{}return {owned:["yamadanishiki","yellow"]}}
let v12=v12read();
function v12save(){try{localStorage.setItem("kamoshi-v12",JSON.stringify(v12))}catch{}}
function v12unlock(id){if(!V12_BY[id]||v12.owned.includes(id))return false;v12.owned.push(id);v12save();return true}
function v12asset(id){return "assets/spirits/"+id+"."+(V12_EXT[id]||"webp")}
function v12art(id,alt=false){let p=V12_BY[id];if(!p)return "";let sheet=alt||id==="omachi"||id==="black";let xy={yamadanishiki:[0,0],gohyakumangoku:[50,0],omachi:[100,0],yellow:[0,100],white:[50,100],black:[100,100]}[id];return sheet?'<span class="v12-art v12-cell" role="img" aria-label="'+p.label+'の妖精 '+p.n+'" style="--sprite:url('+v12asset("sheet")+');--sx:'+xy[0]+'%;--sy:'+xy[1]+'%"></span>':'<img class="v12-art" src="'+v12asset(id)+'" data-v12-image="'+id+'" alt="'+p.label+'の妖精 '+p.n+'" draggable="false" decoding="async">'}
function v12gift(id){let p=V12_BY[id];return '<div class="v12-gift"><div>'+v12art(id)+'</div><div><small>醸しっ子との出会い</small><b>'+p.n+' · '+p.label+'</b><p>'+p.desc+'</p><button class="btn" data-v12-meet="'+id+'">'+(v12.owned.includes(id)?"仲間になった ✓":"仲間にする ›")+'</button></div></div>'}
function v12catalog(){return v11header("醸しっ子図鑑","KAMOSHI FAIRIES")+'<div class="v12-intro"><h3>小さな素材の精霊たち</h3><p>酒米の男の子と麹菌の女の子。物語や町で出会い、自由醸造の仲間にしよう。</p><b>'+v12.owned.length+' / '+V12_SPIRITS.length+' 仲間</b></div>'+["rice","koji"].map(k=>heading(k==="rice"?"酒米の精霊":"麹の精霊",k==="rice"?"RICE":"KOJI")+'<div class="v12-grid">'+V12_SPIRITS.filter(p=>p.kind===k).map(p=>'<article class="v12-card '+(v12.owned.includes(p.id)?"":"locked")+'"><div class="v12-artbox">'+v12art(p.id)+'</div><div class="v12-cardbody"><small>'+p.label+' · '+p.region+'</small><h3>'+p.n+'</h3><p>'+p.person+'</p><p>'+p.desc+'</p><span class="v12-skill">ゲーム特技：'+V11_AXES[p.axis]+' '+p.value+' の応援</span><p><b>'+(v12.owned.includes(p.id)?"仲間 ✓":k==="rice"?"田んぼ・精米の章で出会える":"酒蔵・麹造りの章で出会える")+'</b></p></div></article>').join("")+'</div>').join("")+'<div class="v4game"><p>精霊の性格・特技は創作です。実際の酒質や製造条件を表すものではありません。白麹・黒麹は主に焼酎などで使われることも学ぼう。</p><a href="https://japansake.or.jp/" target="_blank" rel="noopener">日本酒造組合中央会</a></div><button class="btn primary" data-go="brew">仲間と酒づくりへ ›</button>'}
const V12_SCENES=[
[[2,"yamadanishiki","joy"],[1,"yellow","joy"]],
[[2,"gohyakumangoku","joy"],[0,"omachi","neutral"]],
[[1,"yellow","joy"],[3,"white","surprise"]],
[[0,"black","neutral"]],
[[3,"white","cheer"]],
[[2,"omachi","joy"]],
[[3,"gohyakumangoku","think"]],
[[1,"black","joy"],[0,"yamadanishiki","laugh"]]
];
const v12oldLines=storyLines;
storyLines=function(l){let lines=v12oldLines(l),end=lines.pop();for(let [guide,id,e] of V12_SCENES[activeLesson]||[]){let p=V12_BY[id];lines.push([guide,p.line,e,id])}return [...lines,end]};
const v12oldLesson=lesson;
lesson=function(){let h=v12oldLesson(),line=storyLines(LESSONS[activeLesson])[storyStep];if(!line?.[3])return h;let id=line[3],p=V12_BY[id];v12unlock(id);let start=h.indexOf('<div class="v6-story-art '),end=h.indexOf('<div class="story-box">',start);if(start<0||end<0)return h;let scene='<div class="v6-story-art v12-story-scene">'+v6storyperson(line[0],false)+'<div class="v12-story-fairy">'+v12art(id)+'<span class="v6-art-name">'+p.n+' · '+p.label+'</span></div></div>';return (h.slice(0,start)+scene+h.slice(end)).replace(/<span class="speaker">[^<]*<\/span>/,'<span class="speaker">'+p.n+'（'+p.label+'の精霊）</span>').replace('<div class="story-controls">','<div class="v12-story-unlock">醸しっ子図鑑に登録済み ✓</div><div class="story-controls">')};
const v12oldVenue=v9venueUI;v9venueUI=function(){let h=v12oldVenue(),ids=v9venue==="rice"?["yamadanishiki","gohyakumangoku","omachi"]:v9venue==="kura"?["yellow","white","black"]:[];if(!ids.length)return h;return h.replace('<div class="v4game v9-venue-content">','<div class="v4game v9-venue-content"><h3>小さな精霊たち</h3>'+ids.map(v12gift).join("")+'<button class="btn" data-go="spirits">醸しっ子図鑑 ›</button>')};
function v12valid(d,k){return V12_BY[d?.[k]]?.kind===k&&v12.owned.includes(d[k])}
function v12team(d){return ["rice","koji"].filter(k=>v12valid(d,k)).map(k=>V12_BY[d[k]])}
function v12bonus(d){return v12team(d).reduce((a,p)=>a+(Math.abs(d.values[p.axis]-p.value)<=0?5:0),0)}
function v12teamUI(d){return '<div class="v12-team">'+v12team(d).map(p=>'<div>'+v12art(p.id)+'<span><b>'+p.n+'</b><small>'+p.label+' · '+V11_AXES[p.axis]+' '+p.value+' を応援</small></span></div>').join("")+'</div>'}
function v12pickUI(d){let k=!v12valid(d,"rice")?"rice":"koji";return v11header(k==="rice"?"酒米の仲間を選ぶ":"麹の仲間を選ぶ","MATERIAL PARTNERS")+'<div class="v12-intro"><p>'+ (k==="rice"?"どの酒米の妖精と醸そう？":"麹の妖精を一人選ぼう！")+' 全員に個性があり、好みの酒を自由に設計できるよ。</p><small>特技と一致する香味を選ぶと完成時に経験値+5。これはゲーム内のボーナスです。</small></div><div class="v12-grid">'+V12_SPIRITS.filter(p=>p.kind===k).map(p=>'<article class="v12-card"><div class="v12-artbox">'+v12art(p.id)+'</div><div class="v12-cardbody"><h3>'+p.n+' · '+p.label+'</h3><p>'+p.desc+'</p><span class="v12-skill">'+V11_AXES[p.axis]+' '+p.value+' を応援</span><button class="btn primary" data-v12-pick="'+p.id+'" '+(v12.owned.includes(p.id)?"":"disabled")+'>'+(v12.owned.includes(p.id)?"一緒に醸す":"まだ出会っていない")+'</button></div></article>').join("")+'</div><button class="btn" data-v12-back>‹ 戻る</button><button class="btn" data-go="field">町で仲間を探す</button>'+v12teamUI(d)}
const v12oldBrew=v4brew;
v4brew=function(){let d=v11.draft;if(!v4.batch&&d&&(!v12valid(d,"rice")||!v12valid(d,"koji")))return v12pickUI(d);let h=v12oldBrew();if(!d||v4.batch)return h.replace('<button class="btn" data-go="academy">','<button class="btn" data-go="spirits">醸しっ子図鑑 ›</button><button class="btn" data-go="academy">');let team=v12teamUI(d),i=d.values.length;return h.replace('<div class="v11-work">',team+'<button class="btn v12-change" data-v12-change>素材の仲間を変更</button><div class="v11-work">').replace('<h2>香味プロフィール</h2>','<h2>香味プロフィール</h2><p>仲間の応援ボーナス：+'+(i===5?v12bonus(d):0)+' XP</p>')};
const v12oldCollection=v4collection;v4collection=function(){let h=v12oldCollection();return h+heading("醸しっ子と造った酒","FAIRY BREWS")+'<div class="v11-contracts">'+v4.collection.filter(c=>c.materials?.length).map(c=>'<article class="v4game"><h3>'+v11esc(c.name)+'</h3><div class="v12-team">'+c.materials.filter(id=>V12_BY[id]).map(id=>'<div>'+v12art(id)+'<span>'+V12_BY[id].label+'</span></div>').join("")+'</div><small>応援ボーナス +'+(c.fairyBonus||0)+' XP</small></article>').join("")+'</div><button class="btn" data-go="spirits">醸しっ子図鑑へ</button>'};
const v12oldHome=home;home=function(){return v12oldHome().replace('<div class="v11-front-shortcuts">','<div class="v11-front-shortcuts"><button data-go="spirits">醸しっ子図鑑</button>')};
const v12oldLearn=learn;learn=function(){return '<div class="v12-learn-link"><button class="btn primary" data-go="spirits">醸しっ子図鑑 '+v12.owned.length+'/6 ›</button></div>'+v12oldLearn()};
const v12oldRender=render;render=function(){if(page==="spirits"){for(let k of ["v5-front","v9-front-mode","story-mode","v4-title-mode"])document.body.classList.remove(k);document.getElementById("topProgress").textContent="醸しっ子 "+v12.owned.length+"/6";document.getElementById("nav").innerHTML=tabs.map(t=>'<button data-go="'+t[0]+'"><span>'+t[1]+'</span>'+t[2]+'</button>').join("");app.innerHTML=v12catalog()}else v12oldRender()};
const v12title=v5title;v5title=function(){return v12title().replace("Ver. 1.1","Ver. 1.2")};
const v12settings=v5settings;v5settings=function(){return v12settings().replace("Ver.1.1","Ver.1.2")};
document.addEventListener("error",e=>{let img=e.target,id=img?.dataset?.v12Image;if(id&&!img.dataset.v12Retried){img.dataset.v12Retried="1";img.src=V12_URLS[id]}},true);
document.addEventListener("click",e=>{let b=e.target.closest("button");if(!b||b.disabled)return;let d=b.dataset,x=v11.draft;
if(d.v12Meet!==undefined){v12unlock(d.v12Meet);render()}
else if(d.v12Pick!==undefined&&x&&v12.owned.includes(d.v12Pick)){let p=V12_BY[d.v12Pick];if(!p)return;x[p.kind]=p.id;v11save();render()}
else if(d.v12Back!==undefined&&x){if(v12valid(x,"rice"))delete x.rice;else if(v12valid(x,"koji"))delete x.koji;else if(x.values.length){x.rice="yamadanishiki";x.koji="yellow"}else v11.draft=null;v11save();render()}
else if(d.v12Change!==undefined&&x){delete x.rice;delete x.koji;v11save();render()}
});
page="title";render();
