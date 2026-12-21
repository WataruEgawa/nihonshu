# 酒蔵紀行｜日本酒の旅と記録 3.1.0

**日本酒の文化を知り、記録を残す。** 地域の酒造り文化を学ぶと、その都道府県の学習スタンプが押される静的Webアプリ。飲酒は必要ありません。47都道府県の地図を埋めながら、地域の特徴や銘柄を知り、紬・直人・源蔵・エレナと一緒に酒造りも学べる。

- **今週のおすすめ銘柄**　20歳以上の確認後、各県の先頭で地域の銘柄を1件紹介。端末の時刻を日本時間に換算し、月曜0時に同梱データの掲載順で交代します。1銘柄の地域では紹介文を切り替えます。日記の内容は選定に使用しません。
- **記録**：全国の銘柄データベースから選ぶか、リストにない銘柄を名前と都道府県で登録。種類、飲んだ日・場所、味わい5軸（香り・甘み・旨味・酸味・余韻）、好みの評価、メモ。
- **スタンプ地図**：本物の都道府県の形の地図（Natural Earthの境界データ、`scripts/build-map.mjs`で生成）と8地方の進み具合。県ページに地域の特徴、図鑑の銘柄、自分の記録。
- **称号**：はじめの学習、5・10・24・47都道府県、地域文化・酒造り学習の進捗など。
- **学ぶ**：酒造りの八章。蔵見学、切り替え式の図解、確認・応用の2問で進み、修了した章の要点は「見学のしおり」に残ります。
- **酒日記**：記録一覧（編集・削除）、データベース（Supabase の全国銘柄を検索して、そのまま記録へ）、称号一覧。県ページにもその県の銘柄を表示。
- **シェア**：スタンプ地図を画像にして、スマホの共有ボタンからX・LINEなどへ。共有ボタンがない環境ではXやLINEの共有リンク、リンクのコピー、画像の保存。こちら側のアカウントやAPIキーは不要。
- **設定**：端末連動・ライト・ダーク、日本語／English、記録の書き出し・読み込み、元に戻す、リセット、復元データも含む完全削除。
- 20歳以上の確認と適正飲酒の表示。年齢未確認・20歳未満は文化学習のみ利用可能。飲酒記録・銘柄検索は年齢確認後に利用可能。記録は端末内に保存。PWA・オフライン対応。

ホームから地図・八地方・スタンプ帳・学習・日記へ直接進めます。おすすめや酒日記、銘柄検索を初めて開くときに年齢を確認します。酒蔵紀行への改名後も保存キー、移行データとアプリIDを維持します。

[ストア掲載文](docs/store/listing.md) · [申請前の確認](docs/store/release.md) · [イラストとフォント](assets/README.md)

## 構成

```
index.html          画面の枠とscriptの読み込み順
engine/             AI HEARTと共通のエンジン（変更はAI HEART側で。engine/README.md）
data/               都道府県・地方・銘柄・章・キャラクターのID（文言は持たない）
locales/<lang>/     文言（ja が正本、en 翻訳）。catalog.js は生成物
game/rules.js       保存形式・スタンプ・称号・案内役の反応（DOMなし、nodeでテスト）
game/store.js       エンジンの状態管理・セーブ・バックアップ枠の配線、旧版データの引き継ぎ
game/cloud.js       Supabase への接続と銘柄データベースの検索（KB_CLOUD）。端末内検索とオンライン検索
supabase/           テーブル定義（migrations/）とサンプルデータ（seed/）
vendor/             supabase-js のブラウザ版（vendor/README.md）
ui/                 i18n、部品、各画面、ルーティングとイベント
styles/base.css     共通のタイポグラフィ、ヘッダー、ナビゲーション
styles/app.css      表紙、地図、スタンプ帳、学習、記録の画面スタイル
build.mjs           Vercelビルド（public/ へ出力、キャラクター画像の取り込み、sw.js生成）
```

## 銘柄検索

ビルド時に `supabase/seed/sake_brands.tsv` から776件を同梱します。環境変数なしで端末内検索が可能です。オンライン検索が有効な場合も、接続に失敗したときは同梱データを使います。ページの途中でデータソースを混ぜません。

### Supabase

接続先は Supabase プロジェクト「nihonshu」（`https://kpspqsbavpdiycegfyjw.supabase.co`、東京）。`build.mjs` が環境変数から `public/data/build-info.js` に URL と公開キーを書き込む。

| 環境変数 | 値 |
| --- | --- |
| `SUPABASE_URL` | プロジェクトの URL |
| `SUPABASE_PUBLISHABLE_KEY` | 公開キー（`sb_publishable_...`） |

Vercel の nihonshu プロジェクトには Production・Preview・Development すべてに設定済み。ローカルでは `SUPABASE_URL=... SUPABASE_PUBLISHABLE_KEY=... npm run dev`。公開キーはブラウザに渡るので、テーブルには必ず RLS を設定する。secret キーや service_role キーはリポジトリにも環境変数にも入れない（ビルドが止まる）。接続状態は設定画面の「銘柄データ」で確認できる。

### テーブル

- `sake_brands`：全国の銘柄データベース（銘柄・読み・酒蔵・都道府県・市町村・説明・URL）。誰でも読めるが、API からは書き込めない（RLS）。酒日記の「銘柄検索」タブで検索する。追加・修正は SQL で行う（Supabase のダッシュボード、またはチャットから Supabase コネクタ経由）。サンプルとして 776 銘柄（47都道府県）を `supabase/seed/` から投入済み。

テーブル定義は `supabase/migrations/` にあり、Supabase プロジェクトには適用済み。

## 検索向けガイドページ

アプリ本体は `#/...` で画面を切り替えるため検索に載らない。`build.mjs` が `scripts/build-pages.mjs` で `/sake/`（47都道府県の一覧）と `/sake/<県ID>/`（地域の特徴・図鑑の銘柄・`supabase/seed/sake_brands.tsv` の酒蔵と銘柄）の静的ページ、`sitemap.xml`、`robots.txt` を生成する。日本語のみ。購入リンクは載せず、アプリへの導線と飲酒の注意書きを置く。公開URLは `SITE_URL`（未設定なら `https://nihonshu-xi.vercel.app`）。オフラインキャッシュには含めない。

## 購入リンク（アフィリエイト）

20歳以上の確認後、銘柄カード（今週のおすすめ・県ページ・銘柄検索）に「PR」表示つきで楽天市場・Amazonの検索リンクを出す（`game/shop.js`）。環境変数が未設定ならリンクは一切出ない。

| 環境変数 | 値 |
| --- | --- |
| `RAKUTEN_AFFILIATE_ID` | 楽天アフィリエイトID（`xxxxxxxx.xxxxxxxx.xxxxxxxx.xxxxxxxx`） |
| `AMAZON_ASSOCIATE_TAG` | AmazonアソシエイトのトラッキングID（`xxxx-22`） |

形式が違う値は無視する。設定すると設定画面に広告表記（Amazonの場合はアソシエイト表記も）が出る。Vercel の Hobby プランは非商用限定なので、本番で設定する前に Pro へ上げるか、商用可のホストへ移すこと。

## 開発

```
npm run locales   # locales/<lang>/*.json を編集したら catalog.js を再生成
npm run check     # 文言の抜け・プレースホルダー・テスト
npm run dev       # public/ をビルドして http://localhost:8080 で確認
```

文言を足すときは、`locales/ja/*.json` と `locales/en/*.json` の両方に同じIDで追加し、`npm run locales` を実行する。銘柄を足すときは `data/catalog.js` にIDと県・URL・色を、`locales/*/catalog.json` に `brand.<id>.{name,brewery,place,type,desc,label}` を追加する。

絵を追加するときは [docs/art-style-guide.md](docs/art-style-guide.md) を画像生成AIに読み込ませる。

旧版（v0.3〜v1.2）の学習済み章とお気に入りは、初回起動時に自動で引き継ぐ。

登場人物・背景・瓶は創作画。実在の酒蔵・銘柄の情報は各公式サイトなどをもとにした学習用の要約で、各社とは関係ありません。地域の説明は確認のうえ随時更新してください。

## ストア向け準備
- 学習スタンプは記録と独立しています。過去のスタンプは保存形式 v1 → v2 の移行で保持します。v2 → v3 では、過去の酒日記に瓶の指定を追加し、おまかせ（null）を初期値にします。
- [App Store / Google Play 審査チェックリスト](docs/ios-review.md)。

## iOS・Android・Web 共通基盤 (3.1.0)

- ゲーム、画面、日英ロケール、データ形式は共通。Web は従来通り Vercel/PWA。
- `ios/`・`android/` は Capacitor 8 のネイティブプロジェクト。公開 URL を表示するだけのラッパーではなく、ビルド済みの同じ素材をアプリ内に同梱する。
- `game/platform.js` が保存、ネイティブ共有、バックグラウンド保存・Android戻る操作、将来の課金方式を分離。記録は端末内に保存され、Webとネイティブ間は JSON ファイルの書き出し・読み込みで移せる。端末の年齢確認を移行データで上書きしない。
- `game/account.js` と Supabase の `kamoshi_backups` / `kamoshi_entitlements` は将来の認証済みバックアップとサブスク利用権限の共通基盤。ログイン・同期・購入画面は**未公開**で、ゲストの記録は送信しない。
- [ストア向けビルドと残作業](docs/platforms.md)
