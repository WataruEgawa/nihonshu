
"use strict";
// Per-line expression metadata. Each sprite atlas has five transparent 48×96 cells.
const V7_EMOTIONS=["joy","angry","sad","laugh","shy"];
const V7_LABELS={joy:"喜び",angry:"怒り・真剣",sad:"哀しみ",laugh:"楽しさ",shy:"照れ"};
const V7_DIALOGUES=[
[[1,"実は初めて蔵に入ったとき、私も何も分からなくてね。今はこうして案内できるのが嬉しいな。","joy"],[2,"はは、最初の頃は俺も毎日質問ばかりだったよ。分からないことは遠慮なく聞いてくれ。","laugh"]],
[[2,"昔、精米歩合の数字を逆に覚えていて、説明を間違えたことがあるんだ。あの時は落ち込んだな。","sad"],[1,"もう、直人も昔は新人だったんだね！ 今なら自信を持って説明できるよ。","laugh"]],
[[1,"麹の観察を面倒だと思って省いちゃだめ！ 小さな変化にも気を配るのが私たちの仕事なの。","angry"],[2,"紬の観察ノートは本当に丁寧だよ。……あ、本人の前で言うと少し照れるな。","shy"]],
[[2,"記録を適当に済ませるのはだめだ。見えない微生物の状態を理解するには、観察が大切なんだ。","angry"],[1,"うん。以前、変化を見落として悔しい思いをしたことがあるの。今度はちゃんと記録しようね。","sad"]],
[[2,"糖化と発酵、二つの働きが同時に進む。仕組みが分かった瞬間、俺もすごく嬉しかったよ。","joy"],[1,"ふふ、麹も酵母も名コンビだね。私たちも負けていられないなあ！","laugh"]],
[[1,"完成が近づくと、ちょっと緊張するよ。みんなで学んできたことが形になるんだね。","shy"],[2,"ここまでよく頑張ったな。……改まって言うと照れるけど、頼もしくなったよ。","shy"]],
[[1,"名前だけで良い悪いを決めつけるのはもったいないよ！ 造り手それぞれの工夫を知ってほしいな。","angry"],[2,"その通り。ラベルから新しい発見があると楽しいよな。","laugh"]],
[[2,"一人で全部できると思っていた頃は、仲間に頼るのが苦手だったんだ。失敗して初めて気付いたよ。","sad"],[1,"今は立派な仲間だよ。私も……みんなと働けて嬉しい。あれ、なんだか照れちゃった。","shy"]]
];
function v7sprite(i,emotion,extra=""){const name=i===1?"tsumugi":"naoto",idx=V7_EMOTIONS.indexOf(emotion);if(idx<0)return '<img class="v7-neutral" src="assets/'+name+'-stand.webp" alt="'+PEOPLE[i].n+'">';return '<span class="v7-sprite '+extra+'" role="img" aria-label="'+PEOPLE[i].n+'・'+V7_LABELS[emotion]+'" data-emotion="'+emotion+'" style="--v7-frame:'+idx*25+'%;--v7-atlas:url(assets/'+name+'-expressions.webp)"></span>'}
const v7baseLines=storyLines;
storyLines=function(l){let lines=v7baseLines(l).map((x,i)=>[...x,i===0?"joy":i===4?"joy":"neutral"]);let end=lines.pop();return [...lines,...V7_DIALOGUES[activeLesson],end]};
const v7basePerson=v6storyperson;
v6storyperson=function(i,active){if(i!==1&&i!==2)return v7basePerson(i,active);let lines=storyLines(LESSONS[activeLesson]),line=lines[storyStep],emotion=active&&line?line[2]:"neutral";return '<div class="v6-story-person '+(active?"speaking":"")+'">'+v7sprite(i,emotion)+'<span class="v6-art-name">'+PEOPLE[i].n+'</span></div>'};
function v7reaction(i,emotion,line){return '<div class="v7-reaction">'+v7sprite(i,emotion,"v7-small")+'<div><b>'+PEOPLE[i].n+'</b><p>'+line+'</p></div></div>'}
const v7baseLesson=lesson;
lesson=function(){let h=v7baseLesson(),l=LESSONS[activeLesson];if(storyStep>=storyLines(l).length&&answer>=0){let ok=answer===l[8];let r=ok?v7reaction(1,"joy","やったね！ ちゃんと覚えていてくれて嬉しいな。"):v7reaction(2,"sad","惜しかったな。でも、答えの理由を覚えれば次につながるよ。");return h.replace('<div class="v4game">',r+'<div class="v4game">')}return h};
const v7baseBrew=v4brew;
v4brew=function(){let h=v7baseBrew(),b=v4.batch;if(!b)return h;if(b.step>=v4stages.length){return h.replace('<div class="v4game">', '<div class="v4game">'+v7reaction(1,"laugh","完成おめでとう！ 一緒に学んだことが形になったね。")+v7reaction(2,"joy","よくやった！ 蔵の記録に残そう。"))}if(b.choice!==null){let s=v4stages[b.step],a=s.a[b.choice],good=a[2]>0,i=s.p;return h.replace('<div class="v4result">',v7reaction(i,good?"joy":"sad",good?(i===1?"その調子！ 次も一緒に頑張ろうね。":"いい選択だ。理由も覚えておこう。"):(i===1?"惜しいなあ。でも、知ることが大切だよ。":"うまくいかない時も、知識を振り返ろう。"))+'<div class="v4result">')}return h};
const v7baseProfile=v6profile;
v6profile=function(){let h=v7baseProfile(),i=v6profileIndex;if(i!==1&&i!==2)return h;return h+heading("表情コレクション","EXPRESSIONS")+'<div class="v7-expressions">'+V7_EMOTIONS.map(e=>'<figure>'+v7sprite(i,e)+'<figcaption>'+V7_LABELS[e]+'</figcaption></figure>').join("")+'</div>'};
const v7baseTitle=v5title;v5title=function(){return v7baseTitle().replace("Ver. 0.6","Ver. 0.7")};
const v7baseSettings=v5settings;v5settings=function(){return v7baseSettings().replace("Ver.0.6","Ver.0.7")};
page="title";render();
