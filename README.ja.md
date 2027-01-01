# 育ちの横断マップ / Early Years Atlas（0歳0ヶ月〜6歳）

**その月齢で何をするとよいか、なぜか。発達科学と、モンテッソーリ・語りかけ育児・ピクレ/RIE・遊び中心/シュタイナーを、0〜6歳の1本の年齢軸に並べ、すべての項目に出典を付けました。**

スマホ向けの無料Webアプリ（日本語・英語）と、公開データです。登録なし、送信なし、オフラインでも動きます。

**開く：** https://mirute02.github.io/early-years-atlas/ ・ [日本語](https://mirute02.github.io/early-years-atlas/ja/) ・ [English](https://mirute02.github.io/early-years-atlas/en/) ・ [English README](./README.md)

<p align="center">
  <img src="./assets/screenshots/ja-map.webp" alt="方針ごとの年齢軸の図表" width="250" />
  <img src="./assets/screenshots/ja-guide.webp" alt="月齢別ガイド：すること→期待されること" width="250" />
  <img src="./assets/screenshots/ja-songs.webp" alt="子守唄・わらべうた集" width="250" />
</p>

## 入っているもの

| | |
| :--- | :--- |
| **図表マップ** | 42項目を5つの帯（発達科学と4つの方針）で1本の年齢軸に表示。簡易版と詳細版を切り替え |
| **月齢別ガイド** | 20の時期（2歳までは2ヶ月ごと、以降は半年ごと）。「すること→期待されること」85行。複数の方針で共通するものに印 |
| **遊び方** | 月齢別に88個。絵、やり方、育つ力つき |
| **うた** | 権利の切れた子守唄・わらべうた25曲。音源3音色、歌詞の色送り、音程バー |
| **手づくり** | 月齢順のモビール（個数・距離・素材・根拠）、土台と吊るし方、折り紙の手順図 |
| **方針の違い** | 方針どうしで一致する点と、違う点 |
| **出典・論文** | 58件。根拠の種類（メタ分析・試験・指針・実践の原著）を示し、PubMed / PMC / DOI へリンク |

## 使う人へ

- 生年月日を入れると「いま」に合う内容が出ます。入力はどこにも送られません。
- 各項目は3段階で開きます。見出しと声かけ → 具体的なやり方 → 出典と研究の限界。
- 方針の違いは、正誤ではなく違いとして示しています。
- テーマは3種類。夜間の授乳向けの、暖色の暗いテーマもあります。

| パソコンで見ている方はスマホで読み取り | ホーム画面に追加 |
| :---: | :--- |
| <img src="./assets/qr-mobile.svg" alt="QRコード" width="140" /> | **iPhone（Safari）：** 共有 → ホーム画面に追加<br><br>**Android（Chrome）：** ⋮メニュー → アプリをインストール<br><br>一度開けば、オフラインでも開けます。 |

## 開発者へ：データを使う

アプリに出る内容は、すべて3種類のJSONファイルに入っています。ライセンスは **CC BY 4.0** です。ビルドもフレームワークも依存もありません。

| ファイル | 内容 |
| :--- | :--- |
| [`data/sources.json`](./data/sources.json) | 言語に依らない部分。5つの帯、42項目の時期（`id`・`lane`・`start`・`end`（月）・`sources`）、出典58件（`authors`・`year`・`title`・`journal`・`evidenceType`・`url`・`openAccessUrl`） |
| [`data/i18n/ja.json`](./data/i18n/ja.json)、[`en.json`](./data/i18n/en.json) | 言語ごとの文章。項目（`title`・`tagline`・`whyNow`・`actions`・`phrases`・`deeper`・`watch`）、`ageGuide`（時期ごとの `items` と `play`）、`songs`、`make` |
| [`data/song-lyrics.json`](./data/song-lyrics.json) | 25曲の歌詞のタイミングと旋律（MIDI番号・開始・長さ） |

```js
const base = 'https://mirute02.github.io/early-years-atlas/data';
const [core, ja] = await Promise.all(
  ['sources.json', 'i18n/ja.json'].map((f) => fetch(`${base}/${f}`).then((r) => r.json()))
);

const months = 8;
const now = core.itemSchedule.filter((it) => it.start <= months && months < it.end);
for (const it of now) console.log(it.lane, ja.items[it.id].title, it.sources);

const band = ja.ageGuide.find((b) => b.start <= months && months < b.end);
console.log(band.items.map((x) => `${x.do} → ${x.effect}`), band.play.map((p) => p.name));
```

手元で動かすには、静的サーバーがあれば足ります。

```sh
git clone https://github.com/mirute02/early-years-atlas.git
cd early-years-atlas && python3 -m http.server 8000
```

作り：

- 素のHTML・CSS・JavaScriptと、オフライン用のService Worker。
- Cookie・アクセス解析・外部CDN・サーバーはありません。生年月日とメモは端末の `localStorage` だけに保存し、ワンタップで消せます（[PRIVACY.md](./PRIVACY.md)）。
- 厳格な Content Security Policy（`script-src 'self'`）と `referrer: no-referrer`。
- 言語の追加は、`data/i18n/` にファイルを1つ足すだけです。

## どこまで信頼できるか

- 医師・専門家の監修は受けていません。
- 各項目には出典を付けています。月齢別ガイド、遊び方、うたの説明、手づくりは制作者による要約で、項目ほど細かくは確認できていません。
- 出典ごとに根拠の種類を示し、試験と実践の原著を区別できるようにしています。モビールは、研究と合う点と、モンテッソーリの実践だけによる点を分けて書いています。
- 誤りの指摘を歓迎します。出典を添えて Issue を立ててください。

## 方針と出典の例

| 帯 | 主な内容 | 出典の例 |
| :--- | :--- | :--- |
| **発達科学** | ことば、愛着、運動発達の幅、安全な睡眠、実行機能 | WHO (2006)、Moore ら (2025, Cochrane)、Hewitt ら (2020)、Kuhl (2004)、Ferjan Ramírez ら (2020)、Romeo ら (2018)、Diamond (2013) |
| **モンテッソーリ** | 敏感期、整えられた環境、日常生活の練習 | Montessori『吸収する心』、Lillard ら (2017; 2025) |
| **語りかけ育児** | 静かな1対1の時間、子どもの注目に合わせる | Ward (2000; 1999) |
| **ピクレ / RIE** | 対話としての世話、自発的な動き | Pikler、Gerber、Sagastui ら (2020) |
| **遊び中心 / シュタイナー** | 生活のリズム、自由な遊び、急がない学習 | Yogman ら (2018, AAP)、Steiner (1907) |

## 著作権・免責事項（必読）

- **個人制作・無保証（現状有姿）**：本アプリは個人が学習・比較目的で制作した**非公式の参考ツール**です。医師・専門家による監修、医療診断、発達評価ではなく、記載の各教育団体・研究機関とも一切無関係です。研究知見やガイドラインは日々更新されるため、内容の正確性・完全性・最新性は保証せず、本アプリの利用により生じたいかなる損害についても制作者は責任を負いません。
- **安全配慮と一次情報の確認**：睡眠時の仰向け（SIDS予防）・誤飲・転落など日常の安全管理は各ご家庭の責任と判断で行い、必ず各リンク先の一次文献や公的機関（厚労省・小児科学会・WHO等）の最新指針をご自身で確認してください。心配な点は小児科医・保健師へご相談ください。
- **著作権への配慮（解説・うた音源・歌詞）**：すべての解説は一次文献の知見を独自に要約・構成したものであり、論文本文・アブストラクト・書籍の無断転載は行っていません。「うた」タブに収録している音源・歌詞は**著作権保護期間が満了したパブリックドメイン楽曲および作者不詳の伝承わらべうたのみ**で構成し、日本語歌詞の著作権が存続している曲はハミング／階名表記のみとしています。音源はすべてローカルで独自合成したインスト音源であり、第三者の原盤は使用していません。

## コントリビューション歓迎

新しい査読論文の追加、他言語への翻訳（`data/i18n/` に1ファイル追加するだけの設計です）、UI改善のPRを歓迎しています。詳しくは [CONTRIBUTING.md](./CONTRIBUTING.md) をご覧ください。

## ライセンス・サードパーティ表記

- ソースコード：MIT License（[LICENSE](./LICENSE)）
- 独自要約テキスト・構造化データ（`data/`）：CC BY 4.0（[data/LICENSE](./data/LICENSE)）
- 音源合成 SoundFont（`assets/audio/`）：FluidSynth（LGPL）および **FluidR3_GM SoundFont**（MIT License, Copyright © 2000–2002, 2008 Frank Wen; Copyright © 2008 Toby Smithe）を使用
