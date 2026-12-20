# 酒蔵紀行 キャラクター・絵柄ガイド

画像生成AIで新しい絵を作るときに、毎回このファイルを読み込ませてください。
目的は、だれが・いつ作っても **同じ作品の絵に見える** ことです。

- 対象：源蔵・紬・直人・エレナの4人と、酒蔵の背景
- 正本：このファイル（`docs/art-style-guide.md`）。設定を変えたら、ここを先に直す
- 英語のプロンプト欄は、画像生成AIにそのまま貼り付けて使う

---

## 1. 使い方（毎回の手順）

1. **共通スタイル**（2章）のプロンプトを貼る
2. 作るキャラクターの **キャラクター設定**（5章）のプロンプトを続けて貼る
3. 作りたい内容（表情・ポーズ・場面）を1〜2文で足す
4. **参考画像を必ず一緒に渡す**（4章）。文章だけでは絵柄はそろいません
5. **避けるもの**（3章）をネガティブプロンプト欄に貼る
6. 出来上がったら **チェックリスト**（8章）で確認する

---

## 2. 共通スタイル

### 絵柄の決まり
- 日本の高品質なアニメ調イラスト。線ははっきり、塗りはやわらかい陰影（セル塗りとブラシ塗りの中間）
- 等身はリアル寄り（7〜7.5頭身）。デフォルメしない
- 表情は明るく自然。目は大きすぎない
- 光は「朝の酒蔵」：吊り灯籠の暖かいオレンジの光と、窓からのやわらかい自然光
- 空気感：蒸米の湯気、木の質感、少し濡れて光る床
- 和の要素は「作業着としての和装」。豪華な着物や派手な装飾はしない

### 共通プロンプト（英語・毎回最初に貼る）
```
High-quality Japanese anime illustration, clean confident line art, soft cel shading blended with gentle brush shading,
realistic proportions (7 heads tall), natural friendly expressions, warm lantern light mixed with soft daylight,
traditional Japanese sake brewery (sakagura) atmosphere, rich wood textures, light steam,
workwear-style Japanese clothing, cohesive warm color palette of indigo, cream, brick red and moss green,
consistent character design, same art style as the reference images
```

### 色の傾向
| 用途 | 色 | 目安 |
| --- | --- | --- |
| 前掛け・作務衣の主色 | 藍色（濃紺） | #262c4a 付近 |
| 生成り・下衣 | 生成り（クリーム） | #eee3cf 付近 |
| 差し色 | えんじ・朱 | #a3372f 付近 |
| 差し色（男性陣） | 苔色（モスグリーン） | #5d6b3a 付近 |
| 金具・小物 | 真鍮・木の色 | #b8893f 付近 |
| 背景の木 | 焦げ茶〜飴色 | #5a3a24〜#a0703f |

ホームは生成り、藍、朱を基調にした旅の版画です。表紙と八地方の風景は assets/journey/ を参照。蔵見学ではエレナを左、各章の説明役を右に固定し、lesson-0.webp から lesson-7.webp を背景にします。room.webp は学習一覧で使います。

### 酒蔵の共通モチーフ
- 藍染めののれん：**円の中に稲穂と徳利・猪口** の白抜き紋（作品のシンボル）
- 吊り灯籠、木桶（縄巻き）、麹蓋の木箱に入った米、手ぬぐい、櫂棒
- 白い小花の枝（桜・梅のような花）を手前に少し

---

## 3. 避けるもの（ネガティブプロンプト）

```
chibi, super deformed, exaggerated proportions, oversized eyes, glossy plastic skin, 3D render, photorealistic,
heavy outlines, neon colors, oversaturated colors, gold frames, ornate borders, fantasy armor, luxurious kimono,
sexualized pose, revealing clothing, text, watermark, logo, signature, extra fingers, deformed hands,
inconsistent outfit, different hairstyle from reference
```

日本語で言うと：デフォルメ・3D風・写真風・ネオン色・金の装飾枠・豪華な着物・露出の多い服・文字や透かし・指の崩れ・参考と違う髪型や服、は避ける。
お酒を扱うアプリなので、**酔っている様子・飲みすぎを楽しげに描くことはしない**。

---

## 4. 参考画像の渡し方

文章より参考画像のほうが効きます。毎回、次のどれかを一緒に渡してください（リポジトリの `assets/` にあります）。

| 作るもの | 渡す参考画像 |
| --- | --- |
| 紬の絵 | `assets/tsumugi.jpg`、`assets/tsumugi-stand.webp` |
| 直人の絵 | `assets/naoto.jpg`、`assets/naoto-stand.webp` |
| 2人一緒の絵 | `assets/title.jpg` |
| 源蔵・エレナの絵 | 同梱の立ち絵（`assets/characters/genzo-*.webp`、`elena-*.webp`） |
| 背景だけの絵 | `assets/title.jpg`（人物以外の部分を参考に） |

---

## 5. キャラクター設定

### 紬（つむぎ）｜麹担当・29歳 ✅ 画像で確認済み
**性格とポーズの傾向**：明るく世話好き。腕を広げる・前に差し出すなど、開いた動き。笑顔が基本。

**見た目**
- 髪：焦げ茶のふんわりしたくせ毛。後頭部で **お団子**、顔まわりに後れ毛
- 髪飾り：赤白の **縞のリボン** と小さな白い花
- 目：茶色。明るく開いた笑顔
- 上衣：**生成り地に朱の花柄** の着物風の上衣。袖口を **赤い紐でたすき上げ**
- 前掛け：**藍色**、裾に **白抜きの稲穂と波** の柄。黒い肩ひも（サロペット風）
- 帯：**赤と白の縞** の帯を前で大きく蝶結び
- 下衣：生成りのもんぺ風ズボン
- 足元：黒いゴム長靴、上の縁が赤
- 小物：前掛けのポケットに手ぬぐい（白地に赤い線）、温度計などの道具。手に **櫂棒** や **藍の波柄の猪口**

```
Tsumugi, 29-year-old woman, koji maker at a sake brewery. Cheerful, caring, open friendly gestures.
Dark brown wavy hair in a loose bun with loose strands framing her face, red-and-white striped ribbon and small white flowers in her hair, brown eyes, bright smile.
Cream kimono-style top with coral-red flower pattern, sleeves tied back with red cords (tasuki),
indigo work apron with white rice-ear and wave pattern, dark suspender straps,
red-and-white striped sash tied in a big bow at the front, cream baggy work trousers,
black rubber boots with red rims, white towel with red lines tucked in apron pocket.
```

### 直人（なおと）｜蔵人・23歳 ✅ 画像で確認済み
**性格とポーズの傾向**：実直で照れ屋。腕組み、櫂棒を両手で持つなど、落ち着いた立ち姿。表情は穏やかな微笑み。

**見た目**
- 髪：黒髪、やや長めの短髪で **ゆるいくせ毛**
- 額：**白地に藍の模様の手ぬぐい** を鉢巻きに。結び目の端が横に流れる
- 目：黒〜焦げ茶。落ち着いた目つき
- 上衣：**藍色の作務衣**、袖をまくり、袖の内側は生成り。肩に **藍の波（青海波）** の白抜き
- 首：**苔色（モスグリーン）の手ぬぐい** を肩にかける
- 腰：**生成りの太い縄紐** を結んで房を垂らす
- 前掛け：藍色、白抜きの **富士山・稲穂・波** の柄。ポケットに温度計
- 下衣：**苔色のゆったりしたズボン**
- 足元：黒いゴム長靴、底が苔色
- 小物：長い **櫂棒**

```
Naoto, 23-year-old man, young brewer at a sake brewery. Honest, hardworking, a little shy; calm smile.
Black slightly long wavy hair, white headband towel with indigo pattern tied around his forehead with trailing ends, dark calm eyes.
Indigo samue work jacket with rolled sleeves showing cream lining, white seigaiha wave pattern on the shoulder,
moss-green towel around the neck, thick cream rope belt tied with tassels,
indigo apron with white Mount Fuji, rice-ear and wave pattern, thermometer in apron pocket,
moss-green baggy trousers, black rubber boots with moss-green soles, holding a long wooden mash paddle.
```

### 源蔵（げんぞう）｜杜氏・63歳
**性格とポーズの傾向**：蔵をまとめるベテラン杜氏。厳しくも温かい。どっしりした立ち姿、腕組み、豪快な笑い。

**見た目（設定。公開中の立ち絵を見て、違う点はここを直してください）**
- 年齢感：60代。白髪まじりの短髪、日に焼けた肌、目尻のしわ
- 服：紬・直人と同じ **藍の作業着＋前掛け** の系統。杜氏らしく落ち着いた色（藍・墨・生成り）
- 差し色：控えめに。若手との違いは **色数を減らし、渋くする** ことで出す
- 小物：手ぬぐい、帳面、櫂棒など

```
Genzo, 63-year-old master brewer (toji) of a sake brewery. Strict but warm, dignified, hearty laugh.
Short graying hair, sun-tanned skin, crow's feet, sturdy build.
Indigo and charcoal traditional work clothes with an indigo apron, cream accents, muted colors (fewer colors than the young brewers),
towel and notebook or wooden paddle as props. Same outfit system as the other brewers.
```

### エレナ｜見習い蔵人・24歳
**性格とポーズの傾向**：海外から日本酒を学びに来た見習い。好奇心旺盛で、**ノートを片手に** 毎日発見をする。手を振る・考え込む・驚く・ガッツポーズなど、表情がいちばん豊か。

**見た目（設定。公開中の立ち絵を見て、違う点はここを直してください）**
- 外見：金髪の三つ編みと藍色のリボン。青い目。assets/characters/elena-neutral.webp を参照。
- 服：蔵の作業着（藍の前掛け系統）。見習いらしく **少し新しい・きれいな** 着こなし
- 小物：**メモ帳とペン**（必須。エレナの記号）

```
Elena, 24-year-old apprentice brewer who came from abroad to learn about sake. Curious, energetic, expressive.
Always carries a small notebook and pen. Wears the brewery workwear (indigo apron system) neatly, like a newcomer.
Hair and eye color must match the reference image.
```

> 同梱の立ち絵を正本とし、作画時は表情ごとに顔と衣装の違いを確認してください。

---

## 6. 表情差分

アプリで使っている表情の一覧です。**差分は「同じポーズ・同じ服・同じ構図」で、顔と手の動きだけを変える** のが原則です。

| キャラクター | 表情（ファイル名の末尾） |
| --- | --- |
| 源蔵 | teach（指を上げて解説）、neutral（通常）, joy（喜び）, angry（真剣）, sad（しみじみ）, laugh（豪快に笑う） |
| 紬 | joy, angry（真剣に注意）, sad, laugh, shy（照れ） |
| 直人 | joy, angry（真剣）, sad, laugh, shy |
| エレナ | note（メモを取る）、neutral, welcome（歓迎）, think（考え中）, surprise（驚き）, shy, joy, laugh, cheer（応援）, wave（手を振る）, proud（得意げ） |

表情を足す場合は、アプリ側にも登録が必要です（`data/catalog.js` の `characters`）。

差分用の追記例：
```
Same character, same outfit, same pose and framing as the reference image. Only change the facial expression to: [shy, slightly blushing, looking aside].
```

---

## 7. 素材の仕様

### キャラクター立ち絵
- **全身、頭から靴の先まで**。足元を切らない
- 背景は **透過**（PNG または WebP）
- 縦長、目安 **1024×1536px 以上**（最低 768×1152px）
- 正面〜やや斜め。画面の下端に足元をそろえる（会話画面で並べるため）
- 1枚に1人

### 背景
- 横長 **16:9（1920×1080px 以上）** と、縦長 **9:16** の両方があると、スマホ・PCの両方で使いやすい
- 人物を入れない
- 画面下3分の1に文字ボックスが重なるので、大事なものは中央〜上に置く

### ファイル名
- 立ち絵：`<キャラID>-<表情>.webp`（例：`tsumugi-shy.webp`、`genzo-laugh.webp`）
- キャラID：`genzo` / `tsumugi` / `naoto` / `elena`
- 背景：`bg-<場所>-<横 or 縦>.webp`（例：`bg-kura-wide.webp`）

---

## 8. チェックリスト（できた絵を確認する）

- [ ] 参考画像と **髪型・髪色・髪飾り** が同じ
- [ ] 服の **色と柄**（前掛けの柄、帯、手ぬぐい）が設定どおり
- [ ] 等身・顔の描き方が他の絵とそろっている（デフォルメになっていない）
- [ ] 指・手の形が崩れていない
- [ ] 文字・透かし・ロゴが入っていない
- [ ] 立ち絵は全身で、背景が透過されている
- [ ] 色が派手すぎない（アプリの暗い背景に置いて浮かない）
- [ ] 飲酒を過度に楽しげに描いていない
