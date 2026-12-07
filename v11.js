
"use strict";
// Creative flavor design: all numerical values are fictional game units, not brewing instructions.
const V11_REGIONS=[
["北海道","北の大地","旭川など、道内の蔵が地域の米や水を生かす。"],
["東北","米と技の里","岩手の南部杜氏や秋田の酵母など、技術の歴史も学べる。"],
["関東","花と地酒","茨城の花酵母をはじめ、蔵ごとの工夫が面白い。"],
["中部","山と雪の国","新潟の地酒、諏訪の酵母、白州の水など多彩な背景。"],
["近畿","酒造文化の中心地","灘と伏見は長く日本酒文化を支えてきた産地。"],
["中国","蔵の歴史と革新","広島の西条、山口の新しい挑戦などを知ろう。"],
["四国","海と山の食文化","高知や香川など、地域の食文化と酒の関係に注目。"],
["九州","米の酒と蒸留酒の文化","佐賀・福岡の日本酒に加え、九州の焼酎文化も学べる。"]
];
const V11_BRANDS=[
["男山","男山株式会社","北海道","北海道・旭川","銘柄","旭川の地酒。北海道産米を生かした製品もある。","https://www.otokoyama.com/"],
["南部美人 特別純米酒","南部美人","東北","岩手県・二戸","特別純米酒","岩手の酒米ぎんおとめを使用。2017年IWCの最高賞を受賞した商品。","https://www.nanbubijin.co.jp/sake/type/tokubetsu_junmaishu/"],
["新政 No.6","新政酒造","東北","秋田県・秋田","生酒シリーズ","1930年に同蔵で採取された六号酵母にちなむ名称。定番生酒のシリーズ。","https://www.aramasa.jp/collection/no.6.html"],
["浦霞 禅","佐浦","東北","宮城県・塩竈","銘柄・商品","吟醸酒を広く知ってもらう時代の試みとして生まれた酒銘。","https://www.urakasumi.com/300th/history/"],
["来福","来福酒造","関東","茨城県・筑西","銘柄","天然の花酵母と多彩な酒米を使用する蔵。","https://raifuku.co.jp/"],
["久保田 千寿","朝日酒造","中部","新潟県・長岡","吟醸酒","久保田は創業時の屋号に由来する。千寿はシリーズの代表的な商品。","https://www.asahi-shuzo.co.jp/kubota/senjyu/"],
["七賢 風凛美山","山梨銘醸","中部","山梨県・北杜","純米酒","白州の蔵元。風凛美山は米の旨味を感じられる辛口酒として紹介されている。","https://www.sake-shichiken.co.jp/products/sake"],
["特製ゴールド賀茂鶴","賀茂鶴酒造","中国","広島県・東広島","大吟醸酒","1958年発売。大吟醸酒の早い時期の市販例として知られる。","https://dive-hiroshima.com/explore/81/"],
["獺祭 磨き二割三分","株式会社 獺祭","中国","山口県","純米大吟醸酒","商品名の二割三分は精米歩合23％を表す。酒米は山田錦。","https://dassai.com/product/main/23.html"],
["酔鯨 特別純米酒","酔鯨酒造","四国","高知県","特別純米酒","米の旨味とすっきりした後味を特徴とする商品。鯨のマークが印象的。","https://suigei.co.jp/collection/564.html"],
["川鶴","川鶴酒造","四国","香川県・観音寺","銘柄","1891年創業以来、讃岐の観音寺で酒造りを続ける蔵。","https://sanuki-sake.com/%E5%B7%9D%E9%B6%B4%E9%85%92%E9%80%A0%E6%A0%AA%E5%BC%8F%E4%BC%9A%E7%A4%BE/"],
["七田","天山酒造","九州","佐賀県","純米酒シリーズ","2001年に生まれたブランド。地元佐賀の米を中心に米の個性を重視する。","https://tenzan.co.jp/shichida-brand/"],
["繁桝 特別純米酒","高橋商店","九州","福岡県・八女","特別純米酒","米のふくらみと軽やかさを特徴とする商品。繁桝の名には繁昌への願いが込められている。","https://shigemasu.co.jp/product/tokubetujunmai/"]
];
for(const [n,b,r,p,t,d,u] of V11_BRANDS){SAKE.push([n,b,t,p,d,u,"#526a65",n]);BREWERIES.push([b,p,r,n,d,u,"#526a65"])}
const V11_AXES=["香り","甘み","旨味","酸味","余韻"];
const V11_CONTRACTS=[
["自由醸造","好みの香味を自由に選ぶ",null],
["春の花見会","華やかな香りとやわらかな甘み",[4,4,2,2,2]],
["海辺の食卓","すっきりした香味、軽快な余韻",[2,1,2,3,1]],
["山里の郷土料理","米の旨味としっかりした余韻",[2,2,4,2,4]],
["新しい個性展","明るい酸味と華やかな香り",[4,2,2,4,3]]
];
const V11_STAGES=[
["香りをデザイン",1,"香りは酒を表現する言葉の一つ。どんな印象を目指す？",["穏やか","花のような","果実のような","華やか","個性的な香り"],"香りの強さや種類は製品によって違います。"],
["甘辛のイメージ",2,"甘みの方向を決めよう。辛口だけが優れているわけではないよ。",["すっきり辛口風","やや辛口風","中間","やわらかい甘み","豊かな甘み"],"日本酒度は甘辛の手掛かりの一つ。酸味なども味の印象に影響します。"],
["米の旨味",0,"軽やかな酒も、コクのある酒も、どちらも個性じゃ。",["軽やか","繊細","ほどよい","ふくらみ","豊かなコク"],"精米歩合だけで味や品質を判断することはできません。"],
["酸味の印象",3,"酸味も魅力なんですね！ どんな印象にしましょう？",["穏やか","やさしい","ほどよい","爽やか","印象的な酸味"],"酸味は味の輪郭や甘みの感じ方に関わります。"],
["余韻をデザイン",1,"最後の印象を決めよう。自分らしい一本にしようね。",["軽快に切れる","短め","ほどよい","じんわり","長い余韻"],"余韻とは味や香りの印象が残ること。長さだけで優劣は決まりません。"]
];
function v11read(){try{let a=JSON.parse(localStorage.getItem("kamoshi-v11")||"null");if(a&&Array.isArray(a.discovered)&&Array.isArray(a.missions)&&a.review&&typeof a.review==="object")return a}catch{}return {draft:null,discovered:[],missions:[],review:{},attempts:0}}
let v11=v11read(),v11region="すべて",v11topic="すべて",v11q=null;
if(v11.draft&&(!Number.isInteger(v11.draft.contract)||!V11_CONTRACTS[v11.draft.contract]||!Array.isArray(v11.draft.values)||v11.draft.values.some(x=>!Number.isInteger(x)||x<1||x>5)||v11.draft.values.length>5))v11.draft=null;
function v11save(){try{localStorage.setItem("kamoshi-v11",JSON.stringify(v11))}catch{}}
function v11esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function v11bars(values,target=null){return '<div class="v11-bars">'+V11_AXES.map((a,i)=>'<div class="v11-bar"><span>'+a+'</span><div class="v11-track"><i style="width:'+((values[i]||0)*20)+'%"></i>'+(target?'<em style="left:'+(target[i]*20)+'%" title="目標"></em>':"")+'</div><b>'+(values[i]??"—")+'</b></div>').join("")+'</div>'}
function v11result(d){let a=d.values,t=V11_CONTRACTS[d.contract][2];let score=t?Math.round(Math.max(45,100-a.reduce((sum,x,i)=>sum+Math.abs(x-t[i]),0)*4)):85;let theme=a[0]>a[2]?0:a[2]>a[0]?1:2;return {score,theme,id:v8choose(theme,score),style:a[0]>=4&&a[2]<=3?"華やか":a[2]>=4?"濃醇":a[1]<=2&&a[4]<=2?"軽快":"調和"}}
function v11header(title,sub){return '<div class="v11-top"><button class="btn" data-go="home">‹ ホーム</button><div><small>'+sub+'</small><h2>'+title+'</h2></div><button class="btn" data-go="field">町へ</button></div>'}
const v11legacyBrew=v4brew;
v4brew=function(){if(v4.batch)return '<div class="v11-note">以前の仕込みを引き継いでいます。<button class="btn" data-v11-archive>旧仕込みを中断して自由醸造へ</button></div>'+v11legacyBrew();let d=v11.draft;
if(!d)return v11header("自分だけの酒を醸す","SAKE DESIGN STUDIO")+'<div class="v11-hero"><div>'+v10img(1,"joy")+'</div><div><h2>正解は、ひとつじゃない。</h2><p>香りや味の方向を決め、好きな個性の一本を完成させよう。依頼に挑戦しても、自由に造っても大丈夫。</p><small>香味設計は架空のゲームです。実際の醸造条件や製法を再現しません。</small></div></div><div class="v11-contracts">'+V11_CONTRACTS.map((x,i)=>'<button class="v11-choice" data-v11-start="'+i+'"><b>'+x[0]+'</b><small>'+x[1]+'</small>'+(v11.missions.includes(i)?'<span>達成済み</span>':"")+'</button>').join("")+'</div><button class="btn" data-go="academy">酒ディプロマ入門（任意） ›</button>';
let c=V11_CONTRACTS[d.contract],i=d.values.length;
if(i===5){let r=v11result(d);return v11header("あなただけの完成酒","YOUR ORIGINAL SAKE")+'<div class="v11-work"><div class="v11-reward">'+v8art(r.id,true)+'<h2>'+r.style+'な一本</h2><p>'+(d.contract?"依頼との一致度 "+r.score+" / 100":"自由作品・完成")+'</p></div><div class="v4game"><h2>香味プロフィール</h2>'+v11bars(d.values,c[2])+'<p>金賞・銀賞はゲーム上の依頼達成度であり、実際の品質や味の優劣ではありません。</p><label>オリジナルの酒銘（任意）<input id="v11-name" maxlength="24" placeholder="'+V8_BOTTLES[r.id].n+'" value="'+v11esc(d.name||"")+'"></label><button class="btn primary" data-v11-finish>完成酒を蔵の記録に保存</button><button class="btn" data-v11-back>‹ 最後の選択を変更</button></div></div>'}
let a=V11_STAGES[i];return v11header(c[0],"DESIGN "+(i+1)+" / 5")+'<div class="v11-work"><div class="v11-guide">'+v10img(a[1],"joy")+'<p><b>'+PEOPLE[a[1]].n+'</b>　'+a[2]+'</p></div><div class="v4game"><div class="v11-progress">'+V11_STAGES.map((_,j)=>'<i class="'+(j<=i?"on":"")+'"></i>').join("")+'</div><h2>'+a[0]+'</h2>'+v11bars(d.values,c[2])+(c[2]?'<p class="v11-help">金色の目印は依頼の香味イメージ。合わせても、外して個性を出してもOK。</p>':"")+'<div class="v11-options">'+a[3].map((x,j)=>'<button class="v11-choice" data-v11-pick="'+(j+1)+'">'+x+'</button>').join("")+'</div><details><summary>豆知識を読む（任意）</summary><p>'+a[4]+'</p></details><button class="btn" data-v11-back>‹ '+(i?"前の選択へ":"依頼選択へ")+'</button></div></div>'};
const V11_QUESTIONS=[
["基礎","精米歩合とは何を表す？",["米を削った重量割合","精米後に残った米の重量割合","米の水分割合","麹の重量割合"],1,"玄米に対して精米後に残った白米の重量割合。"],
["基礎","米麹の主な役割は？",["糖化を助ける酵素を生み出す","瓶の色を変える","酒を蒸留する","米を栽培する"],0,"麹の酵素が米のデンプンなどを分解する。"],
["基礎","酵母は糖から主に何を生み出す？",["デンプン","酒米","アルコールと二酸化炭素","食塩"],2,"酵母がアルコール発酵を担う。"],
["基礎","並行複発酵とは？",["蒸留を二度行う","糖化とアルコール発酵が並行する","米を二種類使う","火入れを二度行う"],1,"日本酒のもろみでは糖化と発酵が同時に進む。"],
["基礎","上槽は何を分ける工程？",["白米と玄米","酵母と麹菌","酒と酒粕","水と精米"],2,"もろみから液体の酒と固形分を分ける。"],
["表示","純米酒について正しいものは？",["醸造アルコールを原料に加えない","必ず甘口","必ず精米歩合50％以下","必ず生酒"],0,"純米酒は米・米麹を原料とし、醸造アルコールを加えない。"],
["表示","吟醸酒の精米歩合の上限は？",["70％","80％","60％","90％"],2,"吟醸酒は精米歩合60％以下などの要件を満たす。"],
["表示","大吟醸酒の精米歩合の上限は？",["60％","50％","70％","80％"],1,"大吟醸酒は精米歩合50％以下などの要件を満たす。"],
["表示","生酒とは？",["熟成が必須の酒","炭酸入りの酒","加熱殺菌をしていない酒","酒粕を含む全ての酒"],2,"生酒は製成後一切加熱処理をしない清酒。"],
["香味","薫酒の特徴は？",["華やかな香り","熟成香と重厚さ","穏やかで濃醇","軽快で香りが穏やか"],0,"SSIの4タイプ分類では香りの高いタイプ。"],
["香味","爽酒の特徴は？",["濃厚な熟成香","華やかで重厚","軽快でなめらか","強い熟成感"],2,"爽酒は軽快でなめらかな香味のタイプ。"],
["香味","醇酒の特徴は？",["コクのある味わい","すべて炭酸入り","すべて強い果実香","熟成が必須"],0,"醇酒はコクのあるタイプとして分類される。"],
["香味","熟酒の特徴は？",["軽快な香味のみ","複雑な熟成香や濃厚さ","必ず無色無香","常に生酒"],1,"熟酒は熟成由来の複雑な香味が特徴。"],
["地域","灘の酒造地域で知られるのは？",["宮城県","京都府","兵庫県","長野県"],2,"神戸・西宮などの灘は歴史ある酒造地域。"],
["地域","伏見の酒造地域はどこ？",["京都府","福岡県","岩手県","高知県"],0,"京都の伏見には歴史ある酒蔵が集まる。"],
["地域","新政の名称と深く関係する酵母は？",["きょうかい7号","きょうかい6号","きょうかい9号","きょうかい10号"],1,"1930年に新政酒造で採取された六号酵母が由来。"],
["地域","南部美人 特別純米酒の酒米は？",["五百万石","雄町","ぎんおとめ","愛山"],2,"岩手の酒造好適米ぎんおとめを使用する商品。"],
["地域","来福酒造の所在地は？",["茨城県","秋田県","兵庫県","香川県"],0,"茨城県筑西市の蔵で、花酵母の活用でも知られる。"],
["焼酎","本格焼酎はどの酒類の仲間？",["醸造酒","蒸留酒","混成酒のみ","清涼飲料"],1,"本格焼酎は伝統的な蒸留酒。"],
["焼酎","泡盛の伝統と深く関係する地域は？",["北海道","新潟","沖縄","京都"],2,"泡盛は沖縄の酒文化を代表する蒸留酒。"],
["焼酎","芋焼酎の主原料として代表的なものは？",["さつまいも","大豆","ぶどう","小麦だけ"],0,"芋焼酎には甘藷などが使われる。"]
];
const V11_TOPICS=["すべて","基礎","表示","香味","地域","焼酎","間違い復習"];
function v11quizstart(topic){v11topic=topic;let pool=V11_QUESTIONS.map((_,i)=>i).filter(i=>topic==="すべて"||topic==="間違い復習"&&v11.review[i]?.wrong>0&&!v11.review[i]?.mastered||V11_QUESTIONS[i][0]===topic);v11q={ids:v4shuffle(pool).slice(0,5),i:0,pick:null,score:0};render()}
function v11academy(){let mastered=Object.values(v11.review).filter(r=>r.mastered).length,h=v11header("酒ディプロマ入門","OPTIONAL STUDY")+'<div class="v4game"><p>非公式の基礎学習。実際の試験は日本酒・焼酎の教本、テイスティング等を含みます。<a href="https://www.sommelier.jp/exam/sake-diploma" target="_blank" rel="noopener">公式試験案内</a></p><p>習得 '+mastered+' / '+V11_QUESTIONS.length+' 問</p>';
if(!v11q)return h+'<div class="v11-contracts">'+V11_TOPICS.map(t=>'<button class="v11-choice" data-v11-topic="'+t+'">'+t+'</button>').join("")+'</div></div>';
if(v11q.i>=v11q.ids.length)return h+'<h2>'+v11q.score+' / '+v11q.ids.length+' 正解</h2><p>'+(v11q.ids.length?"学習記録を保存しました。":"復習が必要な問題はありません。")+'</p><button class="btn primary" data-v11-quizmenu>分野選択へ</button><button class="btn" data-go="brew">酒づくりへ</button></div>';
let id=v11q.ids[v11q.i],q=V11_QUESTIONS[id];if(!v11q.order)v11q.order=v4shuffle([0,1,2,3]);return h+'<span class="v4badge">'+q[0]+' '+(v11q.i+1)+' / '+v11q.ids.length+'</span><h2>'+q[1]+'</h2>'+v11q.order.map(i=>'<button class="v4choice '+(v11q.pick!==null?(i===q[3]?"good":i===v11q.pick?"bad":""):"")+'" data-v11-answer="'+i+'" '+(v11q.pick!==null?"disabled":"")+'>'+q[2][i]+'</button>').join("")+(v11q.pick!==null?'<div class="v4result">'+q[4]+'</div><button class="btn primary" data-v11-next>次へ ›</button>':"")+'<button class="btn" data-v11-quizmenu>分野選択へ</button></div>'}
const v11oldPractice=v4practice;v4practice=function(){return (v4practiceMode==="menu"?'<div class="v11-note"><b>酒ディプロマを目指す方へ</b><button class="btn primary" data-go="academy">分野別・間違い復習クイズ ›</button></div>':"")+v11oldPractice()};
function v11brandRegion(i){return i<5?["東北","中部","中部","近畿","近畿"][i]:V11_BRANDS[i-5][2]}
function v11regionButtons(){return '<div class="v11-regions">'+["すべて",...V11_REGIONS.map(x=>x[0])].map(r=>'<button class="btn '+(r===v11region?"primary":"")+'" data-v11-region="'+r+'">'+r+'</button>').join("")+'</div>'}
galleryCards=function(){let rows=SAKE.map((s,i)=>[s,i]).filter(([s,i])=>(!onlyFav||fav.has(i))&&(v11region==="すべて"||v11brandRegion(i)===v11region)&&s.join(" ").includes(filter));return rows.length?rows.map(([s,i])=>'<article class="card v11-brand"><div class="v11-brand-cap"><span>'+v11brandRegion(i)+'</span><span>'+s[2]+'</span></div><div class="pad"><button aria-label="お気に入り" class="favorite '+(fav.has(i)?"on":"")+'" data-fav="'+i+'">'+(fav.has(i)?"♥":"♡")+'</button><h3>'+s[0]+'</h3><p>'+s[1]+'・'+s[3]+'</p><p>'+s[4]+'</p><button class="btn '+(v11.discovered.includes(i)?"":"primary")+'" data-v11-discover="'+i+'">'+(v11.discovered.includes(i)?"発見済み":"発見ノートに記録")+'</button><p><a href="'+s[5]+'" target="_blank" rel="noopener">出典・蔵元情報 ›</a></p></div></article>').join(""):'<div class="empty">該当する銘柄がありません。</div>'};
const v11oldGallery=gallery;gallery=function(){return v11oldGallery().replace('<p class="small">銘柄の背景を知る。瓶とラベルは学習用の創作イラストです。</p>','<p class="small">全国 '+SAKE.length+' 銘柄・商品。発見 '+v11.discovered.length+' / '+SAKE.length+'。銘柄全体の特徴と個別商品の特徴を区別しています。</p>'+v11regionButtons()).replace(/<p class="foot">[^<]*<\/p>/,'<p class="foot">実在の銘柄・商品を紹介する学習図鑑。購入機能はありません。</p>')};
const v11oldBreweries=breweries;breweries=function(){return v11oldBreweries().replace("初版は実在する5蔵を収録。","実在する"+BREWERIES.length+"蔵を収録。").replace(/<option>すべて<\/option><option>東北<\/option><option>中部<\/option><option>近畿<\/option>/,["すべて",...V11_REGIONS.map(x=>x[0])].map(x=>"<option>"+x+"</option>").join(""))};
function v11atlas(){return v11header("全国地酒めぐり","REGIONAL DISCOVERY")+'<div class="v11-contracts">'+V11_REGIONS.map(([r,n,d])=>'<button class="v11-choice" data-v11-tour="'+r+'"><b>'+r+' · '+n+'</b><small>'+d+'</small><span>'+SAKE.filter((_,i)=>v11brandRegion(i)===r).length+' 件収録</span></button>').join("")+'</div><div class="v4game"><h3>地域で味が決まるわけではない</h3><p>風土や食文化は大切な背景ですが、同じ県でも酒質は多様です。蔵元や個別商品ごとの特徴を発見しよう。</p><a href="https://japansake.or.jp/sake/about-sake/sake-culture/" target="_blank" rel="noopener">日本酒造組合中央会：日本酒と文化</a></div>'}
const v11oldVenue=v9venueUI;v9venueUI=function(){let h=v11oldVenue();if(v9venue==="shop"||v9venue==="festival")h=h.replace('<div class="v4game v9-venue-content">','<div class="v4game v9-venue-content"><button class="v9-gold" data-go="atlas">全国の地酒を発見する ›</button>');return h};
const v11oldCollection=v4collection;v4collection=function(){let h=v11oldCollection();return h.replace('<div class="v4collection">','<div class="v11-note"><b>香味設計の記録</b><p>依頼達成 '+v11.missions.filter(x=>x>0).length+' / 4 · 銘柄発見 '+v11.discovered.length+' / '+SAKE.length+'</p></div><div class="v4collection">')+heading("オリジナル酒の香味ノート","MY RECIPES")+'<div class="v11-contracts">'+v4.collection.filter(c=>Array.isArray(c.flavor)).map(c=>'<div class="v4game"><h3>'+v11esc(c.name)+'</h3>'+v11bars(c.flavor)+'<p>'+v11esc(c.style)+'・'+v11esc(V11_CONTRACTS[c.contract]?.[0]||"自由醸造")+'</p></div>').join("")+'</div>'};
const v11oldFront=home;home=function(){return v11oldFront().replace('</section>','<div class="v11-front-shortcuts"><button data-go="brew">自由醸造</button><button data-go="atlas">全国地酒めぐり</button><button data-go="academy">酒ディプロマ入門</button></div></section>')};
const v11title=v5title;v5title=function(){return v11title().replace("Ver. 1.0","Ver. 1.1")};
const v11settings=v5settings;v5settings=function(){return v11settings().replace("Ver.1.0","Ver.1.1")};
const v11oldRender=render;render=function(){if(page==="academy"||page==="atlas"){document.body.classList.remove("v5-front");document.body.classList.remove("v9-front-mode");document.body.classList.remove("story-mode");document.body.classList.remove("v4-title-mode");document.getElementById("topProgress").textContent=v4rank()+" · "+v4.xp+" XP";document.getElementById("nav").innerHTML=tabs.map(t=>'<button data-go="'+t[0]+'"><span>'+t[1]+'</span>'+t[2]+'</button>').join("");app.innerHTML=page==="academy"?v11academy():v11atlas()}else v11oldRender()};
const v11oldGo=go;go=function(p){if(p==="academy")v11q=null;if(p==="gallery")v11region="すべて";v11oldGo(p)};
document.addEventListener("input",e=>{if(e.target.id==="v11-name"&&v11.draft){v11.draft.name=e.target.value;v11save()}});
document.addEventListener("click",e=>{let b=e.target.closest("button");if(!b||b.disabled)return;let d=b.dataset;
if(d.v11Archive!==undefined&&v4.batch){v11.legacyBatch=v4.batch;v4.batch=null;v4save();v11save();render()}
else if(d.v11Start!==undefined){let i=+d.v11Start;if(!V11_CONTRACTS[i])return;v11.draft={contract:i,values:[],name:""};v11save();render()}
else if(d.v11Pick!==undefined&&v11.draft&&v11.draft.values.length<5){let n=+d.v11Pick;if(n<1||n>5)return;v11.draft.values.push(n);v11save();render()}
else if(d.v11Back!==undefined&&v11.draft){if(v11.draft.values.length)v11.draft.values.pop();else v11.draft=null;v11save();render()}
else if(d.v11Finish!==undefined&&v11.draft?.values.length===5){let x=v11.draft,r=v11result(x);let name=(x.name||"").replace(/[&<>"']/g,"").trim().slice(0,24)||V8_BOTTLES[r.id].n;v4.collection.unshift({name,bottleId:r.id,score:r.score,theme:r.theme,stats:[0,0,0],flavor:x.values.slice(),style:r.style,contract:x.contract,materials:v12team(x).map(p=>p.id),fairyBonus:v12bonus(x)});if(r.score>=90&&!v11.missions.includes(x.contract))v11.missions.push(x.contract);v4.best=Math.max(v4.best,r.score);v4.xp+=25+v12bonus(x);v11.attempts++;v11.draft=null;v4save();v11save();go("collection")}
else if(d.v11Topic!==undefined)v11quizstart(d.v11Topic);
else if(d.v11Quizmenu!==undefined){v11q=null;render()}
else if(d.v11Answer!==undefined&&v11q&&v11q.pick===null){let id=v11q.ids[v11q.i],q=V11_QUESTIONS[id],pick=+d.v11Answer;v11q.pick=pick;let r=v11.review[id]||{wrong:0,mastered:false};if(pick===q[3]){v11q.score++;if(!r.mastered){v4.xp+=3;v4save()}r.mastered=true}else{r.wrong++;r.mastered=false}v11.review[id]=r;v11save();render()}
else if(d.v11Next!==undefined&&v11q?.pick!==null){v11q.i++;v11q.pick=null;v11q.order=null;render()}
else if(d.v11Region!==undefined){v11region=d.v11Region;render()}
else if(d.v11Tour!==undefined){go("gallery");v11region=d.v11Tour;render()}
else if(d.v11Discover!==undefined){let i=+d.v11Discover;if(SAKE[i]&&!v11.discovered.includes(i)){v11.discovered.push(i);v4.xp+=2;v4save();v11save();render()}}
});
