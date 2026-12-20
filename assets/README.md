# 酒蔵紀行の素材

- `journey/` は今回制作したオリジナルの挿絵。表紙は横長の dawn、スマートフォン用の morning。地方名の8枚は地理的なモチーフを用いた創作画。stamps、vat、flask、kura は画面用の小物。room は従来の title.jpg を参考にした酒蔵の背景。
- `characters/` は従来のビルドで外部配信元から取得していた4人の立ち絵全25点。透過WebPに最適化し、同梱してオフラインに対応。元URLは 471b692 の build.mjs を参照。
- `icon.png` はルートの icon.svg にある蔵の紋を使用。og-image.jpg は新しい横長表紙を使用。
- `type/mincho.woff` は Noto Serif CJK JP Bold の日本語文字のサブセット。ライセンスは type/OFL.txt を参照。文言を追加したときに未収録の字はシステムフォントで表示される。
- 従来の参照画像・試作素材を残し、リリースには現行素材と予備の立ち絵2枚のみをコピーする。

## 3.1.0

- 夜の表紙は night と moon。4点の小物は透過素材に差し替えました。lesson-0 から lesson-7 までは各章のための場面画です。elena-note、genzo-teach、naoto-rice、tsumugi-tray の4枚は従来の立ち絵をもとにした新規の表情とポーズです。
- 酒瓶は scripts/bottle-art.mjs で輪郭、色、ラベルを描画するオリジナルの模式図です。[月桂冠](https://www.gekkeikan.co.jp/products/type04/josen/)、[白鶴](https://www.hakutsuru.co.jp/product/sake/josen/00050.html)、[八海山](https://www.hakkaisan.co.jp/sake/regular/)の製品写真を形状の参考にしました。製品の写真や商標画像は使用していません。
- type/labels.woff は銘柄名を収録した Noto Serif CJK JP Bold のサブセットです。type/OFL.txt を参照してください。
